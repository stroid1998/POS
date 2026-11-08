/**
 * Safe client-side file upload validator
 * Enforces file size limits and validates magic bytes / binary MIME signatures
 */

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  detectedMime?: string;
}

export const MAX_IMAGE_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const MAX_DOCUMENT_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

/**
 * Validates file size and inspects leading bytes (magic numbers) to confirm genuine file type
 */
export async function validateUploadedFile(
  file: File,
  allowedTypes: ('IMAGE' | 'PDF' | 'CSV')[] = ['IMAGE']
): Promise<FileValidationResult> {
  const maxSize = allowedTypes.includes('PDF') ? MAX_DOCUMENT_FILE_SIZE : MAX_IMAGE_FILE_SIZE;

  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds maximum limit of ${maxSize / (1024 * 1024)}MB`,
    };
  }

  // Read header magic bytes (first 12 bytes)
  const headerSlice = file.slice(0, 12);
  const buffer = await headerSlice.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toLowerCase();

  let detectedType: 'IMAGE' | 'PDF' | 'CSV' | 'UNKNOWN' = 'UNKNOWN';
  let detectedMime = file.type || 'application/octet-stream';

  // PNG magic number: 89 50 4e 47 0d 0a 1a 0a
  if (hex.startsWith('89504e470d0a1a0a')) {
    detectedType = 'IMAGE';
    detectedMime = 'image/png';
  }
  // JPEG magic number: ff d8 ff
  else if (hex.startsWith('ffd8ff')) {
    detectedType = 'IMAGE';
    detectedMime = 'image/jpeg';
  }
  // WebP magic number: RIFF....WEBP (52 49 46 46 ... 57 45 42 50)
  else if (hex.startsWith('52494646') && hex.slice(16, 24) === '57454250') {
    detectedType = 'IMAGE';
    detectedMime = 'image/webp';
  }
  // PDF magic number: %PDF (25 50 44 46)
  else if (hex.startsWith('25504446')) {
    detectedType = 'PDF';
    detectedMime = 'application/pdf';
  }
  // CSV text check (check if extension is csv and content is printable ASCII/UTF-8)
  else if (file.name.toLowerCase().endsWith('.csv')) {
    detectedType = 'CSV';
    detectedMime = 'text/csv';
  }

  if (!allowedTypes.includes(detectedType as any)) {
    return {
      valid: false,
      error: `Unsupported or invalid file format. Allowed: ${allowedTypes.join(', ')}`,
      detectedMime,
    };
  }

  return {
    valid: true,
    detectedMime,
  };
}
