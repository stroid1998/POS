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
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  Eye,
  EyeOff,
  CheckSquare,
  Square,
  FileCheck,
} from 'lucide-react';
import { PurchaseBill, PurchaseBillItem, Supplier, UnitMeasure, Product, Warehouse } from '../types/database';
import { getAllLocalPurchaseBills, getAllLocalSuppliers, db } from '../lib/db';
import { parseDistributorInvoice, ParsedInvoiceResult, fileToBase64 } from '../services/purchaseInvoiceParser';
import { warehouseService } from '../services/warehouseService';
import { commitBillToInventoryAndGodown } from '../services/billInwardSyncService';
import { formatINR } from '../lib/utils';
import { playBeep, triggerHaptic } from '../lib/sound';
import { validateUploadedFile } from '../lib/fileValidation';
import { EmptyState } from '../components/ui/EmptyState';
import { CardSkeleton, TableSkeleton } from '../components/ui/Skeleton';

export const PurchasesPage: React.FC = () => {
  const [bills, setBills] = useState<PurchaseBill[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedBillId, setExpandedBillId] = useState<string | null>(null);

  // Ingestion Modal States (Option B: 2-Step Approval Flow)
  const [isIngestModalOpen, setIsIngestModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<1 | 2>(1);
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [parsedInvoice, setParsedInvoice] = useState<ParsedInvoiceResult | null>(null);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [attachedFileUrl, setAttachedFileUrl] = useState<string | null>(null);
  const [showDocPreview, setShowDocPreview] = useState<boolean>(false);
  const [selectedItemIds, setSelectedItemIds] = useState<Set<string>>(new Set());

  // Manual / Edit Invoice Form State
  const [editSupplierName, setEditSupplierName] = useState('');
  const [editInvoiceNo, setEditInvoiceNo] = useState('');
  const [editInvoiceDate, setEditInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>('');
  const [editItems, setEditItems] = useState<PurchaseBillItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const allBills = await getAllLocalPurchaseBills();
      setBills(allBills);

      const allSupps = await getAllLocalSuppliers();
      setSuppliers(allSupps);

      const allProds = await db.products.toArray();
      setCatalogProducts(allProds);

      const allWarehouses = await warehouseService.getWarehouses();
      setWarehouses(allWarehouses);
      if (allWarehouses.length > 0 && !selectedWarehouseId) {
        setSelectedWarehouseId(allWarehouses[0].id);
      }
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

    // Security check: validate size and binary magic byte signature (PDF or Image)
    const validation = await validateUploadedFile(file, ['IMAGE', 'PDF']);
    if (!validation.valid) {
      alert(validation.error || 'Invalid file format. Please upload a genuine PDF or image.');
      return;
    }

    setAttachedFile(file);
    const fileUrl = URL.createObjectURL(file);
    setAttachedFileUrl(fileUrl);
    setIsProcessingAI(true);
    try {
      const parsed = await parseDistributorInvoice(file);
      setParsedInvoice(parsed);
      if (parsed.supplier_name && parsed.supplier_name !== 'Supplier / Distributor') {
        setEditSupplierName(parsed.supplier_name);
      }
      if (parsed.invoice_no) setEditInvoiceNo(parsed.invoice_no);
      if (parsed.invoice_date) setEditInvoiceDate(parsed.invoice_date);

      // Auto link to catalog products if found by name
      const allProds = catalogProducts.length > 0 ? catalogProducts : await db.products.toArray();
      const enrichedItems = parsed.items.map((it) => {
        const match = allProds.find(
          (p) => p.name.toLowerCase() === it.product_name.toLowerCase()
        );
        const itemId = it.id || 'item-' + Math.random().toString(36).substring(2, 7);
        return {
          ...it,
          id: itemId,
          product_id: match ? match.id : it.product_id,
          retail_price:
            it.retail_price ||
            (match ? match.retail_price : Math.round((it.purchase_cost || 0) * 1.2)),
        };
      });

      setEditItems(enrichedItems);
      setSelectedItemIds(new Set(enrichedItems.map((it) => it.id)));
      playBeep(2000, 100);
      triggerHaptic(50);
      // Automatically advance to Step 2 for immediate review & approval
      setModalStep(2);
    } catch (err) {
      console.error('Failed to parse invoice:', err);
      alert('Could not auto-extract items from this file. You can still enter details manually.');
      setModalStep(1);
    } finally {
      setIsProcessingAI(false);
    }
  };

  const handleStartManualEntry = () => {
    setParsedInvoice(null);
    setAttachedFile(null);
    setAttachedFileUrl(null);
    setEditSupplierName('');
    setEditInvoiceNo(`INV-${Date.now().toString().slice(-6)}`);
    setEditInvoiceDate(new Date().toISOString().split('T')[0]);
    const defaultItem: PurchaseBillItem = {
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
    };
    setEditItems([defaultItem]);
    setSelectedItemIds(new Set(['item-1']));
    setModalStep(1);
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
    const newId = 'item-' + Math.random().toString(36).substring(2, 7);
    setEditItems([
      ...editItems,
      {
        id: newId,
        product_name: '',
        brand: editSupplierName || '',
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
    setSelectedItemIds((prev) => new Set([...prev, newId]));
  };

  const handleRemoveItemRow = (index: number) => {
    const itemToRemove = editItems[index];
    if (itemToRemove) {
      setSelectedItemIds((prev) => {
        const next = new Set(prev);
        next.delete(itemToRemove.id);
        return next;
      });
    }
    setEditItems(editItems.filter((_, i) => i !== index));
  };

  const handleToggleSelectItem = (id: string) => {
    setSelectedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllItems = () => {
    setSelectedItemIds(new Set(editItems.map((it) => it.id)));
  };

  const handleDeselectAllItems = () => {
    setSelectedItemIds(new Set());
  };

  const handleCommitInward = async () => {
    const approvedItems = editItems.filter((it) => selectedItemIds.has(it.id));

    if (!editSupplierName.trim() || !editInvoiceNo.trim()) {
      alert('Please provide distributor/supplier name and invoice number.');
      return;
    }

    if (approvedItems.length === 0) {
      alert('Please select at least one item [✓] to add to inventory.');
      return;
    }

    const invalidItem = approvedItems.find((it) => !it.product_name.trim());
    if (invalidItem) {
      alert('Please enter a product name for all selected items before approving.');
      return;
    }

    setIsSaving(true);
    try {
      const subtotal = approvedItems.reduce((s, i) => s + (i.total_cost || 0), 0);
      const taxAmount = Math.round(subtotal * 0.18);
      const totalAmount = subtotal + taxAmount;

      const matchedSupp = suppliers.find(
        (s) => s.name.toLowerCase() === editSupplierName.toLowerCase()
      );

      let pdfUrl: string | undefined = undefined;
      if (attachedFile) {
        try {
          pdfUrl = await fileToBase64(attachedFile);
        } catch (_) {}
      }

      const billRecord: PurchaseBill = {
        id: crypto.randomUUID ? crypto.randomUUID() : 'bill-' + Date.now(),
        supplier_id: matchedSupp?.id,
        supplier_name: editSupplierName.trim(),
        invoice_no: editInvoiceNo.trim(),
        invoice_date: editInvoiceDate,
        subtotal,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        pdf_url: pdfUrl,
        items: approvedItems,
        created_at: new Date().toISOString(),
      };

      await commitBillToInventoryAndGodown(billRecord, selectedWarehouseId || undefined);
      playBeep(2200, 200);
      triggerHaptic(100);

      await loadData();
      setIsIngestModalOpen(false);
      setParsedInvoice(null);
      setAttachedFile(null);
      setAttachedFileUrl(null);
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
              Inward Purchases
            </h1>
            <span className="text-[10px] font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-purple-600" />
              <span>Bill Ingestion</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Record purchase invoices & update inventory, batches & wholesale costs automatically.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleStartManualEntry}
            className="flex-1 sm:flex-none justify-center px-3.5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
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
            className="flex-1 sm:flex-none justify-center px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md shadow-purple-700/20 flex items-center gap-1.5 transition-all"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Bill (PDF / Photo)</span>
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
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search inward bills by Invoice Number or Distributor Name (e.g. Bayer, Syngenta)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-20 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
          />
          {searchQuery.trim().length > 0 && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 px-2 py-0.5 rounded-md bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] font-bold transition-colors cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Mobile Inward Bill Cards (md:hidden) */}
      <div className="md:hidden space-y-3 pb-20">
        {loading ? (
          <CardSkeleton count={4} />
        ) : filteredBills.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No Inward Invoices Found"
            description={
              searchQuery
                ? 'No invoices match your search term. Clear the search or upload a new bill.'
                : 'No purchase invoices uploaded yet. Upload a distributor PDF or add manually.'
            }
            actionLabel={searchQuery ? 'Clear Search' : 'Inward Bill Manually'}
            onAction={() => {
              if (searchQuery) {
                setSearchQuery('');
              } else {
                handleStartManualEntry();
              }
            }}
          />
        ) : (
          filteredBills.map((bill) => {
            const isExpanded = expandedBillId === bill.id;
            return (
              <div
                key={bill.id}
                className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="font-mono font-black text-sm text-slate-900 block break-words">
                      {bill.invoice_no}
                    </span>
                    <p className="text-xs font-bold text-slate-700 flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span className="break-words">{bill.supplier_name}</span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono font-black text-sm text-emerald-700 block">
                      {formatINR(bill.total_amount)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {bill.items?.length || 0} items
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1.5 border-t border-slate-100">
                  <span className="flex items-center gap-1 font-mono">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {bill.invoice_date}
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpandedBillId(isExpanded ? null : bill.id)}
                    className="text-purple-700 font-bold flex items-center gap-0.5 text-xs"
                  >
                    <span>{isExpanded ? 'Hide Items' : 'View Items'}</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* Mobile Expanded Items Preview */}
                {isExpanded && bill.items && bill.items.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-1.5">
                    {bill.items.map((it, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 rounded-xl p-2.5 text-xs flex justify-between items-center gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{it.product_name}</p>
                          <p className="text-[10px] text-slate-500 font-mono">
                            Batch: {it.batch_no || '—'} • Qty: {it.quantity} {it.unit_measure}
                          </p>
                        </div>
                        <div className="text-right shrink-0 font-mono">
                          <span className="font-bold text-slate-800">{formatINR(it.total_cost)}</span>
                          <span className="text-[10px] text-slate-400 block">
                            @{formatINR(it.purchase_cost)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Inward Bills Table (hidden md:block) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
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
                  <td colSpan={8} className="p-4">
                    <TableSkeleton rows={5} />
                  </td>
                </tr>
              ) : filteredBills.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 px-4 text-center">
                    <EmptyState
                      icon={FileText}
                      title="No Inward Invoices"
                      description={
                        searchQuery
                          ? 'No invoices match your search term. Clear the search or upload a new bill.'
                          : 'No purchase invoices uploaded yet. Upload a distributor PDF or add manually.'
                      }
                      actionLabel={searchQuery ? 'Clear Search' : 'Inward Bill Manually'}
                      onAction={() => {
                        if (searchQuery) {
                          setSearchQuery('');
                        } else {
                          handleStartManualEntry();
                        }
                      }}
                    />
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

      {/* 2-Step Inward Purchase Verification & Approval Modal */}
      {isIngestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">
            {/* Modal Header with Step Stepper */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-600/30 text-purple-400 border border-purple-500/30 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-base tracking-tight">
                      Inward Purchase Bill
                    </h3>
                    <div className="flex items-center gap-1 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          modalStep === 1
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        1. Document & Info
                      </span>
                      <span className="text-slate-500">→</span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          modalStep === 2
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        2. Verify & Approve Data
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">
                    {modalStep === 1
                      ? 'Attach invoice copy and specify distributor details'
                      : 'Review extracted batches, costs, and check items before updating inventory'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsIngestModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* STEP 1: DOCUMENT UPLOAD & BILL DETAILS */}
              {modalStep === 1 && (
                <div className="space-y-4 animate-in fade-in">
                  {/* File Upload Zone */}
                  {!attachedFile ? (
                    <div className="border-2 border-dashed border-slate-300 hover:border-purple-500 rounded-2xl p-6 text-center bg-slate-50/50 transition-colors">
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
                          <span className="font-bold text-sm text-slate-900 block">
                            Upload Distributor Bill (PDF or Photo)
                          </span>
                          <span className="text-xs text-slate-500">
                            Bayer, Syngenta, Dhanuka, UPL, BASF, or local depot invoices
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                          Optional: System will auto-read products & batches in background
                        </span>
                      </label>
                    </div>
                  ) : (
                    <div className="bg-purple-50/80 border border-purple-200 rounded-2xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0">
                          <FileCheck className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <span className="font-extrabold text-sm text-slate-900 truncate block">
                            {attachedFile.name}
                          </span>
                          <span className="text-xs text-slate-500 font-mono">
                            {(attachedFile.size / 1024).toFixed(1)} KB • Bill Attached
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          id="replace-invoice-file"
                          accept="application/pdf,image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                        <label
                          htmlFor="replace-invoice-file"
                          className="px-3 py-1.5 rounded-xl border border-purple-300 hover:bg-purple-100 text-purple-800 text-xs font-bold cursor-pointer transition-colors"
                        >
                          Replace File
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setAttachedFile(null);
                            setAttachedFileUrl(null);
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                          title="Remove document"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {isProcessingAI && (
                    <div className="p-5 bg-purple-50 rounded-2xl border border-purple-200 text-center space-y-2">
                      <div className="h-7 w-7 animate-spin rounded-full border-3 border-purple-600 border-t-transparent mx-auto" />
                      <p className="font-bold text-xs text-purple-950">
                        Scanning Invoice in Background...
                      </p>
                      <p className="text-[11px] text-purple-800">
                        Extracting line items, batch numbers, and purchase costs for your review.
                      </p>
                    </div>
                  )}

                  {/* Bill Metadata Form */}
                  <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 space-y-3">
                    <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-purple-600" />
                      <span>Distributor & Bill Identification</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 uppercase">
                          Distributor / Supplier *
                        </label>
                        <input
                          type="text"
                          required
                          list="supplier-options"
                          placeholder="e.g. Bayer CropScience Limited"
                          value={editSupplierName}
                          onChange={(e) => setEditSupplierName(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-purple-600"
                        />
                        <datalist id="supplier-options">
                          {suppliers.map((s) => (
                            <option key={s.id} value={s.name} />
                          ))}
                        </datalist>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 uppercase">
                          Invoice / Bill Number *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. BYR-2026-904"
                          value={editInvoiceNo}
                          onChange={(e) => setEditInvoiceNo(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold focus:outline-none focus:border-purple-600"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 uppercase">
                          Invoice Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={editInvoiceDate}
                          onChange={(e) => setEditInvoiceDate(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-purple-600"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 uppercase">
                          Target Godown / Warehouse
                        </label>
                        <select
                          value={selectedWarehouseId}
                          onChange={(e) => setSelectedWarehouseId(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-purple-600"
                        >
                          <option value="">Main Inventory Only</option>
                          {warehouses.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.name} ({w.code})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: VERIFICATION & APPROVAL TABLE */}
              {modalStep === 2 && (
                <div className="space-y-4 animate-in fade-in">
                  {/* Top Summary Bar & Document Viewer Toggle */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-sm text-slate-900">
                        {editSupplierName || 'Distributor'}
                      </span>
                      <span className="font-mono text-xs font-bold bg-white text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                        Bill #{editInvoiceNo}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        Date: {editInvoiceDate}
                      </span>
                      {parsedInvoice?.source === 'AI_GEMINI_VISION' && (
                        <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full border border-purple-200">
                          AI Extracted
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {attachedFileUrl && (
                        <button
                          type="button"
                          onClick={() => setShowDocPreview(!showDocPreview)}
                          className="px-2.5 py-1 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 font-bold text-xs flex items-center gap-1 transition-colors"
                        >
                          {showDocPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{showDocPreview ? 'Hide Bill Preview' : 'View Uploaded Bill'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setModalStep(1)}
                        className="px-2.5 py-1 rounded-xl border border-slate-300 hover:bg-white text-slate-700 font-semibold text-xs transition-colors flex items-center gap-1"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Edit Bill Info</span>
                      </button>
                    </div>
                  </div>

                  {/* Attached Document Preview Drawer */}
                  {showDocPreview && attachedFileUrl && (
                    <div className="border border-purple-200 rounded-2xl p-3 bg-purple-50/50 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-purple-950">
                        <span>Original Distributor Invoice Document</span>
                        <a
                          href={attachedFileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-purple-700 hover:underline text-[11px]"
                        >
                          Open Full Window ↗
                        </a>
                      </div>
                      <div className="max-h-56 overflow-auto rounded-xl border border-slate-200 bg-white p-2">
                        {attachedFile?.type === 'application/pdf' ? (
                          <iframe
                            src={attachedFileUrl}
                            className="w-full h-48 rounded"
                            title="Invoice Preview"
                          />
                        ) : (
                          <img
                            src={attachedFileUrl}
                            alt="Uploaded invoice"
                            className="max-h-52 mx-auto object-contain rounded"
                          />
                        )}
                      </div>
                    </div>
                  )}

                  {/* Health Check Bar */}
                  {(() => {
                    const missingBatches = editItems.filter((i) => !i.batch_no.trim()).length;
                    const zeroCosts = editItems.filter((i) => !i.purchase_cost || i.purchase_cost <= 0).length;
                    const matchedCount = editItems.filter((i) =>
                      catalogProducts.some(
                        (p) => p.name.toLowerCase() === i.product_name.toLowerCase()
                      )
                    ).length;

                    return (
                      <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-700">Health Check:</span>
                          {missingBatches > 0 && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                              <AlertTriangle className="w-3 h-3" />
                              {missingBatches} missing Batch #
                            </span>
                          )}
                          {zeroCosts > 0 && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                              <AlertTriangle className="w-3 h-3" />
                              {zeroCosts} zero wholesale cost
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            {matchedCount} matched in catalog
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleSelectAllItems}
                            className="text-xs font-bold text-purple-700 hover:text-purple-900"
                          >
                            Check All
                          </button>
                          <span className="text-slate-300">•</span>
                          <button
                            type="button"
                            onClick={handleDeselectAllItems}
                            className="text-xs font-bold text-slate-500 hover:text-slate-800"
                          >
                            Uncheck All
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Verification Items Table */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase text-slate-700 tracking-wider">
                        Extracted Line Items ({selectedItemIds.size} of {editItems.length} selected)
                      </span>
                      <button
                        type="button"
                        onClick={handleAddItemRow}
                        className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Item</span>
                      </button>
                    </div>

                    <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
                      {/* Mobile Card List View (< md) */}
                      <div className="md:hidden divide-y divide-slate-100">
                        {editItems.map((item, idx) => {
                          const isChecked = selectedItemIds.has(item.id);
                          const matchedCatalog = catalogProducts.find(
                            (p) => p.name.toLowerCase() === item.product_name.toLowerCase()
                          );

                          return (
                            <div
                              key={item.id}
                              className={`p-3.5 space-y-2.5 transition-colors ${
                                isChecked ? 'bg-purple-50/20' : 'bg-slate-50/60 opacity-70'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleSelectItem(item.id)}
                                  className="flex items-center gap-2 text-xs font-bold text-slate-800"
                                >
                                  {isChecked ? (
                                    <CheckSquare className="w-4 h-4 text-purple-600 shrink-0" />
                                  ) : (
                                    <Square className="w-4 h-4 text-slate-400 shrink-0" />
                                  )}
                                  <span>Item #{idx + 1}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItemRow(idx)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Product Name & Catalog match */}
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                                  Product Name
                                </label>
                                <input
                                  type="text"
                                  value={item.product_name}
                                  onChange={(e) =>
                                    handleUpdateItem(idx, 'product_name', e.target.value)
                                  }
                                  placeholder="Product name"
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-purple-500"
                                />
                                <div className="mt-1">
                                  {matchedCatalog ? (
                                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                      ✓ Catalog Match (Stock: {matchedCatalog.current_stock})
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                      + Will create new item
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Brand & Batch */}
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                                    Brand
                                  </label>
                                  <input
                                    type="text"
                                    value={item.brand || ''}
                                    onChange={(e) => handleUpdateItem(idx, 'brand', e.target.value)}
                                    placeholder="e.g. Syngenta"
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-purple-500"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                                    Batch #
                                  </label>
                                  <input
                                    type="text"
                                    value={item.batch_no}
                                    onChange={(e) =>
                                      handleUpdateItem(idx, 'batch_no', e.target.value)
                                    }
                                    placeholder="Batch #"
                                    className={`w-full border rounded-lg px-2.5 py-1.5 text-xs font-mono focus:outline-none ${
                                      !item.batch_no.trim()
                                        ? 'border-amber-400 bg-amber-50/50'
                                        : 'bg-white border-slate-200'
                                    }`}
                                  />
                                </div>
                              </div>

                              {/* Expiry & Qty / Unit */}
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                                    Expiry Date
                                  </label>
                                  <input
                                    type="date"
                                    value={item.expiry_date}
                                    onChange={(e) =>
                                      handleUpdateItem(idx, 'expiry_date', e.target.value)
                                    }
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-purple-500"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                                    Qty & Unit
                                  </label>
                                  <div className="flex gap-1.5">
                                    <input
                                      type="number"
                                      min="1"
                                      value={item.quantity}
                                      onChange={(e) =>
                                        handleUpdateItem(idx, 'quantity', e.target.value)
                                      }
                                      className="w-16 bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-mono font-bold text-center focus:outline-none focus:border-purple-500"
                                    />
                                    <select
                                      value={item.unit_measure}
                                      onChange={(e) =>
                                        handleUpdateItem(idx, 'unit_measure', e.target.value as UnitMeasure)
                                      }
                                      className="flex-1 bg-white border border-slate-200 rounded-lg px-1.5 py-1.5 text-xs font-bold focus:outline-none"
                                    >
                                      <option value="LTR">LTR</option>
                                      <option value="ML">ML</option>
                                      <option value="KG">KG</option>
                                      <option value="GM">GM</option>
                                      <option value="BAG">BAG</option>
                                      <option value="PACK">PACK</option>
                                      <option value="UNIT">UNIT</option>
                                    </select>
                                  </div>
                                </div>
                              </div>

                              {/* Pricing & Line Total */}
                              <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-100 items-end">
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                                    Wholesale ₹
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={item.purchase_cost}
                                    onChange={(e) =>
                                      handleUpdateItem(idx, 'purchase_cost', e.target.value)
                                    }
                                    className={`w-full border rounded-lg px-2 py-1.5 text-xs font-mono text-right focus:outline-none ${
                                      !item.purchase_cost || item.purchase_cost <= 0
                                        ? 'border-rose-400 bg-rose-50/50'
                                        : 'bg-white border-slate-200'
                                    }`}
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                                    MRP ₹
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={item.retail_price}
                                    onChange={(e) =>
                                      handleUpdateItem(idx, 'retail_price', e.target.value)
                                    }
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-mono text-right font-bold text-emerald-700 focus:outline-none focus:border-purple-500"
                                  />
                                </div>
                                <div className="text-right pb-1">
                                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Total</span>
                                  <span className="text-xs font-black font-mono text-slate-900">
                                    {formatINR(item.total_cost)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Desktop Table View (>= md) */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-100/80 text-slate-600 font-bold uppercase text-[10px] border-b border-slate-200">
                            <tr>
                              <th className="py-2.5 px-3 text-center w-10">Approve</th>
                              <th className="py-2.5 px-3">Product Name & Catalog Match</th>
                              <th className="py-2.5 px-2">Brand</th>
                              <th className="py-2.5 px-2">Batch #</th>
                              <th className="py-2.5 px-2">Expiry</th>
                              <th className="py-2.5 px-2 text-center">Qty</th>
                              <th className="py-2.5 px-2 text-center">Unit</th>
                              <th className="py-2.5 px-2 text-right">Wholesale Cost (₹)</th>
                              <th className="py-2.5 px-2 text-right">Counter MRP (₹)</th>
                              <th className="py-2.5 px-2 text-right">Line Total (₹)</th>
                              <th className="py-2.5 px-2 text-center">Del</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {editItems.map((item, idx) => {
                              const isChecked = selectedItemIds.has(item.id);
                              const matchedCatalog = catalogProducts.find(
                                (p) => p.name.toLowerCase() === item.product_name.toLowerCase()
                              );

                              return (
                                <tr
                                  key={item.id}
                                  className={`transition-colors ${
                                    isChecked ? 'hover:bg-purple-50/30' : 'bg-slate-50/50 opacity-60'
                                  }`}
                                >
                                  <td className="py-2 px-3 text-center">
                                    <button
                                      type="button"
                                      onClick={() => handleToggleSelectItem(item.id)}
                                      className="text-purple-600 hover:text-purple-800"
                                    >
                                      {isChecked ? (
                                        <CheckSquare className="w-4 h-4 text-purple-600" />
                                      ) : (
                                        <Square className="w-4 h-4 text-slate-400" />
                                      )}
                                    </button>
                                  </td>

                                  <td className="py-2 px-3">
                                    <input
                                      type="text"
                                      value={item.product_name}
                                      onChange={(e) =>
                                        handleUpdateItem(idx, 'product_name', e.target.value)
                                      }
                                      placeholder="Product name"
                                      className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-semibold focus:outline-none focus:border-purple-500"
                                    />
                                    <div className="mt-1 flex flex-col gap-1">
                                      {matchedCatalog ? (
                                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                          ✓ Catalog Match (Stock: {matchedCatalog.current_stock})
                                        </span>
                                      ) : (
                                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                                          + Will create new item
                                        </span>
                                      )}
                                      <input
                                        type="text"
                                        placeholder="Optional Serial/IMEIs (comma separated)..."
                                        value={(item.serials_or_imeis || []).join(', ')}
                                        onChange={(e) => {
                                          const entered = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
                                          handleUpdateItem(idx, 'serials_or_imeis', entered);
                                        }}
                                        className="w-full bg-slate-100/70 border border-slate-200 rounded px-1.5 py-0.5 text-[10px] font-mono text-slate-700 focus:outline-none focus:border-orange-500"
                                      />
                                    </div>
                                  </td>

                                  <td className="py-2 px-2">
                                    <input
                                      type="text"
                                      value={item.brand || ''}
                                      onChange={(e) => handleUpdateItem(idx, 'brand', e.target.value)}
                                      placeholder="Brand"
                                      className="w-20 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-purple-500"
                                    />
                                  </td>

                                  <td className="py-2 px-2">
                                    <input
                                      type="text"
                                      value={item.batch_no}
                                      onChange={(e) =>
                                        handleUpdateItem(idx, 'batch_no', e.target.value)
                                      }
                                      placeholder="Batch #"
                                      className={`w-20 border rounded px-2 py-1 text-xs font-mono focus:outline-none ${
                                        !item.batch_no.trim()
                                          ? 'border-amber-400 bg-amber-50/50'
                                          : 'bg-slate-50 border-slate-200'
                                      }`}
                                    />
                                  </td>

                                  <td className="py-2 px-2">
                                    <input
                                      type="date"
                                      value={item.expiry_date}
                                      onChange={(e) =>
                                        handleUpdateItem(idx, 'expiry_date', e.target.value)
                                      }
                                      className="w-28 bg-slate-50 border border-slate-200 rounded px-1.5 py-1 text-[11px] font-mono focus:outline-none focus:border-purple-500"
                                    />
                                  </td>

                                  <td className="py-2 px-2 text-center">
                                    <input
                                      type="number"
                                      min="1"
                                      value={item.quantity}
                                      onChange={(e) =>
                                        handleUpdateItem(idx, 'quantity', e.target.value)
                                      }
                                      className="w-14 bg-slate-50 border border-slate-200 rounded px-1.5 py-1 text-xs font-mono font-bold text-center focus:outline-none focus:border-purple-500"
                                    />
                                  </td>

                                  <td className="py-2 px-2 text-center">
                                    <select
                                      value={item.unit_measure}
                                      onChange={(e) =>
                                        handleUpdateItem(idx, 'unit_measure', e.target.value as UnitMeasure)
                                      }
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

                                  <td className="py-2 px-2 text-right">
                                    <input
                                      type="number"
                                      min="0"
                                      value={item.purchase_cost}
                                      onChange={(e) =>
                                        handleUpdateItem(idx, 'purchase_cost', e.target.value)
                                      }
                                      className={`w-20 border rounded px-1.5 py-1 text-xs font-mono text-right focus:outline-none ${
                                        !item.purchase_cost || item.purchase_cost <= 0
                                          ? 'border-rose-400 bg-rose-50/50'
                                          : 'bg-slate-50 border-slate-200'
                                      }`}
                                    />
                                  </td>

                                  <td className="py-2 px-2 text-right">
                                    <input
                                      type="number"
                                      min="0"
                                      value={item.retail_price}
                                      onChange={(e) =>
                                        handleUpdateItem(idx, 'retail_price', e.target.value)
                                      }
                                      className="w-20 bg-slate-50 border border-slate-200 rounded px-1.5 py-1 text-xs font-mono text-right font-bold text-emerald-700 focus:outline-none focus:border-purple-500"
                                    />
                                  </td>

                                  <td className="py-2 px-2 text-right font-mono font-bold text-slate-900">
                                    {formatINR(item.total_cost)}
                                  </td>

                                  <td className="py-2 px-2 text-center">
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveItemRow(idx)}
                                      className="p-1 text-slate-400 hover:text-rose-600 rounded"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Subtotals */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 text-xs">
                      <span className="text-slate-600 font-semibold">
                        Total for {selectedItemIds.size} approved items (excl. unchecked)
                      </span>
                      <span className="text-base font-black font-mono text-emerald-700">
                        {formatINR(
                          editItems
                            .filter((i) => selectedItemIds.has(i.id))
                            .reduce((s, i) => s + (i.total_cost || 0), 0)
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              {modalStep === 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => setIsIngestModalOpen(false)}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-200 font-semibold text-xs transition-colors text-center"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    disabled={isProcessingAI || !editSupplierName.trim()}
                    onClick={() => setModalStep(2)}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-purple-700/20 flex items-center justify-center gap-1.5 transition-all"
                  >
                    <span>Proceed to Verify Items (Step 2)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setModalStep(1)}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors flex items-center justify-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Step 1</span>
                  </button>

                  <button
                    type="button"
                    disabled={isSaving || selectedItemIds.size === 0}
                    onClick={handleCommitInward}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    {isSaving ? (
                      <span>Updating Inventory & Stock...</span>
                    ) : (
                      <>
                        <PackagePlus className="w-4 h-4" />
                        <span>
                          Approve & Update Inventory ({selectedItemIds.size} Items)
                        </span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
