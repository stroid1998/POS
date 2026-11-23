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
  ChevronRight,
  RefreshCw,
  X,
  QrCode,
  Building2,
  FileText,
  CreditCard,
  FileCheck2,
} from 'lucide-react';
import { StoreSettings, Product, Customer } from '../types/database';
import { db } from '../lib/db';
import { playBeep, triggerHaptic } from '../lib/sound';
import { syncEngine } from '../services/syncEngine';
import { DEFAULT_STORE_SETTINGS, getStoreSettings, saveStoreSettings } from '../lib/settings';
import { ExternalDataVerificationCard } from '../components/verification/ExternalDataVerificationCard';
import { CustomerDataMigrationCard } from '../components/verification/CustomerDataMigrationCard';
import { SecuritySettingsCard } from '../components/settings/SecuritySettingsCard';
import { StaffManagementCard } from '../components/settings/StaffManagementCard';
import { BackupSettingsCard } from '../components/settings/BackupSettingsCard';
import { Users, Smartphone, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { validateUploadedFile } from '../lib/fileValidation';
import { printerService, PrinterDeviceStatus } from '../services/printerService';
import { Bluetooth, Usb } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { role, profile } = useAuth();
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'STORE' | 'STAFF' | 'HARDWARE' | 'IMPORT' | 'BACKUP' | 'VERIFICATION' | 'SECURITY'>('STORE');

  // Mobile Active Edit Sheet
  const [mobileActiveSetting, setMobileActiveSetting] = useState<
    'store' | 'tax' | 'bank' | 'invoice' | null
  >(null);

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
    setSettings(getStoreSettings());
    setHardwareStatus(printerService.getStatus());
  }, []);

  // Hardware Printer Pairing State
  const [hardwareStatus, setHardwareStatus] = useState<PrinterDeviceStatus>(printerService.getStatus());
  const [hardwareMsg, setHardwareMsg] = useState<string | null>(null);

  const handleConnectUsb = async () => {
    setHardwareMsg('Pairing USB printer...');
    const res = await printerService.requestUsbPrinter();
    setHardwareStatus(printerService.getStatus());
    setHardwareMsg(res.message);
  };

  const handleConnectBluetooth = async () => {
    setHardwareMsg('Pairing Bluetooth printer...');
    const res = await printerService.requestBluetoothPrinter();
    setHardwareStatus(printerService.getStatus());
    setHardwareMsg(res.message);
  };

  const handleDisconnectHardware = async () => {
    await printerService.disconnect();
    setHardwareStatus(printerService.getStatus());
    setHardwareMsg('Disconnected hardware printer. Reverted to standard browser print.');
  };

  const handleSaveSettings = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    saveStoreSettings(settings);
    setSavedSuccess(true);
    playBeep(2200, 150);
    triggerHaptic(50);
    if (mobileActiveSetting) setMobileActiveSetting(null);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const toggleSound = () => {
    const next = !settings.sound_enabled;
    const updated = { ...settings, sound_enabled: next };
    setSettings(updated);
    saveStoreSettings(updated);
    if (next) playBeep(2200, 100);
  };

  const togglePaperWidth = () => {
    const next = settings.default_paper_width === '80mm' ? '58mm' : '80mm';
    const updated: StoreSettings = { ...settings, default_paper_width: next };
    setSettings(updated);
    saveStoreSettings(updated);
    playBeep(2000, 80);
  };

  const toggleDefaultFormat = () => {
    const next = settings.default_invoice_format === 'thermal' ? 'bill_of_supply' : 'thermal';
    const updated: StoreSettings = { ...settings, default_invoice_format: next };
    setSettings(updated);
    saveStoreSettings(updated);
    playBeep(2000, 80);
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
      setMasterHydrateSuccess(
        `Successfully loaded ${prodCount} products & ${suppCount} distributors into local database!`
      );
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
      filename = 'kanwar_sample_customers.csv';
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

  // Dedicated streamlined view for Field Agent: No complicated hardware/GST clutter
  if (role === 'field') {
    return (
      <div className="max-w-2xl mx-auto space-y-6 py-6 px-4">
        {/* Field Agent Header Card */}
        <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase bg-emerald-100 text-emerald-800">
                Field Officer Terminal
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-1">Field Agent Settings & Sync</h2>
              <p className="text-xs text-slate-500">
                Simplified offline profile and territory sync controls for field operations.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2 text-xs">
            <div className="flex justify-between items-center text-slate-600">
              <span>Logged-in Officer</span>
              <span className="font-bold text-slate-900">{profile?.full_name || 'Field Officer'}</span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Assigned Territory</span>
              <span className="font-bold text-emerald-700">Theog • Fagu • Matiana Orchards</span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Offline Database</span>
              <span className="font-bold text-slate-900 font-mono flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                IndexedDB Active
              </span>
            </div>
          </div>

          {/* Action Links */}
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={handleForceHydrateMasterCatalog}
              disabled={isHydratingMaster}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${isHydratingMaster ? 'animate-spin' : ''}`} />
              <span>{isHydratingMaster ? 'Synchronizing Catalog...' : 'Force Sync Catalog & Growers'}</span>
            </button>

            {masterHydrateSuccess && (
              <p className="text-xs font-semibold text-emerald-600 text-center animate-fade-in">
                {masterHydrateSuccess}
              </p>
            )}

            <Link
              to="/field-sales"
              className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all"
            >
              <span>Go to Field-Sales Terminal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Audio / Feedback Preference */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900">Audio Feedback</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-800">Touch & Scan Sound</p>
              <p className="text-[11px] text-slate-500">Play confirmation tone when booking field orders</p>
            </div>
            <button
              type="button"
              onClick={toggleSound}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                settings.sound_enabled ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform absolute top-0.5 ${
                  settings.sound_enabled ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ============================================================ */}
      {/* MOBILE APP SETTINGS VIEW (Screen 8 - md:hidden)              */}
      {/* ============================================================ */}
      <div className="md:hidden space-y-4 pb-28">
        {/* Mobile Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Store Settings</h1>
            <p className="text-xs text-slate-500">Shop profile, bank, invoice & printer</p>
          </div>
          {savedSuccess && (
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full animate-in fade-in">
              Saved
            </span>
          )}
        </div>

        {/* Master Hydration banner if triggered */}
        {masterHydrateSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-900 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <p className="font-semibold">{masterHydrateSuccess}</p>
          </div>
        )}

        {/* Section 1: Business Profile */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
            Store & Tax Details
          </p>
          <div className="bg-white rounded-2xl border border-[#e2edf0] shadow-xs divide-y divide-slate-100 overflow-hidden">
            {/* Store Profile Card */}
            <button
              type="button"
              onClick={() => setMobileActiveSetting('store')}
              className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-50 active:bg-slate-100 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#0e525b] shrink-0">
                  <Store className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{settings.store_name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{settings.address}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            {/* GSTIN & Licenses */}
            <button
              type="button"
              onClick={() => setMobileActiveSetting('tax')}
              className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-50 active:bg-slate-100 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#0e525b] shrink-0">
                  <Shield className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">GSTIN & License</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {settings.gstin} • {settings.license_no}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          </div>
        </div>

        {/* Section 2: Bank & UPI Settlements */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
            Bank & UPI Settlements
          </p>
          <div className="bg-white rounded-2xl border border-[#e2edf0] shadow-xs divide-y divide-slate-100 overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileActiveSetting('bank')}
              className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-50 active:bg-slate-100 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#0e525b] shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">Bank & Settlement Account</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {settings.bank_name || 'UCO Bank ,THEOG'} • A/C: {settings.bank_account_no}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setMobileActiveSetting('bank')}
              className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-50 active:bg-slate-100 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#0e525b] shrink-0">
                  <QrCode className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">UPI Payment VPA & QR</p>
                  <p className="text-[11px] text-slate-500 font-mono truncate">{settings.upi_vpa}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          </div>
        </div>

        {/* Section 3: Invoicing & Printing */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
            Invoice & Printing Format
          </p>
          <div className="bg-white rounded-2xl border border-[#e2edf0] shadow-xs divide-y divide-slate-100 overflow-hidden">
            {/* Invoice Prefix & Terms */}
            <button
              type="button"
              onClick={() => setMobileActiveSetting('invoice')}
              className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-50 active:bg-slate-100 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#0e525b] shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">Invoice Prefix & Terms</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    Prefix: <strong className="font-mono text-slate-800">{settings.invoice_prefix || 'KE/SL/25-26'}</strong>
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            {/* Default Format Toggle */}
            <div className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#0e525b] shrink-0">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Default Bill Layout</p>
                  <p className="text-[11px] text-slate-500">Preferred view at checkout</p>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleDefaultFormat}
                className="px-2.5 py-1.5 rounded-xl border border-teal-600/30 text-xs font-bold bg-teal-50 text-[#0e525b] active:scale-95 transition-all"
              >
                {settings.default_invoice_format === 'thermal' ? 'Thermal Roll' : 'Bill of Supply'}
              </button>
            </div>

            {/* Default Invoice Theme Selector */}
            <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-800 shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Default Invoice Theme</p>
                  <p className="text-[11px] text-slate-500">Professional layout template applied to bills</p>
                </div>
              </div>
              <select
                value={settings.invoice_theme_id || 'classic_gst'}
                onChange={(e) => {
                  const updated: StoreSettings = { ...settings, invoice_theme_id: e.target.value as any };
                  setSettings(updated);
                  saveStoreSettings(updated);
                }}
                className="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold bg-white text-slate-800 shadow-2xs"
              >
                <option value="classic_gst">Classic Statutory GST</option>
                <option value="modern_emerald">Agri & Organic Emerald</option>
                <option value="executive_dark">Executive Midnight & Gold</option>
                <option value="minimal_compact">Clean Clinical Cyan (Pharmacy)</option>
                <option value="retail_thermal">Fast POS Thermal Slip</option>
              </select>
            </div>

            {/* Paper Width Toggle */}
            <div className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#0e525b] shrink-0">
                  <Printer className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Receipt Paper Width</p>
                  <p className="text-[11px] text-slate-500">Thermal receipt size</p>
                </div>
              </div>
              <button
                type="button"
                onClick={togglePaperWidth}
                className="px-3 py-1.5 rounded-xl border border-teal-600/30 text-xs font-bold bg-teal-50 text-[#0e525b] active:scale-95 transition-all"
              >
                {settings.default_paper_width}
              </button>
            </div>

            {/* Sound Toggle */}
            <div className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#0e525b] shrink-0">
                  <Volume2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Audio Cues & Scans</p>
                  <p className="text-[11px] text-slate-500">Beep on barcode scan</p>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleSound}
                className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                  settings.sound_enabled ? 'bg-[#0e525b]' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                    settings.sound_enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Section 4: Data & Offline Catalog */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
            Data & Offline Catalog
          </p>
          <div className="bg-white rounded-2xl border border-[#e2edf0] shadow-xs divide-y divide-slate-100 overflow-hidden">
            <button
              type="button"
              disabled={isHydratingMaster}
              onClick={handleForceHydrateMasterCatalog}
              className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-50 active:bg-slate-100 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#0e525b] shrink-0">
                  <RefreshCw className={`w-4 h-4 ${isHydratingMaster ? 'animate-spin' : ''}`} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Hydrate Master Catalog</p>
                  <p className="text-[11px] text-slate-500">473 Himachal Agro-Chemicals</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#0e525b] shrink-0">
                {isHydratingMaster ? 'Syncing...' : 'Reload'}
              </span>
            </button>

            <div className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#0e525b] shrink-0">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Offline Storage Engine</p>
                  <p className="text-[11px] text-slate-500">Dexie IndexedDB (Zero Latency)</p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
                Active
              </span>
            </div>
          </div>
        </div>

        {/* Section 5: System Information */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">System Info</p>
          <div className="bg-white rounded-2xl p-4 border border-[#e2edf0] shadow-xs space-y-2 text-xs">
            <div className="flex justify-between items-center text-slate-600">
              <span>App Edition</span>
              <span className="font-bold text-slate-900">Kanwar POS v2.4 (PWA)</span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Primary Counter</span>
              <span className="font-bold text-slate-900">Theog Shali Bazar Main Counter</span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Timezone</span>
              <span className="font-bold text-slate-900 font-mono">Asia/Kolkata (IST +05:30)</span>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* MOBILE EDIT BOTTOM SHEETS                                    */}
        {/* ============================================================ */}
        {mobileActiveSetting && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex flex-col justify-end animate-in fade-in">
            <div className="bg-white rounded-t-3xl p-5 space-y-4 max-h-[88vh] overflow-y-auto animate-in slide-in-from-bottom duration-200">
              {/* Sheet Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="font-bold text-slate-900 text-sm">
                  {mobileActiveSetting === 'store' && 'Edit Store Profile & Address'}
                  {mobileActiveSetting === 'tax' && 'Edit Tax, License & Credit Tier'}
                  {mobileActiveSetting === 'bank' && 'Edit Bank & UPI Details'}
                  {mobileActiveSetting === 'invoice' && 'Edit Invoice & Print Preferences'}
                </h4>
                <button
                  type="button"
                  onClick={() => setMobileActiveSetting(null)}
                  className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* SHEET 1: STORE PROFILE */}
              {mobileActiveSetting === 'store' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Store / Shop Name *</label>
                    <input
                      type="text"
                      value={settings.store_name}
                      onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Tagline / Subheading</label>
                    <input
                      type="text"
                      value={settings.tagline}
                      onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Physical Address (on Bills) *</label>
                    <textarea
                      rows={2}
                      value={settings.address}
                      onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">State</label>
                      <input
                        type="text"
                        value={settings.state || 'Himachal Pradesh'}
                        onChange={(e) => setSettings({ ...settings, state: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Pincode</label>
                      <input
                        type="text"
                        value={settings.pincode || '171212'}
                        onChange={(e) => setSettings({ ...settings, pincode: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Phone Number *</label>
                      <input
                        type="text"
                        value={settings.phone}
                        onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Email</label>
                      <input
                        type="email"
                        value={settings.email || ''}
                        onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SHEET 2: TAX & REGISTRATIONS */}
              {mobileActiveSetting === 'tax' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">GSTIN Number</label>
                    <input
                      type="text"
                      value={settings.gstin}
                      onChange={(e) => setSettings({ ...settings, gstin: e.target.value.toUpperCase() })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-xs uppercase"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Insecticides Act Dealer License #</label>
                    <input
                      type="text"
                      value={settings.license_no}
                      onChange={(e) => setSettings({ ...settings, license_no: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Default Credit (Khata) Markup (%)</label>
                    <input
                      type="number"
                      value={settings.default_credit_markup}
                      onChange={(e) =>
                        setSettings({ ...settings, default_credit_markup: parseFloat(e.target.value) || 0 })
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-xs"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Applied dynamically when calculating credit (udhar) pricing for orchardists.
                    </p>
                  </div>
                </div>
              )}

              {/* SHEET 3: BANK DETAILS & UPI */}
              {mobileActiveSetting === 'bank' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Bank Name & Branch</label>
                    <input
                      type="text"
                      value={settings.bank_name || ''}
                      placeholder="e.g. UCO Bank ,THEOG"
                      onChange={(e) => setSettings({ ...settings, bank_name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Account Holder Name</label>
                    <input
                      type="text"
                      value={settings.bank_account_holder || ''}
                      placeholder="e.g. Kanwar Enterprises"
                      onChange={(e) => setSettings({ ...settings, bank_account_holder: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Bank Account Number</label>
                      <input
                        type="text"
                        value={settings.bank_account_no || ''}
                        placeholder="e.g. 12345678901234"
                        onChange={(e) => setSettings({ ...settings, bank_account_no: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">IFSC Code</label>
                      <input
                        type="text"
                        value={settings.bank_ifsc || ''}
                        placeholder="e.g. UCBA0001329"
                        onChange={(e) => setSettings({ ...settings, bank_ifsc: e.target.value.toUpperCase() })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-xs uppercase"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Merchant UPI VPA ID</label>
                    <input
                      type="text"
                      value={settings.upi_vpa}
                      onChange={(e) => setSettings({ ...settings, upi_vpa: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-xs"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Printed on the Bill of Supply QR Code and checkout counter QR.
                    </p>
                  </div>

                  {/* Merchant Static QR Code Upload */}
                  <div className="pt-2 border-t border-slate-100">
                    <label className="font-bold text-slate-700 block mb-1">Merchant QR Code Image</label>
                    <p className="text-[11px] text-slate-500 mb-2">
                      Upload your shop or merchant QR code image (PhonePe, Google Pay, Paytm standee QR). When uploaded, this exact QR is displayed at checkout and printed on bills.
                    </p>
                    {settings.static_qr_image_url ? (
                      <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-xl border border-slate-200">
                        <img
                          src={settings.static_qr_image_url}
                          alt="Merchant QR"
                          className="w-16 h-16 object-contain rounded-lg border border-slate-300 bg-white"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-800">Custom QR Code Active</p>
                          <p className="text-[10px] text-slate-500 truncate">Static QR image saved</p>
                          <button
                            type="button"
                            onClick={() => setSettings({ ...settings, static_qr_image_url: undefined })}
                            className="text-[11px] font-bold text-rose-600 hover:text-rose-700 mt-1"
                          >
                            Remove QR Image
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-300 rounded-xl hover:border-emerald-500 cursor-pointer bg-slate-50/50 hover:bg-emerald-50/20 transition-all text-center">
                        <Upload className="w-5 h-5 text-slate-400 mb-1" />
                        <span className="text-xs font-bold text-slate-700">Tap to upload QR image</span>
                        <span className="text-[10px] text-slate-400">PNG, JPG or WebP (Max 2MB)</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const validation = await validateUploadedFile(file, ['IMAGE']);
                              if (!validation.valid) {
                                alert(validation.error || 'Invalid QR image file');
                                return;
                              }
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                setSettings({
                                  ...settings,
                                  static_qr_image_url: ev.target?.result as string,
                                });
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    )}
                  </div>
                </div>
              )}

              {/* SHEET 4: INVOICE & PRINTING */}
              {mobileActiveSetting === 'invoice' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Invoice Number Prefix</label>
                    <input
                      type="text"
                      value={settings.invoice_prefix || 'KE/SL/25-26'}
                      onChange={(e) => setSettings({ ...settings, invoice_prefix: e.target.value })}
                      placeholder="e.g. KE/SL/25-26"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-xs"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Appears on Bills of Supply and WhatsApp (e.g. KE/SL/25-26/706).
                    </p>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Terms and Conditions Note</label>
                    <textarea
                      rows={2}
                      value={settings.terms_and_conditions || 'Thanks for doing business with us!'}
                      onChange={(e) => setSettings({ ...settings, terms_and_conditions: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Default Layout</label>
                      <select
                        value={settings.default_invoice_format || 'bill_of_supply'}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            default_invoice_format: e.target.value as 'bill_of_supply' | 'thermal',
                          })
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      >
                        <option value="bill_of_supply">Bill of Supply (Standard)</option>
                        <option value="thermal">Thermal Roll</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Paper Roll Width</label>
                      <select
                        value={settings.default_paper_width}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            default_paper_width: e.target.value as '80mm' | '58mm',
                          })
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      >
                        <option value="80mm">80mm Wide Roll</option>
                        <option value="58mm">58mm Compact</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Sheet Save Button */}
              <button
                type="button"
                onClick={() => handleSaveSettings()}
                className="w-full py-3 bg-[#0e525b] hover:bg-[#093c43] text-white rounded-xl font-bold text-xs shadow-md transition-all active:scale-98"
              >
                Save Changes
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* DESKTOP SETTINGS VIEW (hidden md:block)                      */}
      {/* ============================================================ */}
      <div className="hidden md:block space-y-6">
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
              Shop identity, Bank & UPI accounts, Insecticide Licenses, Bill of Supply & receipt preferences.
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
            <span>Shop Profile & Bank Details</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('STAFF')}
            className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'STAFF'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Staff & Team Access</span>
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
            <span>Invoicing & Thermal Printing</span>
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
            <span>Master Catalog & CSV Import</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('BACKUP')}
            className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'BACKUP'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Database Backup &amp; Recovery</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('VERIFICATION')}
            className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'VERIFICATION'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileCheck2 className="w-4 h-4" />
            <span>External Verification & Spray Schedules</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('SECURITY')}
            className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'SECURITY'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Security, TPM & Cloud Escrow</span>
          </button>
        </div>

        {/* TAB 1: STORE PROFILE & BANK DETAILS */}
        {activeTab === 'STORE' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white rounded-b-2xl p-6 border border-slate-200 shadow-sm space-y-5 text-xs"
          >
            {/* Business Identity */}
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-slate-700 uppercase">Full Physical Address (Appears on Bills) *</label>
                <input
                  type="text"
                  required
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">State</label>
                  <input
                    type="text"
                    value={settings.state || 'Himachal Pradesh'}
                    onChange={(e) => setSettings({ ...settings, state: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Pincode</label>
                  <input
                    type="text"
                    value={settings.pincode || '171212'}
                    onChange={(e) => setSettings({ ...settings, pincode: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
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

            {/* Tax & Registrations */}
            <div className="pt-3 border-t border-slate-100">
              <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider mb-2">
                Tax & Legal Registrations
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">GSTIN Identification</label>
                  <input
                    type="text"
                    value={settings.gstin}
                    onChange={(e) => setSettings({ ...settings, gstin: e.target.value.toUpperCase() })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Dealer License #</label>
                  <input
                    type="text"
                    value={settings.license_no}
                    onChange={(e) => setSettings({ ...settings, license_no: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Default Credit Markup (%)</label>
                  <input
                    type="number"
                    value={settings.default_credit_markup}
                    onChange={(e) =>
                      setSettings({ ...settings, default_credit_markup: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>

            {/* Bank Details & UPI */}
            <div className="pt-3 border-t border-slate-100">
              <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider mb-2">
                Bank & UPI Settlement (Prints on Bill of Supply)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Bank Name</label>
                  <input
                    type="text"
                    value={settings.bank_name || ''}
                    placeholder="e.g. UCO Bank ,THEOG"
                    onChange={(e) => setSettings({ ...settings, bank_name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Account Holder</label>
                  <input
                    type="text"
                    value={settings.bank_account_holder || ''}
                    placeholder="e.g. Kanwar Enterprises"
                    onChange={(e) => setSettings({ ...settings, bank_account_holder: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Account Number</label>
                  <input
                    type="text"
                    value={settings.bank_account_no || ''}
                    placeholder="e.g. 12345678901234"
                    onChange={(e) => setSettings({ ...settings, bank_account_no: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">IFSC Code</label>
                  <input
                    type="text"
                    value={settings.bank_ifsc || ''}
                    placeholder="e.g. UCBA0001329"
                    onChange={(e) => setSettings({ ...settings, bank_ifsc: e.target.value.toUpperCase() })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Merchant UPI VPA ID</label>
                  <input
                    type="text"
                    value={settings.upi_vpa}
                    placeholder="e.g. merchant@okaxis"
                    onChange={(e) => setSettings({ ...settings, upi_vpa: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Invoice Number Prefix</label>
                  <input
                    type="text"
                    value={settings.invoice_prefix || 'KE/SL/25-26'}
                    placeholder="e.g. KE/SL/25-26"
                    onChange={(e) => setSettings({ ...settings, invoice_prefix: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              {/* Merchant Static QR Code Upload Section */}
              <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <h5 className="font-bold text-slate-800 text-xs">Store UPI QR Code (Static Merchant Standee)</h5>
                    <p className="text-[11px] text-slate-500 mt-0.5 max-w-xl">
                      Upload your shop's official merchant QR code image (PhonePe, Paytm, Google Pay, BharatPe standee). Once saved, checkout screens and printed bills of supply will use this static QR code directly.
                    </p>
                  </div>
                  {settings.static_qr_image_url ? (
                    <div className="flex items-center gap-3 shrink-0">
                      <img
                        src={settings.static_qr_image_url}
                        alt="Merchant QR"
                        className="w-14 h-14 object-contain rounded-lg border border-slate-300 bg-white p-1"
                      />
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, static_qr_image_url: undefined })}
                        className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors"
                      >
                        Remove QR
                      </button>
                    </div>
                  ) : (
                    <label className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:border-emerald-600 text-slate-700 font-bold text-xs shadow-xs hover:bg-emerald-50/30 cursor-pointer flex items-center gap-2 transition-all shrink-0">
                      <Upload className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Upload QR Code Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const validation = await validateUploadedFile(file, ['IMAGE']);
                            if (!validation.valid) {
                              alert(validation.error || 'Invalid QR image file');
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              setSettings({
                                ...settings,
                                static_qr_image_url: ev.target?.result as string,
                              });
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  )}
                </div>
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

        {/* TAB 2: INVOICING & THERMAL PRINTING */}
        {activeTab === 'HARDWARE' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white rounded-b-2xl p-6 border border-slate-200 shadow-sm space-y-5 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="font-bold text-slate-800 uppercase flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-emerald-700" />
                  <span>Default Invoice Layout</span>
                </label>
                <select
                  value={settings.default_invoice_format || 'bill_of_supply'}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      default_invoice_format: e.target.value as 'bill_of_supply' | 'thermal',
                    })
                  }
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-emerald-600"
                >
                  <option value="bill_of_supply">Bill of Supply (Standard Format - Recommended)</option>
                  <option value="thermal">Thermal Roll (Compact)</option>
                </select>
                <p className="text-[11px] text-slate-500">
                  Selects default view displayed after sale completion and when printing invoices.
                </p>
              </div>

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
                  <option value="80mm">80mm Full Width (Standard Counter Roll)</option>
                  <option value="58mm">58mm Compact Mobile Thermal Roll</option>
                </select>
                <p className="text-[11px] text-slate-500">
                  Used when selecting Thermal Roll in Receipt Modal.
                </p>
              </div>
            </div>

            {/* Direct Hardware ESC/POS Pairing Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50/70 via-teal-50/40 to-slate-50 border border-emerald-200/80 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                    <Printer className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">
                      Direct Hardware Thermal Printer (Silent Sub-200ms Prints)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Bypasses OS browser print dialog for instant POS receipts via WebUSB, WebSerial or WebBluetooth.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono ${
                      hardwareStatus.connected
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${hardwareStatus.connected ? 'bg-emerald-600 animate-pulse' : 'bg-slate-400'}`} />
                    {hardwareStatus.connected ? hardwareStatus.deviceName : 'Using Browser Print'}
                  </span>
                </div>
              </div>

              {hardwareMsg && (
                <div className="p-2.5 rounded-xl bg-white border border-emerald-200 text-xs font-medium text-emerald-900">
                  {hardwareMsg}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleConnectUsb}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <Usb className="w-3.5 h-3.5 text-blue-600" />
                  <span>Pair USB Printer</span>
                </button>

                <button
                  type="button"
                  onClick={handleConnectBluetooth}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <Bluetooth className="w-3.5 h-3.5 text-cyan-600" />
                  <span>Pair Bluetooth Belt Printer</span>
                </button>

                {hardwareStatus.connected && (
                  <button
                    type="button"
                    onClick={handleDisconnectHardware}
                    className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-xs transition-colors"
                  >
                    Disconnect Hardware
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  Plays tone upon successful barcode scan & checkout confirmation.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 uppercase flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-amber-600" />
                    <span>Owner Master PIN for Overrides & Voids</span>
                  </span>
                  <span className="text-xs font-mono font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded">
                    Configurable in Security Tab
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Required when editing bills past 24 hours, overriding credit limit, or billing below MSP.
                </p>
              </div>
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
          <div className="space-y-6">
            <CustomerDataMigrationCard />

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
                  Upload custom product inventory or customer khata accounts via CSV spreadsheet.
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
                  <span>Sample Customers CSV</span>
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
                2. Import Customer Khata Ledger Accounts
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
                  {importFileName ? `Selected: ${importFileName}` : `Choose ${importType === 'PRODUCTS' ? 'Products' : 'Customers'} CSV File`}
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
          </div>
        )}

        {/* TAB: DATABASE BACKUP & RECOVERY */}
        {activeTab === 'BACKUP' && (
          <div className="pt-2">
            <BackupSettingsCard />
          </div>
        )}

        {/* TAB 4: EXTERNAL DATA VERIFICATION & SPRAY SCHEDULES */}
        {activeTab === 'VERIFICATION' && (
          <div className="pt-2">
            <ExternalDataVerificationCard />
          </div>
        )}

        {/* TAB: STAFF & TEAM ACCESS */}
        {activeTab === 'STAFF' && (
          <div className="pt-2">
            <StaffManagementCard />
          </div>
        )}

        {/* TAB 5: SECURITY, HARDWARE TPM & CLOUD DEK ESCROW */}
        {activeTab === 'SECURITY' && (
          <SecuritySettingsCard />
        )}
      </div>
    </div>
  );
};
