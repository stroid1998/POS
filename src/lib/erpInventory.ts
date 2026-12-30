import type { ProductBatch, UnitMeasure, UomConversion } from '../types/database';

export interface BatchAllocation {
  batch_id: string;
  batch_no: string;
  expiry_date: string;
  allocated_qty: number;
}

export interface FefoAllocationResult {
  allocations: BatchAllocation[];
  shortfall: number;
}

/**
 * Allocates `requiredQty` across active, non-expired batches using
 * First-Expired, First-Out (FEFO) order.
 */
export function allocateBatchesFEFO(
  batches: ProductBatch[],
  requiredQty: number,
  referenceDate: string = new Date().toISOString().slice(0, 10)
): FefoAllocationResult {
  if (requiredQty <= 0) {
    return { allocations: [], shortfall: 0 };
  }

  const eligible = batches
    .filter(
      (b) =>
        b.is_active &&
        b.qty_on_hand > 0 &&
        b.expiry_date >= referenceDate
    )
    .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date));

  const allocations: BatchAllocation[] = [];
  let remaining = requiredQty;

  for (const batch of eligible) {
    if (remaining <= 0) break;
    const take = Math.min(batch.qty_on_hand, remaining);
    allocations.push({
      batch_id: batch.id,
      batch_no: batch.batch_no,
      expiry_date: batch.expiry_date,
      allocated_qty: Number(take.toFixed(3)),
    });
    remaining = Number((remaining - take).toFixed(3));
  }

  return {
    allocations,
    shortfall: Math.max(0, remaining),
  };
}

const STANDARD_METRIC_FACTORS: Record<string, number> = {
  'KG->GM': 1000,
  'GM->KG': 0.001,
  'LTR->ML': 1000,
  'ML->LTR': 0.001,
};

/**
 * Converts a quantity from `fromUnit` to `toUnit` using product-specific
 * `uom_conversions` first, falling back to standard metric conversions.
 */
export function convertUomQuantity(
  qty: number,
  fromUnit: UnitMeasure,
  toUnit: UnitMeasure,
  conversions: UomConversion[] = []
): number {
  if (fromUnit === toUnit) return qty;

  const direct = conversions.find(
    (c) => c.is_active && c.from_unit === fromUnit && c.to_unit === toUnit
  );
  if (direct) {
    return Number((qty * direct.conversion_factor).toFixed(6));
  }

  const inverse = conversions.find(
    (c) => c.is_active && c.from_unit === toUnit && c.to_unit === fromUnit
  );
  if (inverse && inverse.conversion_factor > 0) {
    return Number((qty / inverse.conversion_factor).toFixed(6));
  }

  const metricFactor = STANDARD_METRIC_FACTORS[`${fromUnit}->${toUnit}`];
  if (metricFactor !== undefined) {
    return Number((qty * metricFactor).toFixed(6));
  }

  throw new Error(`No UOM conversion defined from ${fromUnit} to ${toUnit}`);
}
