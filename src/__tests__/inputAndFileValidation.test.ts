import { describe, it, expect } from 'vitest';
import { customerSchema, settlementSchema } from '../lib/validationSchemas';
import { validateUploadedFile, MAX_IMAGE_FILE_SIZE } from '../lib/fileValidation';

describe('Zod Validation Schemas', () => {
  it('validates legitimate customer payload', () => {
    const valid = {
      name: 'Ramesh Verma',
      phone: '9816012345',
      village: 'Sandhu, Theog',
      credit_limit: 50000,
      gstin: '02AAAAA0000A1Z5',
    };
    const res = customerSchema.safeParse(valid);
    expect(res.success).toBe(true);
  });

  it('rejects invalid phone number and bad GSTIN', () => {
    const invalid = {
      name: 'X', // too short
      phone: '12345', // invalid length & prefix
      credit_limit: -500, // negative
      gstin: 'INVALID_GST',
    };
    const res = customerSchema.safeParse(invalid);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.issues.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('validates settlement transaction amounts', () => {
    expect(settlementSchema.safeParse({ customerId: 'cust-1', amount: 5000, paymentMethod: 'UPI' }).success).toBe(true);
    expect(settlementSchema.safeParse({ customerId: 'cust-1', amount: -100, paymentMethod: 'CASH' }).success).toBe(false);
  });
});

describe('File Upload Security & Magic Byte Validation', () => {
  it('detects and approves legitimate PNG header bytes', async () => {
    // 89 50 4E 47 0D 0A 1A 0A
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
    const file = new File([pngBytes], 'qr_code.png', { type: 'image/png' });

    const result = await validateUploadedFile(file, ['IMAGE']);
    expect(result.valid).toBe(true);
    expect(result.detectedMime).toBe('image/png');
  });

  it('rejects disguised executable or script files', async () => {
    // Plain text / shell script masquerading as image
    const fakeImageBytes = new TextEncoder().encode('GIF89a; <?php echo "evil"; ?>');
    const disguisedFile = new File([fakeImageBytes], 'avatar.png', { type: 'image/png' });

    const result = await validateUploadedFile(disguisedFile, ['IMAGE']);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Unsupported or invalid file format');
  });

  it('rejects files exceeding size limit', async () => {
    const largeBlob = new Blob([new Uint8Array(MAX_IMAGE_FILE_SIZE + 1024)]);
    const largeFile = new File([largeBlob], 'large.png', { type: 'image/png' });

    const result = await validateUploadedFile(largeFile, ['IMAGE']);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('exceeds maximum limit');
  });
});
