import React, { useState } from 'react';
import { db } from '../../lib/db';
import { useTenant } from '../../context/TenantContext';
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Download,
  Users,
  Package,
} from 'lucide-react';

export const CustomerDataMigrationCard: React.FC = () => {
  const { tenant } = useTenant();
  const [importType, setImportType] = useState<'PRODUCTS' | 'CUSTOMERS'>('PRODUCTS');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importCount, setImportCount] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Download Sample Template for Stores
  const handleDownloadTemplate = () => {
    if (importType === 'PRODUCTS') {
      const csv = [
        'name,brand,category,unit_measure,retail_price,stock,batch_no,expiry_date,barcode',
        'Bayer Nativo 75 WG 500g,Bayer,Fungicide,PACK,1850,45,BAT-2026-01,2027-12-31,8901234567890',
        'Calcium Nitrate 50Kg,Yara,Fertilizer,BAG,2200,80,YAR-CN-99,2028-06-30,8909876543210',
      ].join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Product_Import_Template_${tenant.slug}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const csv = [
        'name,phone,village,credit_limit,current_balance',
        'Suresh Sharma,9816098765,Sandhu,50000,12500',
        'Virender Singh,9418012345,Kotkhai,75000,0',
      ].join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Customer_Khata_Import_Template_${tenant.slug}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  // Parse and Insert into IndexedDB / Dexie
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setImportStatus(null);
    setImportCount(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split(/\r\n|\n/).filter((l) => l.trim().length > 0);
        if (lines.length <= 1) {
          setImportStatus('Uploaded file is empty or missing headers.');
          setIsProcessing(false);
          return;
        }

        const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
        const dataRows = lines.slice(1);

        if (importType === 'PRODUCTS') {
          const productsToAdd: any[] = [];
          dataRows.forEach((row, idx) => {
            const cols = row.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
            if (cols.length >= 3 && cols[0]) {
              productsToAdd.push({
                id: `imp-p-${Date.now()}-${idx}`,
                sku: `SKU-${Date.now().toString().slice(-4)}-${idx}`,
                name: cols[headers.indexOf('name')] || cols[0],
                brand: cols[headers.indexOf('brand')] || 'General',
                category: cols[headers.indexOf('category')] || 'General',
                unit_measure: cols[headers.indexOf('unit_measure')] || 'PACK',
                retail_price: parseFloat(cols[headers.indexOf('retail_price')]) || 0,
                stock: parseFloat(cols[headers.indexOf('stock')]) || 0,
                batch_no: cols[headers.indexOf('batch_no')] || 'BATCH-01',
                expiry_date: cols[headers.indexOf('expiry_date')] || '2027-12-31',
                barcode: cols[headers.indexOf('barcode')] || '',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              });
            }
          });

          await db.products.bulkPut(productsToAdd);
          setImportCount(productsToAdd.length);
          setImportStatus(`Successfully imported ${productsToAdd.length} products into local inventory!`);
        } else {
          const customersToAdd: any[] = [];
          dataRows.forEach((row, idx) => {
            const cols = row.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
            if (cols.length >= 2 && cols[0]) {
              customersToAdd.push({
                id: `imp-c-${Date.now()}-${idx}`,
                name: cols[headers.indexOf('name')] || cols[0],
                phone: cols[headers.indexOf('phone')] || cols[1],
                village: cols[headers.indexOf('village')] || 'Local',
                credit_limit: parseFloat(cols[headers.indexOf('credit_limit')]) || 50000,
                current_balance: parseFloat(cols[headers.indexOf('current_balance')]) || 0,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              });
            }
          });

          await db.customers.bulkPut(customersToAdd);
          setImportCount(customersToAdd.length);
          setImportStatus(`Successfully imported ${customersToAdd.length} customer khata accounts!`);
        }
      } catch (err: any) {
        setImportStatus(`Import failed: ${err.message || 'Error processing spreadsheet format'}`);
      } finally {
        setIsProcessing(false);
      }
    };

    reader.readAsText(file);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden space-y-5 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[10px] font-black uppercase tracking-wider">
              Onboarding & Migration
            </span>
            <span className="text-xs text-slate-500 font-mono">1-Click Excel / CSV Importer</span>
          </div>
          <h3 className="text-lg font-black text-slate-900 mt-1">
            Migrate Store Data from Other Software
          </h3>
          <p className="text-xs text-slate-500">
            Switching from Marg, Busy, Vyapar, or Excel notebooks? Bulk import your existing catalog or customer debt balances in seconds.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setImportType('PRODUCTS');
              setImportStatus(null);
            }}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors ${
              importType === 'PRODUCTS'
                ? 'bg-white text-emerald-800 shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Products & Stock</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setImportType('CUSTOMERS');
              setImportStatus(null);
            }}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors ${
              importType === 'CUSTOMERS'
                ? 'bg-white text-sky-800 shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Customers & Khata</span>
          </button>
        </div>
      </div>

      {/* Upload & Template Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Step 1: Download Template */}
        <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/60 space-y-3 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Step 1</span>
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Download Standard {importType === 'PRODUCTS' ? 'Inventory' : 'Khata'} Template
            </h4>
            <p className="text-xs text-slate-500">
              Get the pre-formatted CSV template with all required columns and sample rows.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-2xs"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Download .CSV Template</span>
          </button>
        </div>

        {/* Step 2: Upload CSV */}
        <div className="border-2 border-dashed border-sky-300 rounded-2xl p-5 bg-sky-50/30 space-y-3 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-black uppercase text-sky-600 tracking-wider">Step 2</span>
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <UploadCloud className="w-4 h-4 text-sky-600" />
              Upload Populated Spreadsheet
            </h4>
            <p className="text-xs text-slate-500">
              Drop your completed CSV file here. Data validates instantly and loads into your offline POS database.
            </p>
          </div>

          <label className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs">
            <UploadCloud className="w-4 h-4" />
            <span>{isProcessing ? 'Validating & Importing...' : 'Select CSV File to Import'}</span>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              disabled={isProcessing}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Status Feedback */}
      {importStatus && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-center gap-2.5 animate-in fade-in ${
            importCount !== null && importCount > 0
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {importCount !== null && importCount > 0 ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span className="font-semibold">{importStatus}</span>
        </div>
      )}
    </div>
  );
};
