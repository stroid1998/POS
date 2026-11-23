import React, { useState } from 'react';
import {
  Database,
  Plus,
  Check,
  Search,
  X,
  Sparkles,
  Download,
} from 'lucide-react';
import { MASTER_CATALOG, MasterCatalogItem } from '../../config/masterCatalog';
import { db } from '../../lib/db';
import { Product } from '../../types/database';
import { formatINR } from '../../lib/utils';
import { Button } from '../ui/Button';

interface MasterCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: (count: number) => void;
}

export const MasterCatalogModal: React.FC<MasterCatalogModalProps> = ({
  isOpen,
  onClose,
  onImportComplete,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<'ALL' | 'agri' | 'hardware' | 'pharmacy' | 'general'>('ALL');
  const [importedIds, setImportedIds] = useState<Set<string>>(new Set());
  const [isSeedingAll, setIsSeedingAll] = useState(false);

  if (!isOpen) return null;

  const filteredItems = MASTER_CATALOG.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.technical_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.hsn_code.includes(searchQuery);
    const matchesSector = sectorFilter === 'ALL' || item.sector === sectorFilter;
    return matchesSearch && matchesSector;
  });

  const handleImportSingle = async (item: MasterCatalogItem) => {
    try {
      const now = new Date().toISOString();
      const newProduct: Product = {
        id: `prod-${item.id.replace('mc-', '')}-${Date.now().toString().slice(-4)}`,
        name: item.name,
        brand: item.brand,
        category: item.category,
        technical_name: item.technical_name,
        hsn_code: item.hsn_code,
        gst_rate: item.gst_rate,
        retail_price: item.retail_price,
        wholesale_cost: item.wholesale_price,
        credit_price: item.credit_price,
        pack_size: 1,
        current_stock: 50, // default starter shelf stock
        unit_measure: item.unit_measure,
        batch_no: `BAT-${Math.floor(1000 + Math.random() * 9000)}`,
        expiry_date: new Date(Date.now() + 365 * 24 * 3600 * 1000 * 2).toISOString().slice(0, 10),
        barcode: `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        sku: `${item.brand.slice(0, 3).toUpperCase()}-${item.name.slice(0, 4).toUpperCase()}`,
        is_active: true,
        created_at: now,
        updated_at: now,
      };

      await db.products.add(newProduct);
      setImportedIds((prev) => new Set(prev).add(item.id));
      onImportComplete(1);
    } catch (err) {
      console.error('Error importing single item:', err);
    }
  };

  const handleSeedAllSector = async () => {
    setIsSeedingAll(true);
    try {
      const itemsToSeed = MASTER_CATALOG.filter(
        (i) => sectorFilter === 'ALL' || i.sector === sectorFilter
      );
      const now = new Date().toISOString();

      let count = 0;
      for (const item of itemsToSeed) {
        const newProduct: Product = {
          id: `prod-${item.id.replace('mc-', '')}-${Date.now().toString().slice(-4)}-${count}`,
          name: item.name,
          brand: item.brand,
          category: item.category,
          technical_name: item.technical_name,
          hsn_code: item.hsn_code,
          gst_rate: item.gst_rate,
          retail_price: item.retail_price,
          wholesale_cost: item.wholesale_price,
          credit_price: item.credit_price,
          pack_size: 1,
          current_stock: 40,
          unit_measure: item.unit_measure,
          batch_no: `BAT-${Math.floor(1000 + Math.random() * 9000)}`,
          expiry_date: new Date(Date.now() + 365 * 24 * 3600 * 1000 * 2).toISOString().slice(0, 10),
          barcode: `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
          sku: `${item.brand.slice(0, 3).toUpperCase()}-${item.name.slice(0, 4).toUpperCase()}`,
          is_active: true,
          created_at: now,
          updated_at: now,
        };
        await db.products.add(newProduct);
        count++;
      }

      onImportComplete(count);
      onClose();
    } catch (err) {
      console.error('Error bulk importing from master catalog:', err);
    } finally {
      setIsSeedingAll(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl text-slate-100 space-y-4 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shadow-xs">
              <Database className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                DukaanHQ Master Product Catalog
                <span className="text-[10px] bg-amber-500/20 text-amber-300 font-mono font-bold px-2 py-0.5 rounded-full">
                  VERIFIED HSN & GST
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                1-click import pre-configured Indian fertilizers, pesticides, tools & hardware without manual typing
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
          <div className="flex-1 flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl w-full">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by brand, product name, active salt (e.g. Hexaconazole), or HSN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none text-xs text-white placeholder:text-slate-500 focus:outline-hidden"
            />
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setSectorFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                sectorFilter === 'ALL'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setSectorFilter('agri')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                sectorFilter === 'agri'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              Agri & Spray
            </button>
            <button
              type="button"
              onClick={() => setSectorFilter('hardware')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                sectorFilter === 'hardware'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              Hardware
            </button>
            <button
              type="button"
              onClick={() => setSectorFilter('pharmacy')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                sectorFilter === 'pharmacy'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              Pharmacy
            </button>
            <button
              type="button"
              onClick={() => setSectorFilter('general')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                sectorFilter === 'general'
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              FMCG / Kirana
            </button>
          </div>
        </div>

        {/* Catalog Items Table */}
        <div className="flex-1 overflow-y-auto border border-slate-800 rounded-2xl bg-slate-950/60">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] sticky top-0 border-b border-slate-800 z-10">
              <tr>
                <th className="px-4 py-2.5">Product & Brand</th>
                <th className="px-3 py-2.5">Technical / Salt Formula</th>
                <th className="px-3 py-2.5">HSN & GST</th>
                <th className="px-3 py-2.5">MRP Rate</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredItems.map((item) => {
                const isImported = importedIds.has(item.id);
                return (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-2.5">
                      <p className="font-bold text-white leading-tight">{item.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {item.brand} • <span className="text-amber-400 font-mono">{item.unit_measure}</span>
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="font-mono text-[11px] text-emerald-300 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/30">
                        {item.technical_name || 'Standard Retail'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-mono text-slate-300">{item.hsn_code}</p>
                      <p className="text-[10px] text-slate-500">{item.gst_rate}% GST</p>
                    </td>
                    <td className="px-3 py-2.5 font-bold text-white">
                      {formatINR(item.retail_price)}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      {isImported ? (
                        <span className="text-[11px] font-bold text-emerald-400 flex items-center justify-end gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Added</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleImportSingle(item)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 hover:text-slate-950 text-amber-300 font-bold text-xs transition-colors inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3 stroke-[3]" />
                          <span>Import Product</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Actions */}
        <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Showing {filteredItems.length} verified items in library</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button variant="secondary" size="sm" onClick={onClose} className="text-xs">
              Done
            </Button>
            <Button
              size="sm"
              onClick={handleSeedAllSector}
              isLoading={isSeedingAll}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 border-transparent shadow-md cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Import All {filteredItems.length} Items</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
