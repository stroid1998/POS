import React, { useState } from 'react';
import { Upload, X, CheckCircle2, FileSpreadsheet, Download, AlertTriangle } from 'lucide-react';
import { db } from '../../lib/db';
import { Product, UnitMeasure } from '../../types/database';
import { formatINR } from '../../lib/utils';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface ProductCsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: () => void;
}

export const ProductCsvImportModal: React.FC<ProductCsvImportModalProps> = ({
  isOpen,
  onClose,
  onImportComplete,
}) => {
  const [fileName, setFileName] = useState('');
  const [parsedProducts, setParsedProducts] = useState<Partial<Product>[]>([]);
  const [importing, setImporting] = useState(false);
  const [successCount, setSuccessCount] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const downloadSampleCSV = () => {
    const filename = 'kanwar_products_template.csv';
    const content = `name,category,brand,technical_name,pack_size,unit_measure,wholesale_cost,retail_price,gst_rate,current_stock,batch_no,expiry_date
Luna Experience,Fungicide,Bayer,Fluopyram + Tebuconazole,1,LTR,2100,2450,18,40,B26-9041,2027-05-31
Score 250 EC,Fungicide,Syngenta,Difenoconazole,1,LTR,1250,1450,18,30,SYN-8812,2027-08-30
Voliam Flexi,Insecticide,Syngenta,Thiamethoxam + Chlorantraniliprole,500,ML,1140,1350,18,25,VF-4491,2027-04-15
Conika,Fungicide,Dhanuka,Kasugamycin + Copper Oxychloride,1,KG,950,1120,18,50,CNK-0922,2027-11-20
Neem Oil 10000 PPM,Bio-Pesticide,Local,Azadirachtin,1,LTR,450,550,12,60,NM-2026,2028-01-31`;

    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setErrorMessage(null);
    setSuccessCount(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (lines.length < 2) {
          throw new Error('CSV file appears empty or missing header row.');
        }

        const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
        const rows: Partial<Product>[] = [];

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map((v) => v.trim());
          if (values.length < 3) continue;

          const rowData: Record<string, string> = {};
          headers.forEach((h, idx) => {
            rowData[h] = values[idx] || '';
          });

          const name = rowData['name'] || rowData['product_name'] || rowData['item'];
          if (!name) continue;

          const unit = (['KG', 'GM', 'LTR', 'ML', 'BAG', 'PACK', 'UNIT'].includes(
            (rowData['unit_measure'] || '').toUpperCase()
          )
            ? rowData['unit_measure'].toUpperCase()
            : 'UNIT') as UnitMeasure;

          rows.push({
            name,
            category: rowData['category'] || 'General',
            brand: rowData['brand'] || 'General',
            technical_name: rowData['technical_name'] || rowData['tech_name'] || name,
            pack_size: parseFloat(rowData['pack_size']) || 1,
            unit_measure: unit,
            wholesale_cost: parseFloat(rowData['wholesale_cost'] || rowData['purchase_price']) || 0,
            retail_price: parseFloat(rowData['retail_price'] || rowData['price'] || rowData['mrp']) || 100,
            gst_rate: parseFloat(rowData['gst_rate']) || 18,
            current_stock: parseFloat(rowData['current_stock'] || rowData['stock'] || rowData['qty']) || 10,
            batch_no: rowData['batch_no'] || `BATCH-${Date.now().toString().slice(-4)}`,
            expiry_date: rowData['expiry_date'] || '2027-12-31',
          });
        }

        if (rows.length === 0) {
          throw new Error('No valid product rows parsed. Please check the CSV format.');
        }

        setParsedProducts(rows);
        playBeep(1800, 80);
      } catch (err: any) {
        setErrorMessage(err.message || 'Failed to read CSV file.');
      }
    };
    reader.readAsText(file);
  };

  const handleCommitImport = async () => {
    if (parsedProducts.length === 0) return;
    setImporting(true);
    setErrorMessage(null);

    try {
      const now = new Date().toISOString();
      let imported = 0;

      for (const p of parsedProducts) {
        const id = typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : 'prod-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

        const newProduct: Product = {
          id,
          sku: `SKU-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 900)}`,
          barcode: `${Math.floor(100000000000 + Math.random() * 900000000000)}`,
          name: p.name!,
          category: p.category || 'General',
          brand: p.brand || 'General',
          technical_name: p.technical_name || p.name!,
          pack_size: p.pack_size || 1,
          unit_measure: p.unit_measure || 'UNIT',
          wholesale_cost: p.wholesale_cost || 0,
          retail_price: p.retail_price || 100,
          credit_price: Math.round((p.retail_price || 100) * 1.15),
          min_selling_price: Math.round((p.retail_price || 100) * 0.95),
          gst_rate: p.gst_rate || 18,
          current_stock: p.current_stock || 0,
          min_stock_level: 5,
          batch_no: p.batch_no || 'BATCH-NEW',
          expiry_date: p.expiry_date || '2027-12-31',
          is_active: true,
          created_at: now,
          updated_at: now,
        };

        await db.products.put(newProduct);
        imported++;
      }

      setSuccessCount(imported);
      playBeep(2000, 120);
      triggerHaptic(80);
      onImportComplete();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save products to local database.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">Import Products CSV</h3>
              <p className="text-xs text-slate-400">
                Bulk upload catalog items, wholesale costs, batches & stock
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Template helper banner */}
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-bold text-emerald-950">Need the correct column structure?</p>
              <p className="text-[11px] text-emerald-700">
                Download a pre-formatted Excel / CSV template with sample apple fungicides & insecticides.
              </p>
            </div>
            <button
              type="button"
              onClick={downloadSampleCSV}
              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CSV Template</span>
            </button>
          </div>

          {/* Upload Area */}
          <div className="border-2 border-dashed border-slate-300 hover:border-emerald-600 rounded-2xl p-6 text-center bg-slate-50/50 transition-colors">
            <input
              type="file"
              id="product-csv-input"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <label
              htmlFor="product-csv-input"
              className="cursor-pointer flex flex-col items-center justify-center space-y-2"
            >
              <div className="p-3 bg-white rounded-2xl shadow-xs border border-slate-200 text-emerald-600">
                <Upload className="w-6 h-6" />
              </div>
              <span className="font-bold text-sm text-slate-900">
                {fileName ? `Selected: ${fileName}` : 'Choose Products CSV File'}
              </span>
              <p className="text-xs text-slate-500">
                Click to browse comma-separated values (.csv)
              </p>
            </label>
          </div>

          {/* Error banner */}
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2 text-xs text-rose-800">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Success banner */}
          {successCount !== null && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-xs text-emerald-900 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Successfully imported {successCount} products into your local catalog!</span>
            </div>
          )}

          {/* Preview Table */}
          {parsedProducts.length > 0 && successCount === null && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Previewing {parsedProducts.length} Products:</span>
                <span className="text-[11px] text-emerald-700 font-normal">Ready to insert into Dexie</span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 sticky top-0">
                    <tr>
                      <th className="py-2 px-3">Product Name</th>
                      <th className="py-2 px-3">Brand</th>
                      <th className="py-2 px-3">Category</th>
                      <th className="py-2 px-3 text-right">MRP (₹)</th>
                      <th className="py-2 px-3 text-right">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                    {parsedProducts.slice(0, 10).map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="py-1.5 px-3 font-sans font-bold text-slate-900">{row.name}</td>
                        <td className="py-1.5 px-3">{row.brand}</td>
                        <td className="py-1.5 px-3">{row.category}</td>
                        <td className="py-1.5 px-3 text-right font-bold">{formatINR(row.retail_price || 0)}</td>
                        <td className="py-1.5 px-3 text-right">{row.current_stock}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {parsedProducts.length > 10 && (
                <p className="text-[10px] text-slate-400 text-center font-mono">
                  + {parsedProducts.length - 10} more rows
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-xl font-semibold text-xs"
          >
            Close
          </button>

          {parsedProducts.length > 0 && successCount === null && (
            <button
              type="button"
              disabled={importing}
              onClick={handleCommitImport}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-700/20 active:scale-95 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{importing ? 'Importing Products...' : `Confirm Import (${parsedProducts.length} Items)`}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
