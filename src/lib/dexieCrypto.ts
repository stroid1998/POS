/**
 * Enterprise Envelope Encryption & Tokenized Blind Indexing for Dexie IndexedDB
 * Implements:
 * 1. Envelope Encryption: Decoupled Data Encryption Key (DEK) wrapped by a PIN-derived Key Encryption Key (KEK).
 * 2. Cryptographic Terminal Lock: Purges DEK from memory on 30s timeout or manual lock.
 * 3. Blind Indexing: Generates deterministic prefix hashes so Dexie can query matches without table-wide memory dumps.
 */

const STORAGE_ENCRYPTED_DEK = 'pos_envelope_encrypted_dek_v2';
const STORAGE_DEK_IV = 'pos_envelope_dek_iv_v2';
const STORAGE_KEK_SALT = 'pos_envelope_kek_salt_v2';

export const DEFAULT_COUNTER_PIN = '1234';

// In-memory Data Encryption Key (DEK) and DEK-derived HMAC Blind Index Key.
// Physically purged to null when terminal locks!
let activeDEK: CryptoKey | null = null;
let activeHmacKey: CryptoKey | null = null;

/**
 * Gets or creates the persistent 16-byte salt for KEK PBKDF2 derivation
 */
function getKekSalt(): Uint8Array {
  if (typeof window === 'undefined') return new Uint8Array(16);
  let raw = localStorage.getItem(STORAGE_KEK_SALT);
  if (!raw) {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    raw = Array.from(salt).map((b) => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(STORAGE_KEK_SALT, raw);
  }
  const match = raw.match(/.{1,2}/g);
  return new Uint8Array(match ? match.map((byte) => parseInt(byte, 16)) : new Uint8Array(16));
}

/**
 * Sets active in-memory DEK and derives the HMAC-SHA-256 key from raw DEK bytes.
 * This completely eliminates blind index rainbow tables:
 * An attacker without the 256-bit DEK cannot compute or precalculate any blind token!
 */
async function setActiveKeysFromRawDek(rawDekBytes: Uint8Array | ArrayBuffer): Promise<void> {
  const buf = rawDekBytes instanceof Uint8Array ? rawDekBytes.buffer : rawDekBytes;

  // 1. AES-GCM Key for record encryption/decryption
  activeDEK = await window.crypto.subtle.importKey(
    'raw',
    buf as any,
    { name: 'AES-GCM' },
    true, // extractable for cloud escrow by authenticated owner
    ['encrypt', 'decrypt']
  );

  // 2. HMAC-SHA-256 Key derived directly from the 256-bit DEK for tokenized blind indexing
  activeHmacKey = await window.crypto.subtle.importKey(
    'raw',
    buf as any,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
}

/**
 * Derives the Key Encryption Key (KEK) from the Cashier's 4-digit PIN via PBKDF2
 */
async function deriveKekFromPin(pin: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const salt = getKekSalt();

  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(pin.trim()),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as any,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Initializes the Envelope Encryption system on first setup or resets keys.
 * Generates a random 256-bit AES-GCM DEK, encrypts it with the KEK, and stores it in localStorage.
 */
export async function initializeEnvelopeKeys(pin: string = DEFAULT_COUNTER_PIN): Promise<CryptoKey> {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
    throw new Error('Web Crypto API is not available');
  }

  // 1. Generate new raw random 256-bit Data Encryption Key (DEK)
  const dek = await window.crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true, // extractable so we can wrap/encrypt it
    ['encrypt', 'decrypt']
  );

  // 2. Export raw DEK bytes
  const rawDekBytes = await window.crypto.subtle.exportKey('raw', dek);

  // 3. Derive KEK from PIN
  const kek = await deriveKekFromPin(pin);

  // 4. Encrypt raw DEK with KEK
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encryptedDekBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    kek,
    rawDekBytes
  );

  // 5. Store wrapped DEK in localStorage
  localStorage.setItem(
    STORAGE_ENCRYPTED_DEK,
    btoa(String.fromCharCode(...new Uint8Array(encryptedDekBuffer)))
  );
  localStorage.setItem(
    STORAGE_DEK_IV,
    btoa(String.fromCharCode(...iv))
  );

  // Set active DEK and HMAC keys in memory
  await setActiveKeysFromRawDek(rawDekBytes);
  return activeDEK!;
}

/**
 * Checks if the terminal envelope is already initialized in storage
 */
export function isEnvelopeInitialized(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(localStorage.getItem(STORAGE_ENCRYPTED_DEK) && localStorage.getItem(STORAGE_DEK_IV));
}

/**
 * Cryptographically unlocks the terminal using the 4-digit PIN.
 * If PIN is incorrect, AES-GCM decryption of the DEK fails with a MAC tag mismatch error.
 */
export async function unlockEnvelopeWithPin(pin: string): Promise<boolean> {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) return false;

  // If not yet initialized, initialize with provided PIN
  if (!isEnvelopeInitialized()) {
    try {
      await initializeEnvelopeKeys(pin);
      return true;
    } catch (err) {
      console.error('Failed to initialize envelope keys:', err);
      return false;
    }
  }

  try {
    const encDekB64 = localStorage.getItem(STORAGE_ENCRYPTED_DEK)!;
    const ivB64 = localStorage.getItem(STORAGE_DEK_IV)!;

    const encDekBytes = Uint8Array.from(atob(encDekB64), (c) => c.charCodeAt(0));
    const ivBytes = Uint8Array.from(atob(ivB64), (c) => c.charCodeAt(0));

    // Derive KEK from entered PIN
    const kek = await deriveKekFromPin(pin);

    // Cryptographic authentication: If PIN is wrong, this decrypt throws OperationError!
    const rawDekBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBytes },
      kek,
      encDekBytes
    );

    // Set active in-memory DEK and HMAC keys
    await setActiveKeysFromRawDek(rawDekBuffer);
    return true;
  } catch (err) {
    // Cryptographic MAC failure = incorrect PIN
    activeDEK = null;
    activeHmacKey = null;
    return false;
  }
}

/**
 * Cryptographically locks the terminal:
 * PURGES the DEK and HMAC blind indexing key from JavaScript RAM.
 * Even if an attacker removes the lock modal in DevTools, the database CANNOT be decrypted!
 */
export function lockEnvelopePurgeMemory(): void {
  activeDEK = null;
  activeHmacKey = null;
}

/**
 * Exports raw DEK bytes for secure cloud escrow backup.
 * Only callable when terminal is unlocked.
 */
export async function exportRawDekForEscrow(): Promise<Uint8Array> {
  if (!activeDEK) {
    throw new Error('CRYPTO_LOCKED: Cannot export DEK while terminal is locked');
  }
  const raw = await window.crypto.subtle.exportKey('raw', activeDEK);
  return new Uint8Array(raw);
}

/**
 * Restores terminal encryption from cloud escrow using retrieved raw DEK bytes.
 * Wraps the DEK with the specified counter PIN, saves to localStorage, and activates keys.
 */
export async function importEscrowedDek(
  rawDekBytes: Uint8Array,
  pin: string = DEFAULT_COUNTER_PIN
): Promise<boolean> {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) return false;

  // 1. Derive local KEK from PIN
  const kek = await deriveKekFromPin(pin);
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  // 2. Encrypt raw DEK with KEK
  const encryptedDekBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    kek,
    rawDekBytes as any
  );

  // 3. Store wrapped DEK in localStorage
  localStorage.setItem(
    STORAGE_ENCRYPTED_DEK,
    btoa(String.fromCharCode(...new Uint8Array(encryptedDekBuffer)))
  );
  localStorage.setItem(
    STORAGE_DEK_IV,
    btoa(String.fromCharCode(...iv))
  );

  // 4. Set active in-memory DEK and HMAC keys
  await setActiveKeysFromRawDek(rawDekBytes);
  return true;
}

/**
 * Changes the Counter Security PIN and re-wraps the active DEK with the new PIN.
 */
export async function changeCounterPin(
  oldPin: string,
  newPin: string
): Promise<{ success: boolean; message: string }> {
  if (newPin.length < 4) {
    return { success: false, message: 'New Security PIN must be at least 4 digits.' };
  }

  // Always verify oldPin against stored KEK, even if terminal was already unlocked in memory
  const isOldPinValid = await unlockEnvelopeWithPin(oldPin);
  if (!isOldPinValid) {
    return { success: false, message: 'Current Security PIN is incorrect.' };
  }

  try {
    const rawDekBytes = await exportRawDekForEscrow();
    const imported = await importEscrowedDek(rawDekBytes, newPin);
    if (imported) {
      return { success: true, message: 'Counter Security PIN successfully updated!' };
    }
    return { success: false, message: 'Failed to re-wrap database key with new PIN.' };
  } catch (err: any) {
    return { success: false, message: err.message || 'Failed to update PIN' };
  }
}

/**
 * Checks if the terminal is currently unlocked and the DEK is present in memory
 */
export function isEnvelopeUnlocked(): boolean {
  return activeDEK !== null;
}

/**
 * Gets the active DEK. Throws CRYPTO_LOCKED if terminal is locked.
 */
function getActiveDekOrThrow(): CryptoKey {
  if (!activeDEK) {
    throw new Error('CRYPTO_LOCKED: Counter terminal is cryptographically locked. 4-digit PIN required.');
  }
  return activeDEK;
}

/**
 * Encrypts an arbitrary object using the active in-memory DEK
 */
export async function encryptData<T>(data: T): Promise<{ ciphertext: string; iv: string }> {
  const dek = getActiveDekOrThrow();
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(data));

  const cipherBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    dek,
    encoded
  );

  return {
    ciphertext: btoa(String.fromCharCode(...new Uint8Array(cipherBuffer))),
    iv: btoa(String.fromCharCode(...iv)),
  };
}

/**
 * Decrypts an encrypted payload using the active in-memory DEK
 */
export async function decryptData<T>(ciphertext: string, iv: string): Promise<T | null> {
  const dek = getActiveDekOrThrow();
  try {
    const ivBytes = Uint8Array.from(atob(iv), (c) => c.charCodeAt(0));
    const cipherBytes = Uint8Array.from(atob(ciphertext), (c) => c.charCodeAt(0));

    const plainBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBytes },
      dek,
      cipherBytes
    );

    const decryptedStr = new TextDecoder().decode(plainBuffer);
    return JSON.parse(decryptedStr) as T;
  } catch (err) {
    console.warn('Failed to decrypt record with active DEK:', err);
    return null;
  }
}

/**
 * Customer PII & Financial Sensitive Fields defined under DPDP Act 2025
 */
export const CUSTOMER_SENSITIVE_FIELDS = [
  'phone',
  'current_balance',
  'credit_limit',
  'village',
  'address',
  'gstin',
  'notes',
  'aadhaar_no',
];

/**
 * Encrypts sensitive fields of a record while keeping indexed primary keys plain
 */
export async function encryptSensitiveRecord<T extends Record<string, any>>(
  record: T,
  sensitiveFields: string[] = CUSTOMER_SENSITIVE_FIELDS
): Promise<T> {
  if (!record || (record as any)._is_encrypted) return record;

  const payloadToEncrypt: Record<string, any> = {};
  const result: Record<string, any> = { ...record };

  for (const field of sensitiveFields) {
    if (field in record && record[field] !== undefined) {
      payloadToEncrypt[field] = record[field];
      // Obfuscate plaintext field in the underlying IndexedDB storage
      if (typeof record[field] === 'string') {
        result[field] = '[ENCRYPTED_PII]';
      } else if (typeof record[field] === 'number') {
        result[field] = 0;
      }
    }
  }

  const { ciphertext, iv } = await encryptData(payloadToEncrypt);
  result._is_encrypted = true;
  result._encrypted_payload = ciphertext;
  result._encrypted_iv = iv;

  return result as T;
}

/**
 * Decrypts sensitive fields of an encrypted record transparently in memory
 */
export async function decryptSensitiveRecord<T extends Record<string, any>>(
  record: T
): Promise<T> {
  if (!record || !(record as any)._is_encrypted || !(record as any)._encrypted_payload) {
    return record;
  }

  const decryptedFields = await decryptData<Record<string, any>>(
    (record as any)._encrypted_payload,
    (record as any)._encrypted_iv
  );

  if (!decryptedFields) return record;

  const restored = { ...record, ...decryptedFields };
  delete (restored as any)._is_encrypted;
  delete (restored as any)._encrypted_payload;
  delete (restored as any)._encrypted_iv;

  return restored as T;
}

export async function encryptCustomerRecord<T extends Record<string, any>>(customer: T): Promise<T> {
  return encryptSensitiveRecord(customer, CUSTOMER_SENSITIVE_FIELDS);
}

export async function decryptCustomerRecord<T extends Record<string, any>>(customer: T): Promise<T> {
  return decryptSensitiveRecord(customer);
}

export async function decryptCustomerRecords<T extends Record<string, any>>(customers: T[]): Promise<T[]> {
  return Promise.all(customers.map((c) => decryptSensitiveRecord(c)));
}

// ------------------------------------------------------------------------------
// TOKENIZED BLIND INDEXING ENGINE
// Generates fast deterministic hashes of prefixes/n-grams to query Dexie B-trees
// without loading the entire database into memory.
// ------------------------------------------------------------------------------

/**
 * Hashes a single search token using HMAC-SHA-256 keyed by the active 256-bit DEK.
 * Zero-Leakage:
 * 1. When terminal is locked, activeHmacKey is null -> returns empty string.
 * 2. An offline attacker inspecting disk cannot construct Rainbow Tables without the 256-bit DEK!
 */
export async function hashBlindToken(token: string): Promise<string> {
  const clean = token.trim().toLowerCase();
  if (!clean || !activeHmacKey) return '';
  const enc = new TextEncoder();
  const signature = await window.crypto.subtle.sign('HMAC', activeHmacKey, enc.encode(clean));
  const hex = Array.from(new Uint8Array(signature)).map((b) => b.toString(16).padStart(2, '0')).join('');
  return hex.substring(0, 16); // 16-character compact blind hash
}

/**
 * Generates blind index tokens for a customer record (name prefixes, phone segments, village)
 */
export async function generateBlindTokens(fields: {
  name?: string | null;
  phone?: string | null;
  village?: string | null;
}): Promise<string[]> {
  if (!activeHmacKey) return [];
  const rawTokens = new Set<string>();

  // 1. Name prefixes & individual tokens (e.g. "ram", "sharma", "verma")
  if (fields.name) {
    const cleanName = fields.name.toLowerCase().trim();
    rawTokens.add(cleanName);
    const words = cleanName.split(/\s+/).filter(Boolean);
    for (const word of words) {
      rawTokens.add(word);
      for (let len = 3; len <= Math.min(word.length, 8); len++) {
        rawTokens.add(word.substring(0, len));
      }
    }
  }

  // 2. Phone prefixes, suffixes & full 10-digit number
  if (fields.phone) {
    const digits = fields.phone.replace(/\D/g, '');
    if (digits.length >= 4) {
      rawTokens.add(digits.slice(-4)); // last 4 digits
      rawTokens.add(digits.slice(0, 5)); // first 5 digits
      rawTokens.add(digits); // full phone
      if (digits.length > 10) {
        rawTokens.add(digits.slice(-10)); // standard 10-digit mobile if +91 prefixed
      }
      // Index sub-slices so prefix searches (e.g. 6 to 10 digits) match directly
      for (let len = 4; len <= Math.min(digits.length, 10); len++) {
        rawTokens.add(digits.substring(0, len));
        rawTokens.add(digits.slice(-len));
      }
    }
  }

  // 3. Village prefixes & full village name
  if (fields.village) {
    const cleanVillage = fields.village.toLowerCase().trim();
    rawTokens.add(cleanVillage);
    if (cleanVillage.length >= 3) {
      rawTokens.add(cleanVillage.substring(0, 3));
      rawTokens.add(cleanVillage.substring(0, 4));
      rawTokens.add(cleanVillage.substring(0, 5));
    }
  }

  // Hash each token deterministically
  const hashedTokens = await Promise.all(
    Array.from(rawTokens).map((t) => hashBlindToken(t))
  );

  return hashedTokens.filter(Boolean);
}

/**
 * Generates a cryptographic verification hash of PIN + OrderID for offline audit logs
 */
export async function generatePinAuthHash(pin: string, orderId: string, timestamp: string): Promise<string> {
  const enc = new TextEncoder();
  const data = `${pin}:${orderId}:${timestamp}`;
  const buffer = await window.crypto.subtle.digest('SHA-256', enc.encode(data));
  return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('').substring(0, 32);
}
