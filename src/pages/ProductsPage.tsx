import React, { useEffect, useState } from 'react';
import { Package, Plus, Calendar, ShieldCheck, Search, AlertCircle, Database } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { useSync } from '../hooks/useSync';
import { searchLocalProducts } from '../lib/db';
import { Product } from '../types/database';
import { formatINR, formatQuantityWithUnit } from '../lib/utils';

export const ProductsPage: React.FC = () => {
  const { role } = useAuth();
  const { isSyncing } = useSync();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);

  // Load products from local Dexie database
  const loadProducts = async () => {
    try {
      const results = await searchLocalProducts(searchQuery);
      if (selectedCategory === 'ALL') {
        setProducts(results);
      } else {
        setProducts(results.filter((p) => p.category.toUpperCase() === selectedCategory.toUpperCase()));
      }
    } catch (err) {
      console.error('Error loading products from Dexie:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [searchQuery, selectedCategory, isSyncing]);

  // Categories list
  const categories = ['ALL', 'Fungicide', 'Insecticide', 'Miticide', 'Fertilizer', 'Nutrient', 'Tools'];

  // Check if an expiry date is approaching within 90 days
  const isExpiringSoon = (expiryDateStr: string): boolean => {
    const expiry = new Date(expiryDateStr);
    const now = new Date();
    const diffDays = (expiry.getTime() - now.getTime()) / (1000 * 3600 * 24);
    return diffDays <= 90 && diffDays > 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-6 h-6 text-emerald-700" />
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Products & Batch Inventory
            </h1>
            <Badge variant="success" className="gap-1 font-mono text-[10px]">
              <Database className="w-3 h-3" />
              <span>Dexie Mirrored</span>
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Fungicides, insecticides, fertilizers & secateurs with FEFO batch & expiry tracking.
          </p>
        </div>

        {role === 'owner' && (
          <Button variant="primary" size="sm" className="gap-2">
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </Button>
        )}
      </div>

      {/* Regulatory & FEFO notices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs">
            <p className="font-bold text-emerald-950">Insecticides Act (1968) Compliance</p>
            <p className="text-emerald-800">
              Batch numbers, manufacturing units & expiry dates are recorded for each stock movement.
            </p>
          </div>
        </div>

        <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 flex items-start gap-3">
          <Calendar className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs">
            <p className="font-bold text-amber-950">First-Expired, First-Out (FEFO) Protocol</p>
            <p className="text-amber-800">
              Batches nearing expiry are highlighted so older stock is rotated first during billing.
            </p>
          </div>
        </div>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="w-full sm:flex-1">
            <Input
              type="text"
              placeholder="Search product by Brand, Trade Name, Technical Salt, or Barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4 text-slate-400" />}
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap ${
                selectedCategory.toUpperCase() === cat.toUpperCase()
                  ? 'bg-emerald-700 text-white shadow-sm shadow-emerald-700/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Inventory Cards View (md:hidden) */}
      <div className="md:hidden space-y-2.5 pb-28">
        {loading ? (
          <div className="p-8 text-center text-slate-400 bg-white rounded-2xl border border-[#e2edf0]">
            Loading local product inventory...
          </div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center text-slate-400 bg-white rounded-2xl border border-[#e2edf0]">
            No matching products found.
          </div>
        ) : (
          products.map((p) => {
            const expiring = isExpiringSoon(p.expiry_date);
            return (
              <div
                key={p.id}
                className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">{p.name}</p>
                    <p className="text-[11px] text-teal-800 font-medium truncate">
                      {p.technical_name || p.brand}
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-[#0e525b] font-mono shrink-0">
                    {formatINR(p.retail_price)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {p.category}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">{p.batch_no}</span>
                    {expiring && (
                      <span className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded font-bold border border-amber-200">
                        Expiring
                      </span>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-slate-800 font-mono">
                      {formatQuantityWithUnit(p.current_stock, p.unit_measure)}
                    </span>
                    {p.current_stock < 30 && (
                      <span className="text-[10px] text-amber-600 font-bold ml-1.5">Low Stock</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Products Table (hidden md:block) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Product Details</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Batch No</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4 text-right">Available Stock</th>
                <th className="py-3 px-4 text-right">Retail Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Loading local product catalog...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No matching products found.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const expiring = isExpiringSoon(p.expiry_date);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 text-sm">{p.name}</div>
                        <div className="text-emerald-700 font-medium text-[11px]">
                          {p.technical_name || p.brand}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          SKU: {p.sku} • Barcode: {p.barcode || 'N/A'}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[11px]">
                          {p.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-medium text-slate-700">
                        {p.batch_no}
                      </td>
                      <td className="py-3 px-4 font-mono">
                        {expiring ? (
                          <span className="text-amber-600 font-bold flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {p.expiry_date}
                          </span>
                        ) : (
                          <span className="text-slate-600">{p.expiry_date}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="font-bold text-slate-900">
                          {formatQuantityWithUnit(p.current_stock, p.unit_measure)}
                        </div>
                        {p.current_stock < 30 && (
                          <span className="text-[10px] text-amber-600 font-semibold">Low Stock</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                        {formatINR(p.retail_price)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="py-2.5 px-4 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between items-center">
          <span>Showing {products.length} products stored locally in IndexedDB</span>
          <span className="font-mono text-emerald-700 font-semibold">Offline Accessible</span>
        </div>
      </div>
    </div>
  );
};
