import React, { useState, useEffect } from 'react';
import {
  Settings,
  Store,
  Printer,
  Shield,
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle2,
  Database,
  Save,
  Volume2,
} from 'lucide-react';
import { StoreSettings, Product, Customer } from '../types/database';
import { db } from '../lib/db';
import { playBeep, triggerHaptic } from '../lib/sound';
import { syncEngine } from '../services/syncEngine';

const DEFAULT_SETTINGS: StoreSettings = {
  store_name: 'Kanwar Enterprises',
  tagline: 'Agri-Retail POS & Orchard Supply Hub',
  address: 'Shali Bazar, Theog, Shimla, Himachal Pradesh - 171201',
  phone: '9816012345',
  email: 'kanwar.enterprises.theog@gmail.com',
  gstin: '02AABCK9901M1Z5',
  license_no: 'HP-AGRO-LIC-2024-8841',
  upi_vpa: 'kanwar.enterprises@upi',
  default_paper_width: '80mm',
  sound_enabled: true,
  default_credit_markup: 15,
};

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'STORE' | 'HARDWARE' | 'IMPORT'>('STORE');

  // Import State
  const [importType, setImportType] = useState<'PRODUCTS' | 'CUSTOMERS'>('PRODUCTS');
  const [importRows, setImportRows] = useState<any[]>([]);
  const [importFileName, setImportFileName] = useState<string>('');
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [importSuccessCount, setImportSuccessCount] = useState<number | null>(null);
  const [isHydratingMaster, setIsHydratingMaster] = useState<boolean>(false);
  const [masterHydrateSuccess, setMasterHydrateSuccess] = useState<string | null>(null);

  // Load settings from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('kanwar_store_settings');
    if (saved) {
      try {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(saved) });
      } catch (err) {
        console.warn('Failed to parse settings:', err);
      }
    }
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('kanwar_store_settings', JSON.stringify(settings));
    setSavedSuccess(true);
    playBeep(2200, 150);
    triggerHaptic(50);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // CSV Parsing
  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        alert('CSV file is empty or missing data rows.');
        return;
      }

      const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
      const rows = lines.slice(1).map((line) => {
        const values = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
        const obj: any = {};
        headers.forEach((h, idx) => {
          obj[h] = values[idx] || '';
        });
        return obj;
      });

      setImportRows(rows);
      setImportSuccessCount(null);
    };
    reader.readAsText(file);
  };

  const handleExecuteImport = async () => {
    if (importRows.length === 0) return;

    setIsImporting(true);
    let successCount = 0;
    try {
      const now = new Date().toISOString();

      if (importType === 'PRODUCTS') {
        for (const row of importRows) {
          if (!row.name) continue;
          const prodRecord: Product = {
            id: row.id || (crypto.randomUUID ? crypto.randomUUID() : 'prod-' + Math.random().toString(36).substring(2, 9)),
            sku: row.sku || `SKU-${Math.floor(100000 + Math.random() * 900000)}`,
            barcode: row.barcode || `${Math.floor(100000000000 + Math.random() * 900000000000)}`,
            name: row.name,
            category: row.category || 'Fungicide',
            brand: row.brand || 'General Agro',
            technical_name: row.technical_name || null,
            pack_size: parseFloat(row.pack_size) || 1,
            unit_measure: row.unit_measure || 'LTR',
            wholesale_cost: parseFloat(row.purchase_price || row.wholesale_cost) || 100,
            retail_price: parseFloat(row.retail_price) || 150,
            min_selling_price: parseFloat(row.min_selling_price) || undefined,
            gst_rate: parseFloat(row.gst_rate) || 18,
            current_stock: parseFloat(row.current_stock) || 10,
            min_stock_level: parseFloat(row.min_stock_level) || 5,
            batch_no: row.batch_no || 'BATCH-2026',
            expiry_date: row.expiry_date || '2027-12-31',
            is_active: true,
            created_at: now,
            updated_at: now,
          };
          await db.products.put(prodRecord);
          successCount++;
        }
      } else {
        // Customers import
        for (const row of importRows) {
          if (!row.name || !row.phone) continue;
          const custRecord: Customer = {
            id: row.id || (crypto.randomUUID ? crypto.randomUUID() : 'c-' + Math.random().toString(36).substring(2, 9)),
            name: row.name,
            phone: row.phone,
            village: row.village || 'Theog',
            orchard_name: row.orchard_name || null,
            credit_limit: parseFloat(row.credit_limit) || 50000,
            current_balance: parseFloat(row.current_balance) || 0,
            credit_markup_percent: parseFloat(row.credit_markup_percent) || 15,
            mandi_name: row.mandi_name || 'Parala Mandi',
            arhtiya_name: row.arhtiya_name || null,
            is_active: true,
            created_at: now,
          };
          await db.customers.put(custRecord);
          successCount++;
        }
      }

      setImportSuccessCount(successCount);
      playBeep(2200, 200);
      triggerHaptic(100);
    } catch (err) {
      console.error('Failed to import data:', err);
      alert('Error during bulk import. Check CSV formatting.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleForceHydrateMasterCatalog = async () => {
    setIsHydratingMaster(true);
    setMasterHydrateSuccess(null);
    try {
      await syncEngine.hydrateCatalog(true);
      const prodCount = await db.products.count();
      const suppCount = await db.suppliers.count();
      setMasterHydrateSuccess(`Successfully loaded ${prodCount} products & ${suppCount} distributors into local database!`);
      playBeep(2400, 150);
      triggerHaptic(50);
    } catch (err: any) {
      alert(`Failed to reload catalog: ${err.message}`);
    } finally {
      setIsHydratingMaster(false);
    }
  };

  const downloadSampleCSV = (type: 'PRODUCTS' | 'CUSTOMERS') => {
    let content = '';
    let filename = '';

    if (type === 'PRODUCTS') {
      filename = 'kanwar_sample_products.csv';
      content = `name,category,brand,technical_name,pack_size,unit_measure,purchase_price,retail_price,gst_rate,current_stock,batch_no,expiry_date
Luna Experience,Fungicide,Bayer,Fluopyram + Tebuconazole,1,LTR,2100,2450,18,40,B26-9041,2027-05-31
Score 250 EC,Fungicide,Syngenta,Difenoconazole,1,LTR,1250,1450,18,30,SYN-881,2027-08-30
Voliam Flexi,Insecticide,Syngenta,Thiamethoxam + Chlorantraniliprole,500,ML,1140,1350,18,25,VF-4491,2027-04-15
Conika,Fungicide,Dhanuka,Kasugamycin + Copper Oxychloride,1,KG,950,1120,18,50,CNK-092,2027-11-20
Neem Oil 10000 PPM,Bio-Pesticide,Local,Azadirachtin,1,LTR,450,550,12,60,NM-2026,2028-01-31`;
    } else {
      filename = 'kanwar_sample_orchardists.csv';
      content = `name,phone,village,orchard_name,credit_limit,current_balance,credit_markup_percent,mandi_name,arhtiya_name
Ramesh Verma,9816012345,Sandhu,Verma Royal Apple Estate,75000,12500,15,Parala Mandi,Shop #14 Hatu Fruit
Surender Negi,9816155667,Fagu,Negi Golden Orchard,50000,0,10,Dhalli Mandi,Shop #8 Himalayan Agro
Dinesh Thakur,9816899001,Narkanda,Hatu Heights,100000,45000,20,Azadpur Mandi,Shop #104 Fruit Corp
Sunil Sharma,9816233445,Matiana,Sunil Royal Delicious,60000,5000,15,Solan Mandi,Shop #22 Himachal Mandi`;
    }

    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Settings className="w-6 h-6 text-emerald-700" />
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Store Profile & System Settings
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Shop details, Insecticide Licenses, thermal receipt printer formatting & bulk CSV data import.
          </p>
        </div>

        {savedSuccess && (
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-1.5 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Settings Saved Successfully</span>
          </div>
        )}
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-2xl px-4 pt-2 gap-2 text-xs font-bold shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab('STORE')}
          className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'STORE'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Store className="w-4 h-4" />
          <span>Shop Profile & Licenses</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('HARDWARE')}
          className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'HARDWARE'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Printer className="w-4 h-4" />
          <span>Peripherals & Thermal Printer</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('IMPORT')}
          className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'IMPORT'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Bulk CSV / Excel Importer</span>
        </button>
      </div>

      {/* TAB 1: STORE PROFILE */}
      {activeTab === 'STORE' && (
        <form onSubmit={handleSaveSettings} className="bg-white rounded-b-2xl p-6 border border-slate-200 shadow-sm space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase">Shop / Business Name *</label>
              <input
                type="text"
                required
                value={settings.store_name}
                onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase">Tagline / Subheading</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700 uppercase">Full Physical Address (Appears on Bills) *</label>
            <input
              type="text"
              required
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase">Contact Phone Number *</label>
              <input
                type="tel"
                required
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase">Contact Email</label>
              <input
                type="email"
                value={settings.email || ''}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase">GSTIN Identification</label>
              <input
                type="text"
                value={settings.gstin}
                onChange={(e) => setSettings({ ...settings, gstin: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase">Insecticides Act Dealer License #</label>
              <input
                type="text"
                value={settings.license_no}
                onChange={(e) => setSettings({ ...settings, license_no: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 uppercase">UPI VPA for Dynamic QR</label>
              <input
                type="text"
                value={settings.upi_vpa}
                onChange={(e) => setSettings({ ...settings, upi_vpa: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center gap-1.5 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save Shop Settings</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: HARDWARE & PRINTING */}
      {activeTab === 'HARDWARE' && (
        <form onSubmit={handleSaveSettings} className="bg-white rounded-b-2xl p-6 border border-slate-200 shadow-sm space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <label className="font-bold text-slate-800 uppercase flex items-center gap-1.5">
                <Printer className="w-4 h-4 text-emerald-700" />
                <span>Thermal Receipt Paper Format</span>
              </label>
              <select
                value={settings.default_paper_width}
                onChange={(e) =>
                  setSettings({ ...settings, default_paper_width: e.target.value as '80mm' | '58mm' })
                }
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-emerald-600"
              >
                <option value="80mm">80mm Full Width (Recommended for Counters)</option>
                <option value="58mm">58mm Compact Mobile Thermal Printer</option>
              </select>
              <p className="text-[11px] text-slate-500">
                Determines ESC/POS print CSS media style when clicking Print Receipt.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <label className="font-bold text-slate-800 uppercase flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-emerald-700" />
                <span>Scanner Audio & Haptic Feedback</span>
              </label>
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, sound_enabled: !settings.sound_enabled })}
                  className={`px-4 py-2 rounded-xl font-bold transition-colors ${
                    settings.sound_enabled
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {settings.sound_enabled ? 'Sound Enabled (Beep ON)' : 'Silent Mode'}
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Plays positive tone upon successful USB barcode scans & checkout completion.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 uppercase flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-amber-600" />
                <span>Owner Master PIN for Overrides & Voids</span>
              </span>
              <span className="text-xs font-mono font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded">
                Default: 1968
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Required when a cashier attempts to bill below floor MSP or void a completed transaction.
            </p>
          </div>

          <div className="pt-3 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center gap-1.5 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save Hardware Preferences</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: BULK CSV IMPORTER */}
      {activeTab === 'IMPORT' && (
        <div className="bg-white rounded-b-2xl p-6 border border-slate-200 shadow-sm space-y-5 text-xs">
          {/* Real Master Agrochemical Catalog (473 Products & 18 Suppliers) Reload */}
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-emerald-950 text-sm flex items-center gap-1.5">
                <Database className="w-4 h-4 text-emerald-700" />
                <span>Shop Master Agrochemical Catalog (473 Products & 18 Distributors)</span>
              </h4>
              <p className="text-xs text-emerald-800">
                Extracted from shop billing records with CIBRC active salts, Indian GST HSN codes, and Theog orchard spray dosages.
              </p>
              {masterHydrateSuccess && (
                <p className="text-xs text-emerald-700 font-bold mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{masterHydrateSuccess}</span>
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleForceHydrateMasterCatalog}
              disabled={isHydratingMaster}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all whitespace-nowrap active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isHydratingMaster ? 'Reloading...' : 'Reload Master Catalog'}</span>
            </button>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">Bulk Excel / CSV Data Ingestion</h4>
              <p className="text-xs text-slate-600">
                Upload custom product inventory or orchardist khata accounts via CSV spreadsheet.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => downloadSampleCSV('PRODUCTS')}
                className="px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 font-bold text-xs flex items-center gap-1 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Sample Products CSV</span>
              </button>

              <button
                type="button"
                onClick={() => downloadSampleCSV('CUSTOMERS')}
                className="px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 font-bold text-xs flex items-center gap-1 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Sample Orchardists CSV</span>
              </button>
            </div>
          </div>

          {/* Type Selector */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setImportType('PRODUCTS');
                setImportRows([]);
                setImportFileName('');
                setImportSuccessCount(null);
              }}
              className={`flex-1 py-2 rounded-xl font-bold border transition-colors ${
                importType === 'PRODUCTS'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              1. Import Products & Stock Catalog
            </button>

            <button
              type="button"
              onClick={() => {
                setImportType('CUSTOMERS');
                setImportRows([]);
                setImportFileName('');
                setImportSuccessCount(null);
              }}
              className={`flex-1 py-2 rounded-xl font-bold border transition-colors ${
                importType === 'CUSTOMERS'
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              2. Import Orchardist Khata Ledger Accounts
            </button>
          </div>

          {/* Upload Box */}
          <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-6 text-center bg-slate-50/50 transition-colors">
            <input
              type="file"
              id="csv-file-upload"
              accept=".csv"
              onChange={handleCSVUpload}
              className="hidden"
            />
            <label
              htmlFor="csv-file-upload"
              className="cursor-pointer flex flex-col items-center justify-center space-y-2"
            >
              <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-200 text-emerald-600">
                <Upload className="w-6 h-6" />
              </div>
              <span className="font-bold text-sm text-slate-900">
                {importFileName ? `Selected: ${importFileName}` : `Choose ${importType === 'PRODUCTS' ? 'Products' : 'Orchardists'} CSV File`}
              </span>
              <p className="text-xs text-slate-500">
                Click to browse or drag and drop comma-separated values (.csv)
              </p>
            </label>
          </div>

          {/* Preview Table */}
          {importRows.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">
                  Previewing {importRows.length} Rows from CSV:
                </span>
                <button
                  type="button"
                  disabled={isImporting}
                  onClick={handleExecuteImport}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center gap-1.5 transition-all"
                >
                  <Database className="w-4 h-4" />
                  <span>{isImporting ? 'Ingesting to Dexie...' : `Import ${importRows.length} Records`}</span>
                </button>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-x-auto max-h-64 overflow-y-auto">
                <table className="w-full text-left text-xs bg-white">
                  <thead className="bg-slate-100 sticky top-0 text-slate-600 font-bold uppercase text-[10px]">
                    <tr>
                      {Object.keys(importRows[0] || {}).map((col) => (
                        <th key={col} className="py-2 px-3 whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {importRows.slice(0, 10).map((r, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        {Object.values(r).map((val: any, cidx) => (
                          <td key={cidx} className="py-1.5 px-3 whitespace-nowrap text-slate-700 font-mono text-[11px]">
                            {String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {importRows.length > 10 && (
                <p className="text-[11px] text-slate-400">
                  Showing first 10 of {importRows.length} rows. Click "Import" above to ingest all.
                </p>
              )}
            </div>
          )}

          {/* Success confirmation */}
          {importSuccessCount !== null && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-900 animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold">Successfully Ingested {importSuccessCount} Records!</p>
                <p className="text-[11px] text-emerald-800">
                  Stored directly in your local IndexedDB cache and available instantly in POS & Khata ledger.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
