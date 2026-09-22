import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { UnitMeasure } from '../types/database';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Strictly format currency into Indian Rupee (INR / ₹) with en-IN numbering
 * e.g., 150000 -> "₹1,50,000.00"
 */
export function formatINR(amount: number, showDecimals: boolean = true): string {
  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  return formatter.format(amount || 0);
}

/**
 * Format timestamp strictly in Indian Standard Time (Asia/Kolkata, UTC+05:30)
 */
export function formatISTDate(
  dateInput?: string | Date | null,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!dateInput) return 'N/A';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return 'Invalid Date';

  const defaultOptions: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  };

  return new Intl.DateTimeFormat('en-IN', options || defaultOptions).format(date);
}

/**
 * Returns formatted quantity with appropriate agricultural measure unit
 */
export function formatQuantityWithUnit(quantity: number, unit: UnitMeasure): string {
  return `${quantity} ${unit}`;
}
