import React, { useState } from 'react';
import {
  Search,
  Check,
  Send,
} from 'lucide-react';
import { MASTER_CATALOG, MasterCatalogItem } from '../../config/masterCatalog';
import { useTenant } from '../../context/TenantContext';
import { getTenantDb } from '../../lib/db';
import { Product } from '../../types/database';
import { formatINR } from '../../lib/utils';
import { Button } from '../../components/ui/Button';

export const AdminCatalogPage: React.FC = () => {
  const { allTenants } = useTenant();
  const [catalog] = useState<MasterCatalogItem[]>(MASTER_CATALOG);
  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<'ALL' | 'agri' | 'hardware'>('ALL');
  const [pushedMessage, setPushedMessage] = useState<string | null>(null);
  const [isPushingAll, setIsPushingAll] = useState(false);

  const filteredItems = catalog.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.technical_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.hsn_code.includes(searchQuery);
    const matchesSector = sectorFilter === 'ALL' || item.sector === sectorFilter;
    return matchesSearch && matchesSector;
  });

  const handlePushItemToAllStores = async (item: MasterCatalogItem) => {
    try {
      const now = new Date().toISOString();
      let pushedStoreCount = 0;

      for (const tenant of allTenants) {
        const tenantDb = getTenantDb(tenant.id);
        const existing = await tenantDb.products.where('name').equals(item.name).first();

        const productData: Product = {
          id: existing ? existing.id : `prod-pushed-${item.id}-${tenant.id.slice(0, 4)}`,
          tenant_id: tenant.id,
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
          current_stock: existing ? existing.current_stock : 50,
          unit_measure: item.unit_measure,
          batch_no: existing ? existing.batch_no : `BAT-${Math.floor(1000 + Math.random() * 9000)}`,
          expiry_date: existing ? existing.expiry_date : new Date(Date.now() + 365 * 24 * 3600 * 1000 * 2).toISOString().slice(0, 10),
          barcode: existing ? existing.barcode : `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
          sku: existing ? existing.sku : `${item.brand.slice(0, 3).toUpperCase()}-${item.name.slice(0, 4).toUpperCase()}`,
          is_active: true,
          created_at: existing ? existing.created_at : now,
          updated_at: now,
        };

        await tenantDb.products.put(productData);
        pushedStoreCount++;
      }

      setPushedMessage(`⚡ Pushed "${item.name}" to all ${pushedStoreCount} active stores!`);
      setTimeout(() => setPushedMessage(null), 3500);
    } catch (err: any) {
      console.error('Error pushing product to stores:', err);
      alert('Failed to broadcast product: ' + err.message);
    }
  };

  const handlePushEntireSectorCatalog = async () => {
    if (!confirm(`Push all ${filteredItems.length} master items to all ${allTenants.length} customer stores?`)) {
      return;
    }

    setIsPushingAll(true);
    try {
      const now = new Date().toISOString();

      for (const tenant of allTenants) {
        const tenantDb = getTenantDb(tenant.id);

        for (const item of filteredItems) {
          const existing = await tenantDb.products.where('name').equals(item.name).first();
          const productData: Product = {
            id: existing ? existing.id : `prod-bulk-${item.id}-${tenant.id.slice(0, 4)}`,
            tenant_id: tenant.id,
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
            current_stock: existing ? existing.current_stock : 40,
            unit_measure: item.unit_measure,
            batch_no: existing ? existing.batch_no : `BAT-${Math.floor(1000 + Math.random() * 9000)}`,
            expiry_date: existing ? existing.expiry_date : new Date(Date.now() + 365 * 24 * 3600 * 1000 * 2).toISOString().slice(0, 10),
            barcode: existing ? existing.barcode : `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
            sku: existing ? existing.sku : `${item.brand.slice(0, 3).toUpperCase()}-${item.name.slice(0, 4).toUpperCase()}`,
            is_active: true,
            created_at: existing ? existing.created_at : now,
            updated_at: now,
          };
          await tenantDb.products.put(productData);
        }
      }

      setPushedMessage(`⚡ Successfully broadcast ${filteredItems.length} master products to ${allTenants.length} stores!`);
      setTimeout(() => setPushedMessage(null), 4000);
    } catch (err: any) {
      console.error('Bulk broadcast failed:', err);
    } finally {
      setIsPushingAll(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            Central Master Product Pusher
            <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono font-bold px-2 py-0.5 rounded-full">
              GLOBAL REPOSITORY
            </span>
          </h1>
          <p className="text-xs text-slate-400">
            Centrally push new pesticide/fertilizer brands, government HSN tax revisions, and MRP updates across all {allTenants.length} merchant databases
          </p>
        </div>

        <Button
          size="sm"
          onClick={handlePushEntireSectorCatalog}
          isLoading={isPushingAll}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 border-transparent shadow-lg shadow-amber-500/20"
        >
          <Send className="w-4 h-4" />
          <span>Broadcast All ({filteredItems.length}) to All Stores</span>
        </Button>
      </div>

      {pushedMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{pushedMessage}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="flex-1 flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl w-full">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search master repository by brand, product name, active ingredient or HSN..."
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
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            All Sectors
          </button>
          <button
            type="button"
            onClick={() => setSectorFilter('agri')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              sectorFilter === 'agri'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Agri Inputs
          </button>
          <button
            type="button"
            onClick={() => setSectorFilter('hardware')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              sectorFilter === 'hardware'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Hardware
          </button>
        </div>
      </div>

      {/* Master Catalog Table */}
      <div className="border border-slate-800 rounded-3xl bg-slate-900 overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
            <tr>
              <th className="px-5 py-3">Product Name & Brand</th>
              <th className="px-4 py-3">Technical / Chemical Formula</th>
              <th className="px-4 py-3">HSN Code & GST</th>
              <th className="px-4 py-3">Wholesale / Retail Rate</th>
              <th className="px-4 py-3 text-right">Central Broadcast</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {filteredItems.map((item) => (
              <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="px-5 py-3">
                  <p className="font-bold text-white text-sm">{item.name}</p>
                  <p className="text-[11px] text-slate-400">
                    {item.brand} • <span className="text-amber-400 font-mono font-bold">{item.unit_measure}</span>
                  </p>
                </td>
                <td className="px-4 py-3">
                  <span className="font-mono text-[11px] text-emerald-300 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/30">
                    {item.technical_name}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <p className="font-mono text-slate-200">{item.hsn_code}</p>
                  <p className="text-[10px] text-emerald-400 font-mono font-bold">{item.gst_rate}% GST</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-bold text-white">{formatINR(item.retail_price)}</p>
                  <p className="text-[10px] text-slate-400 font-mono">Cost: {formatINR(item.wholesale_price)}</p>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handlePushItemToAllStores(item)}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500 hover:text-slate-950 text-amber-300 font-bold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                    title={`Push "${item.name}" directly into all ${allTenants.length} customer store databases`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Push to {allTenants.length} Stores</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
