import React, { useState, useEffect } from 'react';
import {
  FileText,
  Upload,
  Plus,
  Search,
  CheckCircle2,
  Calendar,
  Building2,
  Sparkles,
  X,
  Trash2,
  PackagePlus,
  Layers,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { PurchaseBill, PurchaseBillItem, Supplier, UnitMeasure } from '../types/database';
import { getAllLocalPurchaseBills, saveLocalPurchaseBill, getAllLocalSuppliers } from '../lib/db';
import { parseDistributorInvoice, ParsedInvoiceResult } from '../services/purchaseInvoiceParser';
import { formatINR } from '../lib/utils';
import { playBeep, triggerHaptic } from '../lib/sound';

export const PurchasesPage: React.FC = () => {
  const [bills, setBills] = useState<PurchaseBill[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedBillId, setExpandedBillId] = useState<string | null>(null);

  // Ingestion Modal States
  const [isIngestModalOpen, setIsIngestModalOpen] = useState(false);
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [parsedInvoice, setParsedInvoice] = useState<ParsedInvoiceResult | null>(null);

  // Manual / Edit Invoice Form State
  const [editSupplierName, setEditSupplierName] = useState('');
  const [editInvoiceNo, setEditInvoiceNo] = useState('');
  const [editInvoiceDate, setEditInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [editItems, setEditItems] = useState<PurchaseBillItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const allBills = await getAllLocalPurchaseBills();
      setBills(allBills);

      const allSupps = await getAllLocalSuppliers();
      setSuppliers(allSupps);
    } catch (err) {
      console.error('Failed to load purchase bills:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingAI(true);
    try {
      const parsed = await parseDistributorInvoice(file);
      setParsedInvoice(parsed);
      setEditSupplierName(parsed.supplier_name);
      setEditInvoiceNo(parsed.invoice_no);
      setEditInvoiceDate(parsed.invoice_date);
      setEditItems(parsed.items);
      playBeep(2000, 100);
      triggerHaptic(50);
    } catch (err) {
      console.error('Failed to parse invoice:', err);
      alert('Error extracting invoice data. You can still enter details manually.');
    } finally {
      setIsProcessingAI(false);
    }
  };

  const handleStartManualEntry = () => {
    setParsedInvoice(null);
    setEditSupplierName('');
    setEditInvoiceNo(`INV-${Date.now().toString().slice(-6)}`);
    setEditInvoiceDate(new Date().toISOString().split('T')[0]);
    setEditItems([
      {
        id: 'item-1',
        product_name: '',
        brand: '',
        batch_no: '',
        expiry_date: '2027-12-31',
        quantity: 10,
        unit_measure: 'LTR',
        purchase_cost: 0,
        retail_price: 0,
        gst_rate: 18,
        total_cost: 0,
      },
    ]);
    setIsIngestModalOpen(true);
  };

  const handleUpdateItem = (index: number, field: keyof PurchaseBillItem, val: any) => {
    const updated = [...editItems];
    updated[index] = { ...updated[index], [field]: val };

    if (field === 'quantity' || field === 'purchase_cost') {
      const qty = field === 'quantity' ? Number(val) || 0 : updated[index].quantity;
      const cost = field === 'purchase_cost' ? Number(val) || 0 : updated[index].purchase_cost;
      updated[index].total_cost = qty * cost;
    }
    setEditItems(updated);
  };

  const handleAddItemRow = () => {
    setEditItems([
      ...editItems,
      {
        id: 'item-' + Math.random().toString(36).substring(2, 7),
        product_name: '',
        brand: '',
        batch_no: '',
        expiry_date: '2027-12-31',
        quantity: 10,
        unit_measure: 'LTR',
        purchase_cost: 0,
        retail_price: 0,
        gst_rate: 18,
        total_cost: 0,
      },
    ]);
  };

  const handleRemoveItemRow = (index: number) => {
    setEditItems(editItems.filter((_, i) => i !== index));
  };

  const handleCommitInward = async () => {
    if (!editSupplierName.trim() || !editInvoiceNo.trim() || editItems.length === 0) {
      alert('Please provide supplier name, invoice number, and at least one line item.');
      return;
    }

    setIsSaving(true);
    try {
      const subtotal = editItems.reduce((s, i) => s + (i.total_cost || 0), 0);
      const taxAmount = Math.round(subtotal * 0.18);
      const totalAmount = subtotal + taxAmount;

      // Match or link supplier
      const matchedSupp = suppliers.find(
        (s) => s.name.toLowerCase() === editSupplierName.toLowerCase()
      );

      const billRecord: PurchaseBill = {
        id: crypto.randomUUID ? crypto.randomUUID() : 'bill-' + Date.now(),
        supplier_id: matchedSupp?.id,
        supplier_name: editSupplierName.trim(),
        invoice_no: editInvoiceNo.trim(),
        invoice_date: editInvoiceDate,
        subtotal,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        items: editItems,
        created_at: new Date().toISOString(),
      };

      await saveLocalPurchaseBill(billRecord);
      playBeep(2200, 200);
      triggerHaptic(100);

      await loadData();
      setIsIngestModalOpen(false);
      setParsedInvoice(null);
    } catch (err) {
      console.error('Failed to commit purchase inward:', err);
      alert('Failed to save purchase bill to local inventory.');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredBills = bills.filter(
    (b) =>
      b.invoice_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.supplier_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalInwardValue = bills.reduce((sum, b) => sum + (b.total_amount || 0), 0);
  const totalItemsInwarded = bills.reduce(
    (sum, b) => sum + (b.items?.reduce((s, i) => s + i.quantity, 0) || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FileText className="w-6 h-6 text-emerald-700" />
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Distributor Purchase Inward
            </h1>
            <span className="text-[10px] font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-purple-600" />
              <span>AI PDF Vision OCR</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Ingest invoices from Bayer, Syngenta, Dhanuka & update inventory, batches & costs automatically.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleStartManualEntry}
            className="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Manual Inward</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setParsedInvoice(null);
              setIsIngestModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md shadow-purple-700/20 flex items-center gap-1.5 transition-all"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Distributor Bill (PDF / Photo)</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Total Inward Stock Value</span>
          <div className="text-xl font-black text-emerald-700 font-mono">
            {formatINR(totalInwardValue)}
          </div>
          <p className="text-[11px] text-slate-400">Total purchase invoices recorded</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Total Units Inwarded</span>
          <div className="text-xl font-black text-slate-900 font-mono">
            {totalItemsInwarded} Units
          </div>
          <p className="text-[11px] text-slate-400">Packs, bags, bottles added to inventory</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Purchase Invoices</span>
          <div className="text-xl font-black text-slate-800 font-mono">
            {bills.length} Inward Bills
          </div>
          <p className="text-[11px] text-slate-400">Synchronized with local Dexie database</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search inward bills by Invoice Number or Distributor Name (e.g. Bayer, Syngenta)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
          />
        </div>
      </div>

      {/* Inward Bills Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Distributor / Supplier</th>
                <th className="py-3 px-4">Invoice Date</th>
                <th className="py-3 px-4 text-center">Items Count</th>
                <th className="py-3 px-4 text-right">Taxable Subtotal</th>
                <th className="py-3 px-4 text-right">Total Amount</th>
                <th className="py-3 px-4 text-center">Stock Inward</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Loading purchase records...
                  </td>
                </tr>
              ) : filteredBills.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 space-y-1">
                    <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="font-semibold text-slate-600">No inward purchase invoices found</p>
                    <p className="text-[11px]">Click "Upload Distributor Bill" to test AI extraction.</p>
                  </td>
                </tr>
              ) : (
                filteredBills.map((bill) => {
                  const isExpanded = expandedBillId === bill.id;
                  return (
                    <React.Fragment key={bill.id}>
                      <tr className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900 text-sm">
                          {bill.invoice_no}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5 font-bold text-slate-800">
                            <Building2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>{bill.supplier_name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>{bill.invoice_date}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-semibold">
                          {bill.items?.length || 0} Products
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-medium text-slate-600">
                          {formatINR(bill.subtotal)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-black text-sm text-emerald-700">
                          {formatINR(bill.total_amount)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Inwarded</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setExpandedBillId(isExpanded ? null : bill.id)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] inline-flex items-center gap-1 transition-colors"
                          >
                            <span>{isExpanded ? 'Hide Items' : 'View Items'}</span>
                            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Bill Line Items Preview */}
                      {isExpanded && bill.items && bill.items.length > 0 && (
                        <tr>
                          <td colSpan={8} className="p-0 bg-slate-50 border-y border-slate-200">
                            <div className="p-4 space-y-2">
                              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                                <Layers className="w-4 h-4 text-emerald-700" />
                                <span>Inwarded Line Items & Batch Numbers</span>
                              </h4>
                              <table className="w-full text-left text-xs bg-white rounded-xl border border-slate-200 overflow-hidden">
                                <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                                  <tr>
                                    <th className="py-2 px-3">Product Name</th>
                                    <th className="py-2 px-3">Brand</th>
                                    <th className="py-2 px-3 text-center">Batch #</th>
                                    <th className="py-2 px-3 text-center">Expiry</th>
                                    <th className="py-2 px-3 text-center">Qty</th>
                                    <th className="py-2 px-3 text-right">Wholesale Cost</th>
                                    <th className="py-2 px-3 text-right">Counter Retail MRP</th>
                                    <th className="py-2 px-3 text-right">Line Total</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {bill.items.map((it, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50">
                                      <td className="py-2 px-3 font-bold text-slate-900">{it.product_name}</td>
                                      <td className="py-2 px-3 text-slate-600">{it.brand || '—'}</td>
                                      <td className="py-2 px-3 text-center font-mono text-[11px] text-slate-600">{it.batch_no}</td>
                                      <td className="py-2 px-3 text-center font-mono text-[11px] text-slate-600">{it.expiry_date}</td>
                                      <td className="py-2 px-3 text-center font-mono font-bold text-slate-900">
                                        {it.quantity} {it.unit_measure}
                                      </td>
                                      <td className="py-2 px-3 text-right font-mono">{formatINR(it.purchase_cost)}</td>
                                      <td className="py-2 px-3 text-right font-mono text-emerald-700 font-bold">
                                        {formatINR(it.retail_price)}
                                      </td>
                                      <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                        {formatINR(it.total_cost)}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Ingest & Manual Entry Modal */}
      {isIngestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-purple-600/30 text-purple-400 border border-purple-500/30">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base tracking-tight">
                    {parsedInvoice ? 'Review & Verify AI Extracted Bill' : 'Inward Distributor Purchase Invoice'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Verify batches, costs, and stock quantities before adding to local inventory.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsIngestModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* File Upload Zone */}
              <div className="border-2 border-dashed border-slate-300 hover:border-purple-500 rounded-2xl p-5 text-center bg-slate-50/50 transition-colors">
                <input
                  type="file"
                  id="invoice-file"
                  accept="application/pdf,image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <label
                  htmlFor="invoice-file"
                  className="cursor-pointer flex flex-col items-center justify-center space-y-2"
                >
                  <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-200 text-purple-600">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="font-bold text-sm text-slate-900">
                      Upload Distributor Invoice (PDF or Photo)
                    </span>
                    <p className="text-xs text-slate-500">
                      Bayer, Syngenta, Dhanuka, UPL, PI Industries invoices supported
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                    Auto-Extracts Products, Batches, Expiries & Purchase Costs via Gemini
                  </span>
                </label>
              </div>

              {isProcessingAI && (
                <div className="p-6 bg-purple-50 rounded-2xl border border-purple-200 text-center space-y-2">
                  <div className="h-8 w-8 animate-spin rounded-full border-3 border-purple-600 border-t-transparent mx-auto" />
                  <p className="font-bold text-sm text-purple-950">AI Multimodal OCR in Progress...</p>
                  <p className="text-xs text-purple-800">
                    Reading invoice line items, batch numbers, expiry dates, and tax breakdown.
                  </p>
                </div>
              )}

              {/* Invoice Form / Extracted Table */}
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase">Distributor / Supplier *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Bayer CropScience"
                      value={editSupplierName}
                      onChange={(e) => setEditSupplierName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-purple-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase">Invoice Number *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. BYR-2026-904"
                      value={editInvoiceNo}
                      onChange={(e) => setEditInvoiceNo(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold focus:outline-none focus:border-purple-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase">Invoice Date *</label>
                    <input
                      type="date"
                      required
                      value={editInvoiceDate}
                      onChange={(e) => setEditInvoiceDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-purple-600"
                    />
                  </div>
                </div>

                {/* Line Items Table */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-slate-700 tracking-wider">
                      Invoice Line Items ({editItems.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleAddItemRow}
                      className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Item</span>
                    </button>
                  </div>

                  <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                        <tr>
                          <th className="py-2 px-3">Product Name</th>
                          <th className="py-2 px-2">Brand</th>
                          <th className="py-2 px-2">Batch #</th>
                          <th className="py-2 px-2">Expiry</th>
                          <th className="py-2 px-2 text-center">Qty</th>
                          <th className="py-2 px-2 text-center">Unit</th>
                          <th className="py-2 px-2 text-right">Cost (₹)</th>
                          <th className="py-2 px-2 text-right">MRP (₹)</th>
                          <th className="py-2 px-2 text-right">Total (₹)</th>
                          <th className="py-2 px-2 text-center">Del</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {editItems.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="py-1.5 px-3">
                              <input
                                type="text"
                                value={item.product_name}
                                onChange={(e) => handleUpdateItem(idx, 'product_name', e.target.value)}
                                placeholder="Product name"
                                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-semibold focus:outline-none focus:border-purple-500"
                              />
                            </td>
                            <td className="py-1.5 px-2">
                              <input
                                type="text"
                                value={item.brand || ''}
                                onChange={(e) => handleUpdateItem(idx, 'brand', e.target.value)}
                                placeholder="Brand"
                                className="w-20 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-purple-500"
                              />
                            </td>
                            <td className="py-1.5 px-2">
                              <input
                                type="text"
                                value={item.batch_no}
                                onChange={(e) => handleUpdateItem(idx, 'batch_no', e.target.value)}
                                placeholder="Batch"
                                className="w-20 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-mono focus:outline-none focus:border-purple-500"
                              />
                            </td>
                            <td className="py-1.5 px-2">
                              <input
                                type="date"
                                value={item.expiry_date}
                                onChange={(e) => handleUpdateItem(idx, 'expiry_date', e.target.value)}
                                className="w-28 bg-slate-50 border border-slate-200 rounded px-1.5 py-1 text-[11px] font-mono focus:outline-none focus:border-purple-500"
                              />
                            </td>
                            <td className="py-1.5 px-2 text-center">
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => handleUpdateItem(idx, 'quantity', e.target.value)}
                                className="w-14 bg-slate-50 border border-slate-200 rounded px-1.5 py-1 text-xs font-mono font-bold text-center focus:outline-none focus:border-purple-500"
                              />
                            </td>
                            <td className="py-1.5 px-2 text-center">
                              <select
                                value={item.unit_measure}
                                onChange={(e) => handleUpdateItem(idx, 'unit_measure', e.target.value as UnitMeasure)}
                                className="bg-slate-50 border border-slate-200 rounded px-1 py-1 text-[11px] font-bold focus:outline-none"
                              >
                                <option value="LTR">LTR</option>
                                <option value="ML">ML</option>
                                <option value="KG">KG</option>
                                <option value="GM">GM</option>
                                <option value="BAG">BAG</option>
                                <option value="PACK">PACK</option>
                                <option value="UNIT">UNIT</option>
                              </select>
                            </td>
                            <td className="py-1.5 px-2 text-right">
                              <input
                                type="number"
                                min="0"
                                value={item.purchase_cost}
                                onChange={(e) => handleUpdateItem(idx, 'purchase_cost', e.target.value)}
                                className="w-20 bg-slate-50 border border-slate-200 rounded px-1.5 py-1 text-xs font-mono text-right focus:outline-none focus:border-purple-500"
                              />
                            </td>
                            <td className="py-1.5 px-2 text-right">
                              <input
                                type="number"
                                min="0"
                                value={item.retail_price}
                                onChange={(e) => handleUpdateItem(idx, 'retail_price', e.target.value)}
                                className="w-20 bg-slate-50 border border-slate-200 rounded px-1.5 py-1 text-xs font-mono text-right font-bold text-emerald-700 focus:outline-none focus:border-purple-500"
                              />
                            </td>
                            <td className="py-1.5 px-2 text-right font-mono font-bold text-slate-900">
                              {formatINR(item.total_cost)}
                            </td>
                            <td className="py-1.5 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveItemRow(idx)}
                                className="p-1 text-slate-400 hover:text-rose-600 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Subtotals */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-semibold">
                    Calculated Inward Total ({editItems.length} line items)
                  </span>
                  <span className="text-base font-black font-mono text-slate-900">
                    {formatINR(editItems.reduce((s, i) => s + (i.total_cost || 0), 0))}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsIngestModalOpen(false)}
                className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200 font-semibold text-xs transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isSaving || isProcessingAI || editItems.length === 0}
                onClick={handleCommitInward}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center gap-2 transition-all"
              >
                {isSaving ? (
                  <span>Updating Inventory...</span>
                ) : (
                  <>
                    <PackagePlus className="w-4 h-4" />
                    <span>Inward to Inventory & Stock</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
