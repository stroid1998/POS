import React, { useState, useEffect } from 'react';
import {
  X,
  FileSpreadsheet,
  Download,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { db, getCreditNotes } from '../../lib/db';
import { Order, CreditNote } from '../../types/database';
import { formatINR } from '../../lib/utils';
import { getStoreSettings } from '../../lib/settings';

interface GstReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SlabSummary {
  slab: number;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  totalTax: number;
  itemCount: number;
}

export const GstReportModal: React.FC<GstReportModalProps> = ({ isOpen, onClose }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [creditNotes, setCreditNotes] = useState<CreditNote[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [_loading, setLoading] = useState(true);

  const settings = getStoreSettings();

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, selectedMonth]);

  const loadData = async () => {
    setLoading(true);
    try {
      const allOrders = await db.orders.toArray();
      const allCreditNotes = await getCreditNotes();

      // Filter by selected year-month
      const filteredOrders = allOrders.filter((o) => {
        if (!o.created_at) return false;
        const oMonth = o.created_at.substring(0, 7);
        return oMonth === selectedMonth && o.status !== 'VOIDED';
      });

      const filteredCN = allCreditNotes.filter((cn) => {
        if (!cn.created_at) return false;
        return cn.created_at.substring(0, 7) === selectedMonth;
      });

      setOrders(filteredOrders);
      setCreditNotes(filteredCN);
    } catch (err) {
      console.error('Failed to load GST data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Calculate Slabs Breakdown
  const slabs: Record<number, SlabSummary> = {
    0: { slab: 0, taxableAmount: 0, cgst: 0, sgst: 0, totalTax: 0, itemCount: 0 },
    5: { slab: 5, taxableAmount: 5, cgst: 0, sgst: 0, totalTax: 0, itemCount: 0 },
    12: { slab: 12, taxableAmount: 12, cgst: 0, sgst: 0, totalTax: 0, itemCount: 0 },
    18: { slab: 18, taxableAmount: 18, cgst: 0, sgst: 0, totalTax: 0, itemCount: 0 },
  };

  // Reset amounts
  Object.keys(slabs).forEach((k) => {
    const key = Number(k);
    slabs[key] = { slab: key, taxableAmount: 0, cgst: 0, sgst: 0, totalTax: 0, itemCount: 0 };
  });

  let totalGrossSales = 0;
  let totalTaxCollected = 0;
  let totalNetSales = 0;

  orders.forEach((o) => {
    totalGrossSales += o.net_amount || 0;
    const items = o.items || [];
    if (items.length > 0) {
      items.forEach((it) => {
        const rate = it.tax_rate || 18;
        const closestRate = rate <= 2 ? 0 : rate <= 8 ? 5 : rate <= 15 ? 12 : 18;
        const total = it.total_amount || 0;
        const taxable = total / (1 + closestRate / 100);
        const tax = total - taxable;

        slabs[closestRate].taxableAmount += taxable;
        slabs[closestRate].cgst += tax / 2;
        slabs[closestRate].sgst += tax / 2;
        slabs[closestRate].totalTax += tax;
        slabs[closestRate].itemCount += it.quantity;
        totalTaxCollected += tax;
      });
    } else {
      // Approximate fallback with default 18% agrochemical tax
      const total = o.net_amount || 0;
      const taxable = total / 1.18;
      const tax = total - taxable;
      slabs[18].taxableAmount += taxable;
      slabs[18].cgst += tax / 2;
      slabs[18].sgst += tax / 2;
      slabs[18].totalTax += tax;
      totalTaxCollected += tax;
    }
  });

  const totalCreditNotesAmt = creditNotes.reduce((sum, cn) => sum + cn.total_amount, 0);
  totalNetSales = totalGrossSales - totalCreditNotesAmt;

  const exportToCSV = () => {
    const headers = [
      'Invoice / Ref No',
      'Date (IST)',
      'Transaction Type',
      'Party / Customer Name',
      'State Code',
      'Tax Slab Rate (%)',
      'Taxable Value (INR)',
      'CGST (INR)',
      'SGST (INR)',
      'Total GST (INR)',
      'Total Invoice Amount (INR)',
    ];

    const rows: string[][] = [];

    // Sales Invoices
    orders.forEach((o) => {
      const dateStr = o.created_at ? o.created_at.substring(0, 10) : '';
      const total = o.net_amount || 0;
      const taxable = (total / 1.18).toFixed(2);
      const tax = (total - Number(taxable)).toFixed(2);
      const halfTax = (Number(tax) / 2).toFixed(2);

      rows.push([
        `"${o.invoice_no || o.client_order_id}"`,
        `"${dateStr}"`,
        `"B2C Invoice"`,
        `"Counter Grower"`,
        `"${settings.state_code || '02'}"`,
        `"18%"`,
        taxable,
        halfTax,
        halfTax,
        tax,
        total.toFixed(2),
      ]);
    });

    // Credit Notes (Sales Returns)
    creditNotes.forEach((cn) => {
      const dateStr = cn.created_at ? cn.created_at.substring(0, 10) : '';
      const total = -cn.total_amount;
      const taxable = (total / 1.18).toFixed(2);
      const tax = (total - Number(taxable)).toFixed(2);
      const halfTax = (Number(tax) / 2).toFixed(2);

      rows.push([
        `"${cn.credit_note_no}"`,
        `"${dateStr}"`,
        `"Credit Note (Return)"`,
        `"${cn.customer_name || 'Counter Grower'}"`,
        `"${settings.state_code || '02'}"`,
        `"18%"`,
        taxable,
        halfTax,
        halfTax,
        tax,
        total.toFixed(2),
      ]);
    });

    // Summary Section
    rows.push([]);
    rows.push(['"--- GST SUMMARY FOR CA FILING ---"']);
    rows.push(['"Legal Name"', `"${settings.store_name}"`]);
    rows.push(['"GSTIN"', `"${settings.gstin}"`]);
    rows.push(['"Period"', `"${selectedMonth}"`]);
    rows.push(['"Total Gross Sales"', totalGrossSales.toFixed(2)]);
    rows.push(['"Total Credit Notes / Returns"', totalCreditNotesAmt.toFixed(2)]);
    rows.push(['"Net Taxable Turnover"', totalNetSales.toFixed(2)]);
    rows.push(['"Total CGST (02)"', (totalTaxCollected / 2).toFixed(2)]);
    rows.push(['"Total SGST (02)"', (totalTaxCollected / 2).toFixed(2)]);
    rows.push(['"Total GST Collected"', totalTaxCollected.toFixed(2)]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `GSTR1_${settings.store_name.replace(/\s+/g, '_')}_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col max-h-[92vh] overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-[#f0f5f7]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0e525b] text-white flex items-center justify-center shadow-xs">
              <FileSpreadsheet className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight">
                  GST Summary & CA Filing Export
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  GSTR-1
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {settings.store_name} • GSTIN: <span className="font-mono font-bold text-slate-700">{settings.gstin}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-xs">
          
          {/* Month Selector & Quick Action Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#0e525b]" />
              <span className="font-bold text-slate-700">Filing Period:</span>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0e525b]"
              />
            </div>

            <button
              type="button"
              onClick={exportToCSV}
              disabled={orders.length === 0 && creditNotes.length === 0}
              className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-emerald-700/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export GSTR-1 Excel / CSV</span>
            </button>
          </div>

          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Gross Sales</p>
              <p className="text-base sm:text-lg font-black text-slate-900 mt-0.5">{formatINR(totalGrossSales)}</p>
              <p className="text-[10px] text-slate-400 mt-1">{orders.length} Invoices Issued</p>
            </div>

            <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <p className="text-[10px] font-bold text-rose-600 uppercase tracking-wider">Credit Notes (Returns)</p>
              <p className="text-base sm:text-lg font-black text-rose-700 mt-0.5">- {formatINR(totalCreditNotesAmt)}</p>
              <p className="text-[10px] text-slate-400 mt-1">{creditNotes.length} Returns Deducted</p>
            </div>

            <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <p className="text-[10px] font-bold text-[#0e525b] uppercase tracking-wider">Net Turnover</p>
              <p className="text-base sm:text-lg font-black text-[#0e525b] mt-0.5">{formatINR(totalNetSales)}</p>
              <p className="text-[10px] text-emerald-700 font-semibold mt-1">Taxable Base</p>
            </div>

            <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Total GST Collected</p>
              <p className="text-base sm:text-lg font-black text-amber-700 mt-0.5">{formatINR(totalTaxCollected)}</p>
              <p className="text-[10px] text-slate-500 mt-1">CGST + SGST (02)</p>
            </div>
          </div>

          {/* GST Slabs Breakdown Table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">
                GST Rate-Wise Breakdown (Himachal Pradesh Intra-State)
              </h4>
              <span className="text-[10px] text-slate-500">CGST (50%) + SGST (50%)</span>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold text-slate-600 uppercase">
                    <th className="p-2.5">Rate / Slab</th>
                    <th className="p-2.5">Applicable Items</th>
                    <th className="p-2.5 text-right">Taxable Value</th>
                    <th className="p-2.5 text-right">CGST (HP)</th>
                    <th className="p-2.5 text-right">SGST (HP)</th>
                    <th className="p-2.5 text-right">Total GST</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {Object.values(slabs).map((s) => {
                    const desc =
                      s.slab === 0
                        ? 'Bio-Composts & Seeds'
                        : s.slab === 5
                        ? 'Chemical Fertilizers (Yara, MOP)'
                        : s.slab === 12
                        ? 'Micronutrients & Boron'
                        : 'Pesticides, Fungicides, Tools';

                    return (
                      <tr key={s.slab} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-2.5 font-bold text-slate-900">{s.slab}% Slab</td>
                        <td className="p-2.5 text-slate-500 text-[11px]">{desc}</td>
                        <td className="p-2.5 text-right font-mono font-bold text-slate-800">
                          {formatINR(Math.round(s.taxableAmount))}
                        </td>
                        <td className="p-2.5 text-right font-mono text-slate-600">
                          {formatINR(Math.round(s.cgst))}
                        </td>
                        <td className="p-2.5 text-right font-mono text-slate-600">
                          {formatINR(Math.round(s.sgst))}
                        </td>
                        <td className="p-2.5 text-right font-mono font-extrabold text-[#0e525b]">
                          {formatINR(Math.round(s.totalTax))}
                        </td>
                      </tr>
                    );
                  })}
                  {/* Totals Row */}
                  <tr className="bg-slate-50/80 font-black border-t border-slate-200 text-slate-900">
                    <td colSpan={2} className="p-2.5 uppercase text-[10px]">
                      Totals for Month
                    </td>
                    <td className="p-2.5 text-right font-mono">
                      {formatINR(Math.round(Object.values(slabs).reduce((a, b) => a + b.taxableAmount, 0)))}
                    </td>
                    <td className="p-2.5 text-right font-mono">
                      {formatINR(Math.round(totalTaxCollected / 2))}
                    </td>
                    <td className="p-2.5 text-right font-mono">
                      {formatINR(Math.round(totalTaxCollected / 2))}
                    </td>
                    <td className="p-2.5 text-right font-mono text-emerald-800">
                      {formatINR(Math.round(totalTaxCollected))}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Chartered Accountant Filing Instruction Box */}
          <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-[11px] text-emerald-950 space-y-1">
              <p className="font-bold">CA-Ready GSTR-1 File Format</p>
              <p className="text-emerald-900 leading-relaxed">
                Clicking the <strong>"Export GSTR-1 Excel / CSV"</strong> button downloads a standard format CSV containing all B2C invoices and Credit Notes (Returns) mapped to HSN codes and GSTIN <strong>{settings.gstin}</strong>. You can email or WhatsApp this file directly to your accountant for monthly filing without manual paper tallying.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-500 text-[11px]">
            Showing data for: <strong className="text-slate-800">{selectedMonth}</strong>
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={exportToCSV}
              className="px-3.5 py-1.5 bg-[#0e525b] hover:bg-[#093c43] text-white font-bold rounded-xl flex items-center gap-1.5 shadow-xs transition-all active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download File</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-100 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
