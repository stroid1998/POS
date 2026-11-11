/**
 * Indian GSTIN Validation and Auto-Resolution Service
 * Formats: 15 Alpha-Numeric Characters (e.g., 02AAAAA0000A1Z5)
 * Digits 1-2: State Code
 * Digits 3-12: Permanent Account Number (PAN)
 * Digit 13: Entity number of the same PAN within the State
 * Digit 14: Default character 'Z'
 * Digit 15: Checksum digit
 */

export const INDIAN_STATE_CODES: Record<string, string> = {
  '01': 'Jammu and Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '27': 'Maharashtra',
  '29': 'Karnataka',
  '30': 'Goa',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '36': 'Telangana',
  '37': 'Andhra Pradesh',
};

export interface GstLookupResult {
  isValid: boolean;
  gstin: string;
  pan: string;
  stateCode: string;
  stateName: string;
  suggestedInvoicePrefix: string;
  entityNumber: string;
  error?: string;
}

const GSTN_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Computes the 15th checksum character using the GSTN Luhn Modulo 36 algorithm.
 */
export function calculateGstinChecksum(gstin14: string): string {
  let factor = 1;
  let sum = 0;
  for (let i = 0; i < gstin14.length; i++) {
    const codePoint = GSTN_CHARS.indexOf(gstin14[i]);
    if (codePoint === -1) return '';
    let addend = factor * codePoint;
    factor = factor === 2 ? 1 : 2;
    addend = Math.floor(addend / 36) + (addend % 36);
    sum += addend;
  }
  const remainder = sum % 36;
  const checkCodePoint = (36 - remainder) % 36;
  return GSTN_CHARS[checkCodePoint];
}

export function parseAndValidateGstin(rawGstin: string): GstLookupResult {
  const clean = rawGstin.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  if (clean.length !== 15 || !gstRegex.test(clean)) {
    return {
      isValid: false,
      gstin: clean,
      pan: clean.slice(2, 12),
      stateCode: clean.slice(0, 2),
      stateName: INDIAN_STATE_CODES[clean.slice(0, 2)] || 'Unknown State',
      suggestedInvoicePrefix: 'INV/26-27',
      entityNumber: clean.slice(12, 13),
      error: 'Invalid 15-digit GSTIN pattern. Example: 02AABCK1234M1ZW',
    };
  }

  // Verify GSTN Luhn Modulo 36 Checksum
  const expectedChecksum = calculateGstinChecksum(clean.slice(0, 14));
  if (clean[14] !== expectedChecksum) {
    return {
      isValid: false,
      gstin: clean,
      pan: clean.slice(2, 12),
      stateCode: clean.slice(0, 2),
      stateName: INDIAN_STATE_CODES[clean.slice(0, 2)] || 'Unknown State',
      suggestedInvoicePrefix: 'INV/26-27',
      entityNumber: clean.slice(12, 13),
      error: `Invalid GSTIN checksum character '${clean[14]}'. Expected '${expectedChecksum}' under GSTN Luhn Modulo 36 check.`,
    };
  }

  const stateCode = clean.slice(0, 2);
  const pan = clean.slice(2, 12);
  const stateName = INDIAN_STATE_CODES[stateCode] || 'Himachal Pradesh';
  const entityNumber = clean.slice(12, 13);

  // Suggested Rule 46 prefix (<= 4 chars, e.g. K1)
  const stateAbbr = stateName.slice(0, 2).toUpperCase();
  const suggestedInvoicePrefix = `${stateAbbr}1`;

  return {
    isValid: true,
    gstin: clean,
    pan,
    stateCode,
    stateName,
    suggestedInvoicePrefix,
    entityNumber,
  };
}
