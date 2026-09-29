import { db } from '../lib/db';
import { Product } from '../types/database';

export interface ReorderItem {
  product: Product;
  currentStock: number;
  minStockLevel: number;
  suggestedReorderQty: number;
  urgency: 'CRITICAL' | 'LOW_STOCK' | 'NORMAL';
  estimatedCost: number;
  preferredSupplier: string;
}

export interface PurchaseIndent {
  id: string;
  indentNo: string;
  supplierName: string;
  supplierGstin?: string;
  supplierPhone?: string;
  items: Array<{
    productId: string;
    productName: string;
    brand: string;
    batchNo?: string;
    quantity: number;
    unitPrice: number;
    totalAmount: number;
  }>;
  totalAmount: number;
  status: 'DRAFT' | 'SENT_TO_SUPPLIER' | 'CONFIRMED' | 'IN_TRANSIT' | 'RECEIVED';
  createdAt: string;
  expectedDeliveryDate?: string;
  notes?: string;
}

export const purchasePlanningService = {
  /**
   * Analyze products to generate intelligent reorder recommendations
   */
  async getReorderSuggestions(): Promise<ReorderItem[]> {
    try {
      const products = await db.products.toArray();
      const suppliers = await db.suppliers.toArray();

      const defaultSupplier = suppliers[0]?.name || 'Bayer CropScience Depot';

      const results: ReorderItem[] = [];

      for (const p of products) {
        if (!p.is_active) continue;

        const currentStock = p.current_stock || 0;
        const minLevel = p.min_stock_level || 20;

        let urgency: 'CRITICAL' | 'LOW_STOCK' | 'NORMAL' = 'NORMAL';
        if (currentStock === 0 || currentStock <= minLevel * 0.3) {
          urgency = 'CRITICAL';
        } else if (currentStock < minLevel) {
          urgency = 'LOW_STOCK';
        }

        // Only include items that need reordering
        if (currentStock < minLevel || urgency === 'CRITICAL') {
          const suggestedQty = Math.max(minLevel * 2 - currentStock, 20);
          const unitCost = p.wholesale_cost || Math.round(p.retail_price * 0.75);

          // Map brand to preferred supplier
          let supplierName = defaultSupplier;
          if (p.brand?.toLowerCase().includes('bayer')) supplierName = 'Bayer CropScience';
          else if (p.brand?.toLowerCase().includes('syngenta')) supplierName = 'Syngenta India';
          else if (p.brand?.toLowerCase().includes('rallis')) supplierName = 'Rallis India';
          else if (p.brand?.toLowerCase().includes('coromandel')) supplierName = 'Coromandel International';

          results.push({
            product: p,
            currentStock,
            minStockLevel: minLevel,
            suggestedReorderQty: suggestedQty,
            urgency,
            estimatedCost: Math.round(suggestedQty * unitCost),
            preferredSupplier: supplierName,
          });
        }
      }

      // Sort by urgency first (CRITICAL first), then by deficit
      return results.sort((a, b) => {
        if (a.urgency === 'CRITICAL' && b.urgency !== 'CRITICAL') return -1;
        if (a.urgency !== 'CRITICAL' && b.urgency === 'CRITICAL') return 1;
        return a.currentStock - b.currentStock;
      });
    } catch {
      return [];
    }
  },

  /**
   * Stored purchase indents
   */
  getPurchaseIndents(): PurchaseIndent[] {
    const raw = localStorage.getItem('kanwar_purchase_indents');
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        return [];
      }
    }
    return [];
  },

  savePurchaseIndent(indent: Omit<PurchaseIndent, 'id' | 'indentNo' | 'createdAt'>): PurchaseIndent {
    const existing = this.getPurchaseIndents();
    const created: PurchaseIndent = {
      ...indent,
      id: `pi-${Date.now()}`,
      indentNo: `PO-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [created, ...existing];
    localStorage.setItem('kanwar_purchase_indents', JSON.stringify(updated));
    return created;
  },

  updateIndentStatus(id: string, status: PurchaseIndent['status']): void {
    const existing = this.getPurchaseIndents();
    const updated = existing.map((i) => (i.id === id ? { ...i, status } : i));
    localStorage.setItem('kanwar_purchase_indents', JSON.stringify(updated));
  },
};
