/**
 * Zero-Knowledge DEK Cloud Escrow & Disaster Recovery Service
 * Solves the "Cryptographic Black Hole" vulnerability:
 * Allows store owners to backup the raw Data Encryption Key (DEK) to Supabase
 * using a high-entropy Owner Recovery Passphrase.
 * If a terminal hardware breaks or browser storage is wiped, the owner
 * can restore the encrypted database with 0 data loss.
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getActiveTenantId } from '../lib/tenantStorage';
import {
  exportRawDekForEscrow,
  importEscrowedDek,
  isEnvelopeUnlocked,
  DEFAULT_COUNTER_PIN,
} from '../lib/dexieCrypto';

const LOCAL_ESCROW_META_KEY = 'pos_dek_escrow_status_v1';

export interface DekEscrowStatus {
  isEscrowed: boolean;
  lastEscrowedAt?: string | null;
  method?: 'OWNER_PASSPHRASE' | 'RECOVERY_SECRET';
}

/**
 * Derives a 256-bit Key Wrapping Key (KWK) from the Owner's Master Passphrase via PBKDF2
 */
async function deriveKwKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  // Apply Unicode NFKC normalization so cross-platform keyboards yield identical derivation
  const normalized = passphrase.normalize('NFKC').trim();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(normalized),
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
 * Computes a verification hash for the passphrase and salt
 */
async function computeCheckHash(passphrase: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const buffer = await window.crypto.subtle.digest(
    'SHA-256',
    enc.encode(`${passphrase.trim()}:${saltHex}:dukaanhq-escrow-check`)
  );
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

class DekEscrowService {
  /**
   * Backs up the active DEK to Supabase Cloud Escrow encrypted with the Owner Recovery Passphrase
   */
  public async escrowDekToCloud(
    ownerPassphrase: string,
    targetTenantId?: string
  ): Promise<{ success: boolean; message: string }> {
    if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
      return { success: false, message: 'Web Crypto API not available' };
    }

    if (!isEnvelopeUnlocked()) {
      return {
        success: false,
        message: 'Terminal is cryptographically locked. Enter counter PIN to unlock before escrowing keys.',
      };
    }

    if (!ownerPassphrase || ownerPassphrase.trim().length < 8) {
      return {
        success: false,
        message: 'Owner Master Passphrase must be at least 8 characters long for disaster recovery security.',
      };
    }

    try {
      const tenantId = targetTenantId || getActiveTenantId();
      // 1. Export raw DEK bytes from active memory
      const rawDekBytes = await exportRawDekForEscrow();

      // 2. Generate random 16-byte escrow salt and 12-byte IV
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const saltHex = Array.from(salt).map((b) => b.toString(16).padStart(2, '0')).join('');
      const iv = window.crypto.getRandomValues(new Uint8Array(12));

      // 3. Derive Key Wrapping Key (KWK)
      const kwk = await deriveKwKey(ownerPassphrase, salt);

      // 4. Encrypt raw DEK with KWK
      const encryptedBuffer = await window.crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        kwk,
        rawDekBytes as any
      );

      const encDekB64 = btoa(String.fromCharCode(...new Uint8Array(encryptedBuffer)));
      const ivB64 = btoa(String.fromCharCode(...iv));
      const checkHash = await computeCheckHash(ownerPassphrase, saltHex);
      const now = new Date().toISOString();

      // 5. Cloud upload to tenant_dek_escrow (fail loudly if offline or upload rejected)
      if (!isSupabaseConfigured || !navigator.onLine) {
        return {
          success: false,
          message: 'Cloud connection required. Terminal is offline or cloud backend is not configured.',
        };
      }

      const { error } = await supabase
        .from('tenant_dek_escrow')
        .upsert(
          {
            tenant_id: tenantId,
            encrypted_dek: encDekB64,
            dek_iv: ivB64,
            escrow_salt: saltHex,
            key_check_hash: checkHash,
            escrow_method: 'OWNER_PASSPHRASE',
            updated_at: now,
          },
          { onConflict: 'tenant_id' }
        );

      if (error) {
        console.error('[DekEscrowService] Supabase escrow upload rejected:', error);
        return {
          success: false,
          message: `Cloud escrow rejected by server: ${error.message}`,
        };
      }

      // Persist backup in local metadata ONLY upon verified cloud confirmation
      localStorage.setItem(
        LOCAL_ESCROW_META_KEY,
        JSON.stringify({
          isEscrowed: true,
          lastEscrowedAt: now,
          method: 'OWNER_PASSPHRASE',
          tenantId,
        })
      );

      return {
        success: true,
        message: 'Owner Master Passphrase escrow backup successfully uploaded to cloud security escrow.',
      };
    } catch (err: any) {
      console.error('[DekEscrowService] Escrow failed:', err);
      return { success: false, message: `Failed to escrow DEK: ${err.message}` };
    }
  }

  /**
   * Restores terminal encryption from Cloud Escrow using the Owner Master Passphrase
   */
  public async restoreDekFromCloud(
    ownerPassphrase: string,
    newCounterPin: string = DEFAULT_COUNTER_PIN,
    targetTenantId?: string
  ): Promise<{ success: boolean; message: string }> {
    if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
      return { success: false, message: 'Web Crypto API not available' };
    }

    try {
      const tenantId = targetTenantId || getActiveTenantId();
      let escrowRecord: any = null;

      // 1. Pull escrow record from Supabase
      if (isSupabaseConfigured && navigator.onLine) {
        const { data, error } = await supabase
          .from('tenant_dek_escrow')
          .select('*')
          .eq('tenant_id', tenantId)
          .single();

        if (!error && data) {
          escrowRecord = data;
        }
      }

      if (!escrowRecord) {
        return {
          success: false,
          message: 'No cloud escrow backup found for this store. Check network connection or contact administrator.',
        };
      }

      const { encrypted_dek, dek_iv, escrow_salt, key_check_hash } = escrowRecord;

      // 2. Validate passphrase against verification hash
      const checkHash = await computeCheckHash(ownerPassphrase, escrow_salt);
      if (checkHash !== key_check_hash) {
        return {
          success: false,
          message: 'Incorrect Owner Master Passphrase. Decryption rejected.',
        };
      }

      // 3. Derive KWK and decrypt raw DEK
      const saltBytes = Uint8Array.from(
        escrow_salt.match(/.{1,2}/g)!.map((b: string) => parseInt(b, 16))
      );
      const kwk = await deriveKwKey(ownerPassphrase, saltBytes);

      const encDekBytes = Uint8Array.from(atob(encrypted_dek), (c) => c.charCodeAt(0));
      const ivBytes = Uint8Array.from(atob(dek_iv), (c) => c.charCodeAt(0));

      const rawDekBuffer = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: ivBytes },
        kwk,
        encDekBytes
      );

      // 4. Import raw DEK into local storage wrapped by cashier PIN
      const imported = await importEscrowedDek(new Uint8Array(rawDekBuffer), newCounterPin);
      if (!imported) {
        return { success: false, message: 'Failed to wrap restored key into local terminal storage.' };
      }

      return {
        success: true,
        message: 'Terminal cryptographic state restored successfully! All local database operations are unlocked.',
      };
    } catch (err: any) {
      console.error('[DekEscrowService] Restore failed:', err);
      return { success: false, message: `Disaster recovery restore failed: ${err.message}` };
    }
  }

  /**
   * Retrieves the current DEK Escrow status
   */
  public async getEscrowStatus(targetTenantId?: string): Promise<DekEscrowStatus> {
    const tenantId = targetTenantId || getActiveTenantId();

    if (isSupabaseConfigured && navigator.onLine) {
      try {
        const { data, error } = await supabase
          .from('tenant_dek_escrow')
          .select('updated_at, escrow_method')
          .eq('tenant_id', tenantId)
          .maybeSingle();

        if (!error && data) {
          return {
            isEscrowed: true,
            lastEscrowedAt: data.updated_at,
            method: data.escrow_method as any,
          };
        }
      } catch (err) {
        // Fall back to local meta
      }
    }

    try {
      const local = localStorage.getItem(LOCAL_ESCROW_META_KEY);
      if (local) {
        const parsed = JSON.parse(local);
        return {
          isEscrowed: Boolean(parsed.isEscrowed),
          lastEscrowedAt: parsed.lastEscrowedAt || null,
          method: parsed.method || 'OWNER_PASSPHRASE',
        };
      }
    } catch {}

    return { isEscrowed: false, lastEscrowedAt: null };
  }
}

export const dekEscrowService = new DekEscrowService();
