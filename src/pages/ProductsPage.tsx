import React, { useEffect, useState } from 'react';
import { Package, Plus, Search, AlertCircle, Database, Edit3, Barcode, FileSpreadsheet, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { CardSkeleton, TableSkeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useSync } from '../hooks/useSync';
import { searchLocalProducts } from '../lib/db';
import { Product } from '../types/database';
import { formatINR, formatQuantityWithUnit } from '../lib/utils';
import { ProductDetailModal } from '../components/pos/ProductDetailModal';
import { ProductFormModal } from '../components/inventory/ProductFormModal';
import { BarcodeStickerModal } from '../components/inventory/BarcodeStickerModal';
import { ProductCsvImportModal } from '../components/inventory/ProductCsvImportModal';
import { MasterCatalogModal } from '../components/inventory/MasterCatalogModal';

export const ProductsPage: React.FC = () => {
  const { role } = useAuth();
  const { isSyncing } = useSync();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  const [barcodeProduct, setBarcodeProduct] = useState<Product | null>(null);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [isMasterCatalogOpen, setIsMasterCatalogOpen] = useState(false);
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

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-purple-200 text-purple-900 bg-purple-50 hover:bg-purple-100"
            onClick={() => {
              setBarcodeProduct(null);
              setIsBarcodeModalOpen(true);
            }}
          >
            <Barcode className="w-4 h-4 text-purple-700" />
            <span>Barcode Stickers</span>
          </Button>

          {(role === 'owner' || role === 'manager') && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 border-amber-300 text-amber-900 bg-amber-50 hover:bg-amber-100 font-bold"
                onClick={() => setIsMasterCatalogOpen(true)}
              >
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Master Catalog Library</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 border-slate-300 text-slate-700 hover:bg-slate-100"
                onClick={() => setIsCsvModalOpen(true)}
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                <span>Import CSV</span>
              </Button>

              <Button
                variant="primary"
                size="sm"
                className="gap-2 shadow-emerald-700/20"
                onClick={() => {
                  setEditingProduct(null);
                  setIsFormModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4" />
                <span>Add New Product</span>
              </Button>
            </>
          )}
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

        {/* Category Pills & Reset Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory.toUpperCase() === cat.toUpperCase()
                  ? 'bg-emerald-700 text-white shadow-sm shadow-emerald-700/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
          {(selectedCategory !== 'ALL' || searchQuery.trim().length > 0) && (
            <button
              onClick={() => {
                setSelectedCategory('ALL');
                setSearchQuery('');
              }}
              className="px-3 py-1.5 rounded-lg text-rose-700 bg-rose-50 hover:bg-rose-100 font-bold whitespace-nowrap transition-colors cursor-pointer border border-rose-200 ml-auto"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Mobile Inventory Cards View (md:hidden) */}
      <div className="md:hidden space-y-2.5 pb-28">
        {loading ? (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-500">Loading catalog items...</p>
            <CardSkeleton count={4} />
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No Matching Products"
            description="No inventory items match your search or filter. Try searching for trade name, salt, or reset filters."
            actionLabel={selectedCategory !== 'ALL' || searchQuery ? 'Reset Filters' : 'Add New Product'}
            onAction={() => {
              if (selectedCategory !== 'ALL' || searchQuery) {
                setSelectedCategory('ALL');
                setSearchQuery('');
              } else {
                setEditingProduct(null);
                setIsFormModalOpen(true);
              }
            }}
          />
        ) : (
          products.map((p) => {
            const expiring = isExpiringSoon(p.expiry_date);
            return (
              <div
                key={p.id}
                onClick={() => setSelectedProduct(p)}
                className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs space-y-2 cursor-pointer hover:border-teal-400 active:scale-98 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold text-sm text-slate-900 break-words leading-tight">{p.name}</p>
                    <p className="text-xs text-teal-800 font-bold mt-0.5 break-words">
                      {p.technical_name || p.brand}
                    </p>
                  </div>
                  <span className="text-sm font-black text-[#0e525b] font-mono shrink-0 whitespace-nowrap">
                    {formatINR(p.retail_price)}
                  </span>
                </div>

                {/* Dosage & Pack Size Ribbon */}
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  <span className="text-[10px] font-mono font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                    Pack: {p.pack_size} {p.unit_measure}
                  </span>
                  {p.dose && (
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md font-mono">
                      Dose: {p.dose}
                    </span>
                  )}
                  <span className="text-[10px] font-semibold text-slate-500 font-mono">
                    Brand: {p.brand}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {p.category}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">Batch: {p.batch_no}</span>
                    {expiring && (
                      <span className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded font-bold border border-amber-200">
                        Expiring
                      </span>
                    )}
                  </div>

                  <div className="text-right flex items-center gap-1.5">
                    <span className="font-bold text-slate-800 font-mono">
                      {formatQuantityWithUnit(p.current_stock, p.unit_measure)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBarcodeProduct(p);
                        setIsBarcodeModalOpen(true);
                      }}
                      className="p-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-[10px]"
                      title="Generate Barcode Price Stickers"
                    >
                      <Barcode className="w-3.5 h-3.5" />
                    </button>

                    {(role === 'owner' || role === 'manager') && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingProduct(p);
                          setIsFormModalOpen(true);
                        }}
                        className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px]"
                        title="Edit Product Details & Prices"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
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
                <th className="py-3 px-4">Product & Chemical Formulation</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Batch & Expiry</th>
                <th className="py-3 px-4 text-right">Available Stock</th>
                <th className="py-3 px-4 text-right">Retail Price</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-4">
                    <TableSkeleton rows={6} />
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-4 text-center">
                    <EmptyState
                      icon={Package}
                      title="No Matching Products Found"
                      description="No catalog items matched your search query or category filter. You can reset filters or add a new SKU."
                      actionLabel={selectedCategory !== 'ALL' || searchQuery ? 'Reset All Filters' : 'Add New Product'}
                      onAction={() => {
                        if (selectedCategory !== 'ALL' || searchQuery) {
                          setSelectedCategory('ALL');
                          setSearchQuery('');
                        } else {
                          setEditingProduct(null);
                          setIsFormModalOpen(true);
                        }
                      }}
                    />
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const expiring = isExpiringSoon(p.expiry_date);
                  return (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedProduct(p)}
                      className="hover:bg-teal-50/30 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="font-extrabold text-slate-900 text-sm">{p.name}</div>
                        <div className="text-teal-800 font-bold text-xs mt-0.5">
                          {p.technical_name || p.brand}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {p.dose && (
                            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded font-mono">
                              Dose: {p.dose}
                            </span>
                          )}
                          <span className="text-[10px] text-slate-500 font-mono">
                            Pack: {p.pack_size} {p.unit_measure} • SKU: {p.sku}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[11px]">
                          {p.category}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-1">Brand: {p.brand}</div>
                      </td>
                      <td className="py-3 px-4 font-mono font-medium text-slate-700">
                        <div>Batch: {p.batch_no}</div>
                        {expiring ? (
                          <span className="text-amber-600 font-bold flex items-center gap-1 text-[11px] mt-0.5">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Exp: {p.expiry_date}
                          </span>
                        ) : (
                          <div className="text-slate-500 text-[11px] mt-0.5">Exp: {p.expiry_date}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="font-bold text-slate-900 text-sm">
                          {formatQuantityWithUnit(p.current_stock, p.unit_measure)}
                        </div>
                        {p.current_stock < 30 && (
                          <span className="text-[10px] text-amber-600 font-semibold">Low Stock</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-black text-slate-900 text-sm">
                        {formatINR(p.retail_price)}
                      </td>
                      <td className="py-3 px-4 text-center space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setBarcodeProduct(p);
                            setIsBarcodeModalOpen(true);
                          }}
                          className="px-2 py-1 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200/80 font-bold text-xs inline-flex items-center gap-1 transition-colors"
                          title="Generate Barcode Price Stickers"
                        >
                          <Barcode className="w-3 h-3" />
                          <span>Stickers</span>
                        </button>

                        {(role === 'owner' || role === 'manager') && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingProduct(p);
                              setIsFormModalOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold text-xs inline-flex items-center gap-1 transition-colors"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        )}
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

      {/* Product Detail Specifications Modal */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onEdit={(prod) => {
          setSelectedProduct(null);
          setEditingProduct(prod);
          setIsFormModalOpen(true);
        }}
      />

      {/* Add / Edit Product Modal */}
      <ProductFormModal
        product={editingProduct}
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingProduct(null);
        }}
        onSaved={async () => {
          await loadProducts();
        }}
      />

      {/* Barcode Sticker Generator Modal */}
      {isBarcodeModalOpen && (
        <BarcodeStickerModal
          isOpen={isBarcodeModalOpen}
          onClose={() => {
            setIsBarcodeModalOpen(false);
            setBarcodeProduct(null);
          }}
          initialProduct={barcodeProduct}
        />
      )}

      {/* CSV Product Import Modal */}
      {isCsvModalOpen && (
        <ProductCsvImportModal
          isOpen={isCsvModalOpen}
          onClose={() => setIsCsvModalOpen(false)}
          onImportComplete={async () => {
            await loadProducts();
          }}
        />
      )}

      {/* 1-Click Master Catalog Library Importer */}
      {isMasterCatalogOpen && (
        <MasterCatalogModal
          isOpen={isMasterCatalogOpen}
          onClose={() => setIsMasterCatalogOpen(false)}
          onImportComplete={async () => {
            await loadProducts();
          }}
        />
      )}
    </div>
  );
};

