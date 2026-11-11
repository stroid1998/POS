import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Package,
  Save,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import { Product, UnitMeasure } from '../../types/database';
import { db } from '../../lib/db';
import { playBeep, triggerHaptic } from '../../lib/sound';
import { useAuth } from '../../context/AuthContext';

interface ProductFormModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: (product: Product) => void;
}

const CATEGORIES = [
  'Fungicide',
  'Insecticide',
  'Fertilizer',
  'PGR & Growth',
  'Tools & Secateurs',
  'Weedicide',
  'Seeds',
  'Packing Material',
];

const UNIT_MEASURES: UnitMeasure[] = ['KG', 'GM', 'LTR', 'ML', 'BAG', 'PACK', 'UNIT'];

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  product,
  isOpen,
  onClose,
  onSaved,
}) => {
  const { role } = useAuth();
  const isEditing = Boolean(product);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('Fungicide');
  const [technicalName, setTechnicalName] = useState('');
  const [unitMeasure, setUnitMeasure] = useState<UnitMeasure>('LTR');
  const [packSize, setPackSize] = useState<number>(1);
  const [retailPrice, setRetailPrice] = useState<string>('0');
  const [minSellingPrice, setMinSellingPrice] = useState<string>('0');
  const [wholesaleCost, setWholesaleCost] = useState<string>('0');
  const [gstRate, setGstRate] = useState<number>(18);
  const [hsnCode, setHsnCode] = useState<string>('3808');
  const [currentStock, setCurrentStock] = useState<string>('10');
  const [minStockLevel, setMinStockLevel] = useState<string>('2');
  const [batchNo, setBatchNo] = useState<string>('');
  const [expiryDate, setExpiryDate] = useState<string>('');
  const [barcode, setBarcode] = useState<string>('');
  const [dose, setDose] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize form when product opens or changes
  useEffect(() => {
    if (product) {
      setName(product.name);
      setBrand(product.brand);
      setCategory(product.category);
      setTechnicalName(product.technical_name || '');
      setUnitMeasure(product.unit_measure);
      setPackSize(product.pack_size || 1);
      setRetailPrice(product.retail_price?.toString() || '0');
      setMinSellingPrice(product.min_selling_price?.toString() || '0');
      setWholesaleCost(product.wholesale_cost?.toString() || '0');
      setGstRate(product.gst_rate ?? 18);
      setHsnCode(product.hsn_code || '3808');
      setCurrentStock(product.current_stock?.toString() || '0');
      setMinStockLevel(product.min_stock_level?.toString() || '2');
      setBatchNo(product.batch_no || '');
      setExpiryDate(product.expiry_date || '');
      setBarcode(product.barcode || '');
      setDose(product.dose || '');
      setDescription(product.description || '');
    } else {
      // Default new product values
      const now = new Date();
      const nextYear = new Date(now.getFullYear() + 2, 11, 31).toISOString().split('T')[0];
      setName('');
      setBrand('Bayer CropScience');
      setCategory('Fungicide');
      setTechnicalName('');
      setUnitMeasure('LTR');
      setPackSize(1);
      setRetailPrice('1200');
      setMinSellingPrice('1150');
      setWholesaleCost('1050');
      setGstRate(18);
      setHsnCode('3808');
      setCurrentStock('20');
      setMinStockLevel('5');
      setBatchNo(`BAT-${now.getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
      setExpiryDate(nextYear);
      setBarcode(Math.floor(8901000000000 + Math.random() * 999999999).toString());
      setDose('');
      setDescription('');
    }
    setErrorMsg(null);
  }, [product, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMsg('Product trade name is required.');
      return;
    }

    const numRetail = parseFloat(retailPrice) || 0;
    const numMsp = parseFloat(minSellingPrice) || 0;
    const numWholesale = parseFloat(wholesaleCost) || 0;
    const numStock = parseInt(currentStock, 10) || 0;
    const numMinStock = parseInt(minStockLevel, 10) || 0;

    if (numRetail <= 0) {
      setErrorMsg('Retail Price (MRP) must be greater than zero.');
      return;
    }

    if (numMsp > numRetail) {
      setErrorMsg('Floor Price (MSP) cannot exceed Retail Price (MRP).');
      return;
    }

    if (!batchNo.trim()) {
      setErrorMsg('Batch number is required for statutory FEFO compliance.');
      return;
    }

    if (!expiryDate) {
      setErrorMsg('Expiry date is mandatory for pesticide & fungicide tracking.');
      return;
    }

    setIsSaving(true);
    try {
      const productId = product?.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `prod-${Date.now()}`);
      const nowIso = new Date().toISOString();

      const savedProd: Product = {
        id: productId,
        sku: product?.sku || `SKU-${Date.now().toString().slice(-6)}`,
        barcode: barcode.trim() || null,
        name: trimmedName,
        technical_name: technicalName.trim() || null,
        brand: brand.trim() || 'General Agrochemicals',
        category,
        unit_measure: unitMeasure,
        pack_size: Number(packSize) || 1,
        retail_price: numRetail,
        min_selling_price: numMsp > 0 ? numMsp : numRetail * 0.95,
        wholesale_cost: numWholesale > 0 ? numWholesale : numRetail * 0.85,
        gst_rate: Number(gstRate) || 18,
        hsn_code: hsnCode.trim() || '3808',
        dose: dose.trim() || null,
        description: description.trim() || null,
        current_stock: numStock,
        min_stock_level: numMinStock,
        batch_no: batchNo.trim(),
        expiry_date: expiryDate,
        is_active: true,
        created_at: product?.created_at || nowIso,
        updated_at: nowIso,
      };

      // Persist to Dexie
      await db.products.put(savedProd);

      playBeep(2200, 120);
      triggerHaptic(50);
      onSaved(savedProd);
      onClose();
    } catch (err: any) {
      console.error('Failed to save product:', err);
      setErrorMsg(err.message || 'Failed to save product in local database.');
    } finally {
      setIsSaving(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 via-teal-50/50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                {isEditing ? `Edit Product: ${product?.name}` : 'Add New Agrochemical Product'}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Statutory FEFO batching, chemical formulation & retail price configuration
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-semibold">{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Basic Product Identity */}
          <div className="space-y-3">
            <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400">
              Product Identity & Brand
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Product Trade Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Antracol, Score, Confidor, M-45"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Brand / Manufacturer *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bayer, Syngenta, Dhanuka, BASF"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Technical Salt / Formulation
                </label>
                <input
                  type="text"
                  placeholder="e.g. Propineb 70% WP, Difenoconazole 25% EC"
                  value={technicalName}
                  onChange={(e) => setTechnicalName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Measure & Packaging */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400">
              Measure & Packaging
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Unit Measure
                </label>
                <select
                  value={unitMeasure}
                  onChange={(e) => setUnitMeasure(e.target.value as UnitMeasure)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-emerald-600"
                >
                  {UNIT_MEASURES.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Pack Size
                </label>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  value={packSize}
                  onChange={(e) => setPackSize(parseFloat(e.target.value) || 1)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-medium text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  HSN Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. 38089190"
                  value={hsnCode}
                  onChange={(e) => setHsnCode(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                />
                <p className="text-[10px] text-slate-400 mt-1">8-digit GST tariff code for agricultural goods</p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  GST Rate (%)
                </label>
                <select
                  value={gstRate}
                  onChange={(e) => setGstRate(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                >
                  <option value={0}>0% (Exempt)</option>
                  <option value={5}>5% (Fertilizers)</option>
                  <option value={12}>12%</option>
                  <option value={18}>18% (Pesticides)</option>
                  <option value={28}>28%</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Pricing & Floor MSP Protection */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400">
                Pricing & Counter Margins
              </h4>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Floor MSP Protected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <label className="block font-bold text-slate-800">
                  Retail Price / MRP (₹) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    step="any"
                    required
                    value={retailPrice}
                    onChange={(e) => setRetailPrice(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl font-mono font-bold text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <p className="text-[10px] text-slate-400">Standard counter selling price</p>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-1">
                <label className="block font-bold text-amber-900">
                  Minimum Floor MSP (₹) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-amber-500 font-bold">₹</span>
                  <input
                    type="number"
                    step="any"
                    required
                    value={minSellingPrice}
                    onChange={(e) => setMinSellingPrice(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 bg-white border border-amber-300 rounded-xl font-mono font-bold text-sm text-amber-950 focus:outline-none focus:border-amber-600"
                  />
                </div>
                <p className="text-[10px] text-amber-700">Cashier cannot sell below this price</p>
              </div>

              {(role === 'owner' || role === 'manager') && (
                <div className="p-3 rounded-2xl bg-sky-50/60 border border-sky-200/80 space-y-1">
                  <label className="block font-bold text-sky-900">
                    Wholesale / Landed Cost (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-sky-500 font-bold">₹</span>
                    <input
                      type="number"
                      step="any"
                      value={wholesaleCost}
                      onChange={(e) => setWholesaleCost(e.target.value)}
                      className="w-full pl-7 pr-3 py-2 bg-white border border-sky-300 rounded-xl font-mono font-bold text-sm text-sky-950 focus:outline-none focus:border-sky-600"
                    />
                  </div>
                  <p className="text-[10px] text-sky-700">Protected margin calculation</p>
                </div>
              )}
            </div>
          </div>

          {/* Section 4: Batch & Statutory Inventory */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400">
              Statutory Batch & Expiry (FEFO)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Current Stock *
                </label>
                <input
                  type="number"
                  required
                  value={currentStock}
                  onChange={(e) => setCurrentStock(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Batch No. *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BY-2026-08"
                  value={batchNo}
                  onChange={(e) => setBatchNo(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Expiry Date *
                </label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Barcode / EAN
                </label>
                <input
                  type="text"
                  placeholder="Scan or enter barcode..."
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                />
                <p className="text-[10px] text-slate-400 mt-1">Enables instant counter lookup via laser or camera scanner</p>
              </div>
            </div>
          </div>

          {/* Section 5: Orchard Advisory & Dosage */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400">
              Orchard Dose & Usage Guidelines
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Recommended Spray Dose
                </label>
                <input
                  type="text"
                  placeholder="e.g. 600g per 200L water (Orchard drum)"
                  value={dose}
                  onChange={(e) => setDose(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Product Description / Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. Protective fungicide for apple scab and premature leaf fall"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold flex items-center gap-2 shadow-md shadow-emerald-800/20 active:scale-95 transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving Product...' : isEditing ? 'Update Product' : 'Save New Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
