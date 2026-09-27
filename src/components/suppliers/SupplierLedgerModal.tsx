import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Building2,
  Phone,
  FileText,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Layers,
  Printer,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Supplier, PurchaseBill } from '../../types/database';
import { db } from '../../lib/db';
import { formatINR } from '../../lib/utils';

interface SupplierLedgerModalProps {
  supplier: Supplier | null;
  isOpen: boolean;
  onClose: () => void;
  onRecordPayment: (supplier: Supplier) => void;
}

interface LedgerTransaction {
  id: string;
  date: string;
  type: 'PURCHASE_BILL' | 'PAYMENT_OUT';
  reference: string;
  description: string;
  amount: number; // positive: purchase (+owed), negative/payment: (-owed)
  paymentMode?: string;
  billData?: PurchaseBill;
}

export const SupplierLedgerModal: React.FC<SupplierLedgerModalProps> = ({
  supplier,
  isOpen,
  onClose,
  onRecordPayment,
}) => {
  const [transactions, setTransactions] = useState<LedgerTransaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !supplier) return;

    const loadLedger = async () => {
      setLoading(true);
      try {
        const txList: LedgerTransaction[] = [];

        // 1. Fetch Inward Purchase Bills for this supplier
        const allBills = await db.purchase_bills.toArray();
        const suppNameLower = supplier.name.trim().toLowerCase();
        
        const matchedBills = allBills.filter((b) => {
          if (b.supplier_id && b.supplier_id === supplier.id) return true;
          if (b.supplier_name && b.supplier_name.trim().toLowerCase() === suppNameLower) return true;
          // Substring matching for convenience (e.g. "Bayer" in "Bayer CropScience")
          if (b.supplier_name && suppNameLower.includes(b.supplier_name.trim().toLowerCase())) return true;
          if (b.supplier_name && b.supplier_name.trim().toLowerCase().includes(suppNameLower)) return true;
          return false;
        });

        for (const bill of matchedBills) {
          txList.push({
            id: 'bill-' + bill.id,
            date: bill.invoice_date || bill.created_at || new Date().toISOString(),
            type: 'PURCHASE_BILL',
            reference: bill.invoice_no,
            description: `Purchase Inward (${bill.items?.length || 0} line items)`,
            amount: bill.total_amount,
            billData: bill,
          });
        }

        // 2. Fetch Supplier Payments from sync_queue
        const allQueue = await db.sync_queue.toArray();
        const suppPayments = allQueue.filter(
          (q) =>
            q.endpoint === 'supplier_payment' &&
            q.payload &&
            (q.payload.supplier_id === supplier.id ||
              (q.payload.supplier_name &&
                q.payload.supplier_name.trim().toLowerCase() === suppNameLower))
        );

        for (const sp of suppPayments) {
          txList.push({
            id: 'pay-' + (sp.id || sp.client_order_id),
            date: sp.payload.payment_date || sp.payload.created_at || sp.created_at,
            type: 'PAYMENT_OUT',
            reference: sp.payload.reference_no || sp.client_order_id,
            description: `Payment Settlement - ${sp.payload.payment_mode || 'Bank Transfer'}${
              sp.payload.notes ? ` (${sp.payload.notes})` : ''
            }`,
            amount: -Math.abs(Number(sp.payload.amount) || 0),
            paymentMode: sp.payload.payment_mode,
          });
        }

        // Sort chronologically descending
        txList.sort((a, b) => b.date.localeCompare(a.date));
        setTransactions(txList);
      } catch (err) {
        console.error('Failed to load supplier ledger:', err);
      } finally {
        setLoading(false);
      }
    };

    loadLedger();
  }, [isOpen, supplier]);

  if (!isOpen || !supplier) return null;

  const totalInwardPurchases = transactions
    .filter((t) => t.type === 'PURCHASE_BILL')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalPaymentsMade = transactions
    .filter((t) => t.type === 'PAYMENT_OUT')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const handlePrint = () => {
    window.print();
  };

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 via-slate-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                  {supplier.name}
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  Distributor Ledger
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5 flex items-center gap-2">
                <span>Contact: {supplier.contact_person || 'Depot Incharge'}</span>
                <span>•</span>
                <span className="font-mono flex items-center gap-0.5">
                  <Phone className="w-3 h-3 text-slate-400" />
                  {supplier.phone}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
              title="Print Ledger Statement"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Supplier Info Bar & Summary Cards */}
        <div className="p-4 bg-slate-50/70 border-b border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl p-2.5 border border-slate-200 shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Purchases</span>
            <span className="font-mono font-black text-sm text-slate-900">
              {formatINR(totalInwardPurchases)}
            </span>
          </div>

          <div className="bg-white rounded-xl p-2.5 border border-slate-200 shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Settled</span>
            <span className="font-mono font-black text-sm text-emerald-700">
              {formatINR(totalPaymentsMade)}
            </span>
          </div>

          <div className="bg-white rounded-xl p-2.5 border border-slate-200 shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Balance</span>
            <span
              className={`font-mono font-black text-sm ${
                supplier.current_balance > 0 ? 'text-amber-700' : 'text-slate-900'
              }`}
            >
              {formatINR(supplier.current_balance)}
            </span>
          </div>

          <div className="bg-white rounded-xl p-2.5 border border-slate-200 shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">GSTIN / Lic</span>
            <span className="font-mono text-[10px] text-slate-600 truncate block">
              {supplier.gstin || supplier.license_no || 'Registered'}
            </span>
          </div>
        </div>

        {/* Transactions List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          <div className="flex items-center justify-between pb-1">
            <span className="text-xs font-extrabold uppercase text-slate-700 tracking-wider">
              Ledger Statements & Bills ({transactions.length})
            </span>
            <button
              type="button"
              onClick={() => onRecordPayment(supplier)}
              className="text-xs font-bold text-rose-700 hover:text-rose-800 flex items-center gap-1 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg transition-colors"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Record Payment-Out</span>
            </button>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400">Loading ledger transactions...</div>
          ) : transactions.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <FileText className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="font-semibold text-slate-600 text-xs">No transaction records found</p>
              <p className="text-[11px] text-slate-400">
                Inward purchase bills or payments logged for this distributor will appear here.
              </p>
            </div>
          ) : (
            transactions.map((tx) => {
              const isPurchase = tx.type === 'PURCHASE_BILL';
              const isExpanded = expandedTxId === tx.id;

              return (
                <div
                  key={tx.id}
                  className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden transition-all"
                >
                  <div
                    onClick={() => {
                      if (tx.billData) {
                        setExpandedTxId(isExpanded ? null : tx.id);
                      }
                    }}
                    className={`p-3 flex items-center justify-between gap-3 ${
                      tx.billData ? 'cursor-pointer hover:bg-slate-50/70' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          isPurchase
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {isPurchase ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-slate-900 truncate">
                            {tx.description}
                          </span>
                          <span className="text-[10px] font-mono font-semibold bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200">
                            {tx.reference}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {tx.date.split('T')[0]}
                          </span>
                          {tx.billData && (
                            <span className="text-purple-600 font-semibold flex items-center gap-0.5">
                              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                              <span>{isExpanded ? 'Hide items' : 'View items'}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`font-mono font-black text-xs ${
                          isPurchase ? 'text-slate-900' : 'text-emerald-700'
                        }`}
                      >
                        {isPurchase ? `+${formatINR(tx.amount)}` : `-${formatINR(Math.abs(tx.amount))}`}
                      </span>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">
                        {isPurchase ? 'Purchase Inward' : 'Payment Out'}
                      </span>
                    </div>
                  </div>

                  {/* Expanded Purchase Bill Items Drawer */}
                  {isExpanded && tx.billData && (
                    <div className="p-3 bg-slate-50/80 border-t border-slate-100 space-y-2">
                      <div className="flex items-center gap-1 text-[11px] font-bold text-slate-700">
                        <Layers className="w-3.5 h-3.5 text-purple-600" />
                        <span>Inwarded Items in {tx.billData.invoice_no}:</span>
                      </div>
                      <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
                        <table className="w-full text-left text-[11px] min-w-[340px]">
                          <thead className="bg-slate-100/70 text-slate-600 font-bold uppercase text-[9px]">
                            <tr>
                              <th className="py-1.5 px-2">Item</th>
                              <th className="py-1.5 px-1 text-center">Batch</th>
                              <th className="py-1.5 px-1 text-center">Qty</th>
                              <th className="py-1.5 px-2 text-right">Cost</th>
                              <th className="py-1.5 px-2 text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {tx.billData.items?.map((it, idx) => (
                              <tr key={idx}>
                                <td className="py-1.5 px-2 font-medium text-slate-900">{it.product_name}</td>
                                <td className="py-1.5 px-1 text-center font-mono text-[10px] text-slate-500">{it.batch_no || '—'}</td>
                                <td className="py-1.5 px-1 text-center font-mono font-bold text-slate-800">
                                  {it.quantity} {it.unit_measure}
                                </td>
                                <td className="py-1.5 px-2 text-right font-mono text-slate-600">{formatINR(it.purchase_cost)}</td>
                                <td className="py-1.5 px-2 text-right font-mono font-bold text-slate-900">{formatINR(it.total_cost)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
          <span className="text-[11px] text-slate-500 font-medium truncate">
            Kanwar Enterprises • Agro-Distributor Accounts
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors shrink-0"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
