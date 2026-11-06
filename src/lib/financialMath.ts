/**
 * STRATA FINANCIAL MATH & STATUTORY INTEGER CALCULATOR
 *
 * Implements Banker's Rounding (Round-Half-to-Even) per Indian GST Rule 46
 * and GAAP guidelines. Eliminates floating-point drift across loose grocery
 * weight fractions and chemical unit pack scaling.
 */

/**
 * Banker's Rounding (Round-Half-to-Even)
 * Rounds to nearest integer, resolving exact .5 ties to the nearest even integer.
 * This prevents systematic positive/negative skew when aggregating thousands of line items.
 */
export function roundHalfEven(value: number): number {
  const floor = Math.floor(value);
  const diff = value - floor;

  if (Math.abs(diff - 0.5) < 1e-9) {
    return floor % 2 === 0 ? floor : floor + 1;
  }
  return Math.round(value);
}

/**
 * Converts any Rupee amount (including fractional weight amounts) to integer paise
 * using Banker's Rounding.
 */
export function rupeesToPaise(rupees: number): number {
  return roundHalfEven(rupees * 100);
}

/**
 * Converts integer paise to standard Rupee float for display/receipt printing.
 */
export function paiseToRupees(paise: number): number {
  return Math.round(paise) / 100;
}

export interface LineItemCalculation {
  /** Line item total in integer paise */
  totalPaise: number;
  /** Back-calculated GST component in integer paise */
  taxPaise: number;
  /** Taxable value before GST in integer paise */
  taxablePaise: number;
  /** Exact line item total in standard rupees */
  totalRupees: number;
  /** Exact line tax in standard rupees */
  taxRupees: number;
}

/**
 * Calculates line item amounts for both discrete packs and loose fractional weights
 * (e.g. 0.333 KG or 1.250 LTR) using Banker's Rounding to exact paise.
 */
export function calculateLineItemPaise(
  unitPriceRupees: number,
  quantity: number,
  gstRatePercent: number
): LineItemCalculation {
  // Raw subtotal before rounding
  const rawSubtotalPaise = unitPriceRupees * 100 * quantity;
  const totalPaise = roundHalfEven(rawSubtotalPaise);

  let taxPaise = 0;
  if (gstRatePercent > 0) {
    // Back-calculate inclusive GST: Tax = Total - (Total / (1 + Rate / 100))
    const rawTaxPaise = totalPaise - totalPaise / (1 + gstRatePercent / 100);
    taxPaise = roundHalfEven(rawTaxPaise);
  }

  const taxablePaise = totalPaise - taxPaise;

  return {
    totalPaise,
    taxPaise,
    taxablePaise,
    totalRupees: totalPaise / 100,
    taxRupees: taxPaise / 100,
  };
}

export interface InvoiceTotalsPaise {
  /** Sum of all line item totals in paise */
  subtotalPaise: number;
  /** Discount in paise */
  discountPaise: number;
  /** Sum of all line item taxes in paise */
  taxPaise: number;
  /** Additional charges (delivery/freight) in paise */
  additionalChargesPaise: number;
  /** Unrounded total payable in paise */
  unroundedTotalPaise: number;
  /** Round-off adjustment in integer paise (e.g. +49 or -51) */
  roundOffPaise: number;
  /** Final statutory payable amount in integer paise (rounded to nearest 100 paise / Rupee) */
  netAmountPaise: number;
}

/**
 * Evaluates the full invoice ledger totals preserving the statutory equation:
 * Sum(Line Items) - Discount + Additional + RoundOff = Net Invoice Amount
 */
export function calculateInvoiceTotalsPaise(
  lineItems: Array<{ totalPaise: number; taxPaise: number }>,
  discountRupees: number = 0,
  additionalChargesRupees: number = 0,
  isRoundOffEnabled: boolean = true
): InvoiceTotalsPaise {
  const subtotalPaise = lineItems.reduce((acc, item) => acc + item.totalPaise, 0);
  const taxPaise = lineItems.reduce((acc, item) => acc + item.taxPaise, 0);
  const discountPaise = Math.min(subtotalPaise, rupeesToPaise(discountRupees));
  const additionalChargesPaise = rupeesToPaise(additionalChargesRupees);

  const unroundedTotalPaise = Math.max(0, subtotalPaise - discountPaise + additionalChargesPaise);

  let roundOffPaise = 0;
  let netAmountPaise = unroundedTotalPaise;

  if (isRoundOffEnabled) {
    // Round to nearest Rupee (100 paise)
    const nearestRupeeInPaise = roundHalfEven(unroundedTotalPaise / 100) * 100;
    roundOffPaise = nearestRupeeInPaise - unroundedTotalPaise;
    netAmountPaise = nearestRupeeInPaise;
  }

  return {
    subtotalPaise,
    discountPaise,
    taxPaise,
    additionalChargesPaise,
    unroundedTotalPaise,
    roundOffPaise,
    netAmountPaise,
  };
}
