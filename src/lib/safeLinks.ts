/**
 * Fortified URL & Deep-Link Sanitization Engine
 * Protects against URI injection, unauthorized payment routing, and malformed phone attacks.
 */

// Strict Indian Mobile Number Regex: 10 digits starting with 6, 7, 8, or 9
export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

// Strict NPCI UPI VPA Regex: e.g. merchant@okaxis, 9816012345@upi, user.name@icici
export const UPI_VPA_REGEX = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;

/**
 * Normalizes and validates an Indian mobile number.
 * Returns the sanitized 10-digit number, or null if invalid.
 */
export function sanitizeIndianPhone(rawPhone?: string | null): string | null {
  if (!rawPhone) return null;
  // Strip all non-digit characters (+91, spaces, dashes)
  let digits = rawPhone.replace(/\D/g, '');

  // Handle leading 0 or 91 country code
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.substring(1);
  } else if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.substring(2);
  }

  if (INDIAN_MOBILE_REGEX.test(digits)) {
    return digits;
  }
  return null;
}

/**
 * Sanitizes input text by removing non-printable ASCII and control characters
 */
export function sanitizeText(text?: string | null): string {
  if (!text) return '';
  // Remove control characters (ASCII 0-31, except newline and tab)
  return text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
}

/**
 * Generates a hardened, injection-proof WhatsApp messaging URL.
 * Automatically validates phone number against Indian carrier rules.
 */
export function buildSafeWhatsAppUrl(phone?: string | null, message?: string | null): string {
  const cleanPhone = sanitizeIndianPhone(phone);
  const cleanMsg = sanitizeText(message);
  const encodedMsg = encodeURIComponent(cleanMsg);

  if (cleanPhone) {
    return `https://wa.me/91${cleanPhone}?text=${encodedMsg}`;
  }
  return `https://wa.me/?text=${encodedMsg}`;
}

export interface UpiUriParams {
  vpa: string;
  name: string;
  amountPaise?: number;
  amountRupees?: number;
  note?: string;
}

/**
 * Generates a hardened NPCI Bharat UPI payment URI scheme (upi://pay?...).
 * Protects against payee tampering and character injection.
 */
export function buildSafeUpiUri(params: UpiUriParams): string {
  const cleanVpa = params.vpa.trim().toLowerCase();
  if (!UPI_VPA_REGEX.test(cleanVpa)) {
    console.error('Security Warning: Rejected invalid UPI VPA format:', cleanVpa);
    return '';
  }

  // Calculate amount strictly
  let amountStr = '0.00';
  if (typeof params.amountPaise === 'number' && params.amountPaise > 0) {
    amountStr = (params.amountPaise / 100).toFixed(2);
  } else if (typeof params.amountRupees === 'number' && params.amountRupees > 0) {
    amountStr = params.amountRupees.toFixed(2);
  }

  const cleanName = sanitizeText(params.name).substring(0, 50);
  const cleanNote = sanitizeText(params.note || 'Retail Payment').substring(0, 80);

  const queryParts = [
    `pa=${encodeURIComponent(cleanVpa)}`,
    `pn=${encodeURIComponent(cleanName)}`,
    `am=${amountStr}`,
    'cu=INR',
    `tn=${encodeURIComponent(cleanNote)}`,
  ];

  return `upi://pay?${queryParts.join('&')}`;
}
