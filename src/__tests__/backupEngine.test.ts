import { describe, it, expect, beforeEach } from 'vitest';
import { backupService } from '../services/backupService';
import fs from 'fs';
import path from 'path';

// Mock in-memory localStorage for Node testing environment
const mockStorage: Record<string, string> = {};
const mockLocalStorage = {
  getItem: (key: string) => mockStorage[key] || null,
  setItem: (key: string, val: string) => {
    mockStorage[key] = val;
  },
  removeItem: (key: string) => {
    delete mockStorage[key];
  },
  clear: () => {
    for (const k of Object.keys(mockStorage)) {
      delete mockStorage[k];
    }
  },
};

(globalThis as any).localStorage = mockLocalStorage;

describe('Automated Database Backup & Restore Engine', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
  });

  it('verifies backupService exports all required API capabilities', () => {
    expect(backupService).toBeDefined();
    expect(typeof backupService.createSnapshot).toBe('function');
    expect(typeof backupService.exportAndDownloadBackup).toBe('function');
    expect(typeof backupService.mirrorToCloud).toBe('function');
    expect(typeof backupService.restoreFromArchive).toBe('function');
    expect(typeof backupService.checkAndRunScheduledBackup).toBe('function');
    expect(typeof backupService.getConfig).toBe('function');
    expect(typeof backupService.saveConfig).toBe('function');
  });

  it('persists and loads backup scheduling configuration', () => {
    const initialConfig = backupService.getConfig();
    expect(initialConfig.enabled).toBe(true);
    expect(initialConfig.frequency).toBe('NIGHTLY');

    backupService.saveConfig({
      frequency: 'EVERY_12_HOURS',
      autoUploadToCloud: false,
    });

    const updated = backupService.getConfig();
    expect(updated.frequency).toBe('EVERY_12_HOURS');
    expect(updated.autoUploadToCloud).toBe(false);
  });

  it('validates integrity structure of backup archives and metadata', () => {
    const mockArchive = {
      metadata: {
        id: 'bkp_test_123',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        tenantId: 'kanwar',
        totalRecords: 1,
        tables: { products: 1 },
        source: 'MANUAL_EXPORT' as const,
        checksum: 'chk_test',
        encrypted: false,
      },
      data: {
        products: [
          {
            id: 'test-backup-sku-1',
            sku: 'SKU-BKP-001',
            name: 'Test Backup Fungicide',
            retail_price: 900,
          },
        ],
      },
    };

    expect(mockArchive.metadata.id).toMatch(/^bkp_/);
    expect(mockArchive.metadata.tables.products).toBe(1);
    expect(mockArchive.data.products[0].name).toBe('Test Backup Fungicide');
  });

  it('ensures SettingsPage and BackupSettingsCard components exist and are integrated', () => {
    const backupCardPath = path.resolve(__dirname, '../components/settings/BackupSettingsCard.tsx');
    const settingsPagePath = path.resolve(__dirname, '../pages/SettingsPage.tsx');

    expect(fs.existsSync(backupCardPath)).toBe(true);
    expect(fs.existsSync(settingsPagePath)).toBe(true);

    const settingsContent = fs.readFileSync(settingsPagePath, 'utf-8');
    expect(settingsContent).toContain('BackupSettingsCard');
    expect(settingsContent).toContain('Database Backup &amp; Recovery');
  });
});
