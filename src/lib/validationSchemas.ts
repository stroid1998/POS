import { z } from 'zod';

/**
 * Customer validation schema (Indian context: 10-digit mobile, optional 15-char GSTIN)
 */
export const customerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name cannot exceed 100 characters'),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number (starting with 6-9)'),
  village: z.string().trim().max(100, 'Village name cannot exceed 100 characters').optional().or(z.literal('')),
  credit_limit: z.number().min(0, 'Credit limit cannot be negative').max(10000000, 'Credit limit exceeds maximum allowed limit'),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid Indian GSTIN format (e.g. 02AAAAA0000A1Z5)')
    .optional()
    .or(z.literal('')),
});

/**
 * Product & Inventory batch validation schema
 */
export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(150),
  category: z.enum(['FUNGICIDE', 'INSECTICIDE', 'FERTILIZER', 'GROWTH_REGULATOR', 'TOOLS', 'GENERAL']),
  unit: z.enum(['BAG', 'KG', 'GM', 'LTR', 'ML', 'PACK', 'UNIT']),
  package_size: z.string().trim().min(1, 'Package size is required'),
  mrp: z.number().positive('MRP must be greater than zero'),
  retail_price: z.number().positive('Retail price must be greater than zero'),
  wholesale_price: z.number().min(0, 'Wholesale price cannot be negative').optional(),
  current_stock: z.number().int().min(0, 'Stock cannot be negative'),
  hsn_code: z.string().trim().min(2, 'HSN code is required').max(10),
  gst_rate: z.number().min(0).max(28, 'GST rate cannot exceed 28%'),
  batch_number: z.string().trim().min(1, 'Batch number is required').max(50),
  expiry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expiry date must be in YYYY-MM-DD format'),
});

/**
 * Settlement / Payment transaction schema
 */
export const settlementSchema = z.object({
  customerId: z.string().min(1, 'Customer is required'),
  amount: z.number().positive('Payment amount must be greater than zero').max(5000000, 'Payment exceeds single transaction cap'),
  paymentMethod: z.enum(['CASH', 'UPI', 'BANK_TRANSFER', 'CHEQUE']),
  notes: z.string().max(255).optional(),
});
