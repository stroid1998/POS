import { describe, it, expect } from 'vitest';
import { formatINR } from '../lib/utils';
import { ewayBillService } from '../services/ewayBillService';

describe('Financial & Currency Formatting Engine', () => {
  it('formats whole Indian Rupee values with proper symbol and en-IN lakhs grouping', () => {
    expect(formatINR(1000, false)).toBe('₹1,000');
    expect(formatINR(150000, false)).toBe('₹1,50,000');
    expect(formatINR(10000000, false)).toBe('₹1,00,00,000');
  });

  it('handles standard currency formatting with paise', () => {
    expect(formatINR(0)).toBe('₹0.00');
    expect(formatINR(45.5)).toBe('₹45.50');
  });
});

describe('E-Way Bill Threshold & Compliance Rules', () => {
  it('correctly marks orders >= ₹50,000 as E-Way Bill eligible under Indian GST law', () => {
    expect(ewayBillService.isEWayBillEligible(50000)).toBe(true);
    expect(ewayBillService.isEWayBillEligible(75000)).toBe(true);
    expect(ewayBillService.isEWayBillEligible(125000)).toBe(true);
  });

  it('marks orders below ₹50,000 as exempt from mandatory E-Way Bill requirement', () => {
    expect(ewayBillService.isEWayBillEligible(49999)).toBe(false);
    expect(ewayBillService.isEWayBillEligible(1500)).toBe(false);
  });
});

describe('GST Calculation Integrity', () => {
  it('computes exact 50/50 CGST and SGST splits for intra-state Himachal sales', () => {
    const netAmount = 1120; // 12% GST included
    const taxRate = 12;
    const taxableValue = Math.round((netAmount / (1 + taxRate / 100)) * 100) / 100;
    const halfRate = taxRate / 2;
    const cgst = Math.round((taxableValue * (halfRate / 100)) * 100) / 100;
    const sgst = cgst;
    const totalTax = cgst + sgst;

    expect(taxableValue).toBe(1000);
    expect(cgst).toBe(60);
    expect(sgst).toBe(60);
    expect(totalTax).toBe(120);
    expect(taxableValue + totalTax).toBe(netAmount);
  });
});
