/**
 * Indian Number to Words Converter
 * Formats monetary amounts in standard Indian English currency notation:
 * Examples:
 *   660 -> "₹ Six Hundred Sixty Only"
 *   150000 -> "₹ One Lakh Fifty Thousand Only"
 *   1250.50 -> "₹ One Thousand Two Hundred Fifty and Fifty Paise Only"
 */

const ONES: string[] = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS: string[] = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

function convertLessThanOneThousand(n: number): string {
  let str = '';

  if (n % 100 < 20) {
    str = ONES[n % 100];
    n = Math.floor(n / 100);
  } else {
    const ones = ONES[n % 10];
    const tens = TENS[Math.floor((n % 100) / 10)];
    str = tens + (ones ? ' ' + ones : '');
    n = Math.floor(n / 100);
  }

  if (n === 0) return str;
  return ONES[n] + ' Hundred' + (str ? ' ' + str : '');
}

/**
 * Converts a positive integer to Indian English words
 */
export function integerToIndianWords(num: number): string {
  if (num === 0) return 'Zero';

  const parts: string[] = [];

  // Crores (num / 1,00,00,000)
  const crores = Math.floor(num / 10000000);
  if (crores > 0) {
    parts.push(convertLessThanOneThousand(crores) + ' Crore');
    num %= 10000000;
  }

  // Lakhs (num / 1,00,000)
  const lakhs = Math.floor(num / 100000);
  if (lakhs > 0) {
    parts.push(convertLessThanOneThousand(lakhs) + ' Lakh');
    num %= 100000;
  }

  // Thousands (num / 1,000)
  const thousands = Math.floor(num / 1000);
  if (thousands > 0) {
    parts.push(convertLessThanOneThousand(thousands) + ' Thousand');
    num %= 1000;
  }

  // Remaining hundreds, tens, and units
  if (num > 0) {
    parts.push(convertLessThanOneThousand(num));
  }

  return parts.join(' ').trim();
}

/**
 * Converts monetary amount to Indian Rupee Words format
 * e.g. 660 -> "₹ Six Hundred Sixty Only"
 */
export function amountToIndianWords(amount: number, includeCurrencySymbol = true): string {
  if (isNaN(amount) || amount === 0) {
    return (includeCurrencySymbol ? '₹ ' : '') + 'Zero Only';
  }

  const absAmount = Math.abs(amount);
  const rupees = Math.floor(absAmount);
  const paise = Math.round((absAmount - rupees) * 100);

  let words = integerToIndianWords(rupees);

  if (paise > 0) {
    const paiseWords = convertLessThanOneThousand(paise);
    words += ` and ${paiseWords} Paise`;
  }

  words += ' Only';

  return (includeCurrencySymbol ? '₹ ' : '') + words;
}
