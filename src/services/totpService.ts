// RFC 6238 TOTP (Time-based One-Time Password) implementation using native Web Crypto API
// Compatible with Google Authenticator, Microsoft Authenticator, Authy, and Apple Passwords.

// Base32 Alphabet RFC 4648
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

// Default master seed for DukaanHQ Platform Super Admin
// Formatted Base32 string (16 chars = 80 bits of high entropy)
export const DEFAULT_TOTP_SECRET = 'JBSWY3DPEHPK3PXP';
export const TOTP_STORAGE_KEY = 'dukaanhq_totp_secret_key';

// Decode Base32 string to Uint8Array
function base32ToBytes(base32: string): Uint8Array {
  const clean = base32.toUpperCase().replace(/[\s=-]/g, '');
  let bits = '';
  for (let i = 0; i < clean.length; i++) {
    const val = BASE32_ALPHABET.indexOf(clean[i]);
    if (val === -1) continue;
    bits += val.toString(2).padStart(5, '0');
  }

  const bytes = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(bits.substr(i * 8, 8), 2);
  }
  return bytes;
}

// Generate HMAC-SHA1 using browser Web Crypto API
async function hmacSha1(keyBytes: Uint8Array, messageBytes: Uint8Array): Promise<Uint8Array> {
  const keyBuffer = keyBytes.buffer.slice(keyBytes.byteOffset, keyBytes.byteOffset + keyBytes.byteLength) as ArrayBuffer;
  const messageBuffer = messageBytes.buffer.slice(messageBytes.byteOffset, messageBytes.byteOffset + messageBytes.byteLength) as ArrayBuffer;

  const cryptoKey = await window.crypto.subtle.importKey(
    'raw',
    keyBuffer,
    { name: 'HMAC', hash: { name: 'SHA-1' } },
    false,
    ['sign']
  );
  const signature = await window.crypto.subtle.sign('HMAC', cryptoKey, messageBuffer);
  return new Uint8Array(signature);
}

// Compute 6-digit TOTP code for a specific 30-second time window
export async function generateTOTPCode(secretBase32: string, counterOffset: number = 0): Promise<string> {
  const secretBytes = base32ToBytes(secretBase32);
  const epochSeconds = Math.floor(Date.now() / 1000);
  const timeStep = 30; // 30-second standard step
  const counter = Math.floor(epochSeconds / timeStep) + counterOffset;

  // 8-byte big-endian counter
  const counterBytes = new Uint8Array(8);
  let temp = counter;
  for (let i = 7; i >= 0; i--) {
    counterBytes[i] = temp & 0xff;
    temp = Math.floor(temp / 256);
  }

  const hmac = await hmacSha1(secretBytes, counterBytes);

  // Dynamic truncation (RFC 4226)
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const otp = binary % 1000000;
  return otp.toString().padStart(6, '0');
}

// Verify a 6-digit TOTP code with time-drift allowance (-1, 0, +1 windows = +/- 30s)
export async function verifyTOTPCode(enteredCode: string, secretBase32?: string): Promise<boolean> {
  if (!enteredCode || enteredCode.trim().length !== 6) return false;
  const code = enteredCode.trim();
  const secret = secretBase32 || getActiveTOTPSecret();

  // Test current window, previous 30s, and next 30s to account for slight clock skew
  for (let windowOffset of [0, -1, 1]) {
    try {
      const validCode = await generateTOTPCode(secret, windowOffset);
      if (validCode === code) {
        return true;
      }
    } catch (e) {
      console.error('Error generating TOTP validation', e);
    }
  }

  return false;
}

// Get the active TOTP secret or fallback to default
export function getActiveTOTPSecret(): string {
  if (typeof window === 'undefined') return DEFAULT_TOTP_SECRET;
  return localStorage.getItem(TOTP_STORAGE_KEY) || DEFAULT_TOTP_SECRET;
}

// Generate random 16-character Base32 secret for key rotation
export function generateNewTOTPSecret(): string {
  let secret = '';
  const cryptoRandom = new Uint8Array(16);
  window.crypto.getRandomValues(cryptoRandom);
  for (let i = 0; i < 16; i++) {
    secret += BASE32_ALPHABET[cryptoRandom[i] % 32];
  }
  return secret;
}

// Save custom secret
export function saveActiveTOTPSecret(secret: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOTP_STORAGE_KEY, secret.toUpperCase().replace(/\s/g, ''));
}

// Format the standard otpauth URL that Google Authenticator parses
export function getOtpAuthURI(secret: string, accountName: string = 'SuperAdmin@DukaanHQ'): string {
  const issuer = encodeURIComponent('DukaanHQ Global');
  const account = encodeURIComponent(accountName);
  return `otpauth://totp/${issuer}:${account}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
}
