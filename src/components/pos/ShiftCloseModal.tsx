import React, { useState, useEffect } from 'react';
import {
  X,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  Printer,
  History,
  TrendingUp,
  Banknote,
  QrCode,
  BookOpen,
} from 'lucide-react';
import { getTodayOrders, saveShiftReport, getRecentShiftReports, getTodayExpenses } from '../../lib/db';
import { Order, ShiftReport } from '../../types/database';
import { formatINR, formatISTDate } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface ShiftCloseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShiftCloseModal: React.FC<ShiftCloseModalProps> = ({ isOpen, onClose }) => {
  const { profile, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'RECONCILE' | 'HISTORY'>('RECONCILE');
  const [orders, setOrders] = useState<Order[]>([]);
  const [recentReports, setRecentReports] = useState<ShiftReport[]>([]);
  const [loading, setLoading] = useState(true);

  // Reconciliation inputs
  const [openingFloat, setOpeningFloat] = useState<string>('2000');
  const [pettyExpenses, setPettyExpenses] = useState<string>('0');
  const [actualCash, setActualCash] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [savedReport, setSavedReport] = useState<ShiftReport | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadShiftData();
    }
  }, [isOpen]);

  const loadShiftData = async () => {
    setLoading(true);
    try {
      const todayOrders = await getTodayOrders();
      setOrders(todayOrders);

      const pastReports = await getRecentShiftReports(10);
      setRecentReports(pastReports);

      // Auto-load today's petty expenses from Dexie
      const expenses = await getTodayExpenses();
      const expTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
      setPettyExpenses(String(expTotal));
    } catch (err) {
      console.error('Failed to load shift data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Compute breakdown for valid (non-voided) bills
  const completedOrders = orders.filter((o) => o.status !== 'VOIDED');
  const totalSales = completedOrders.reduce((sum, o) => sum + o.net_amount, 0);

  const cashSales = completedOrders
    .filter((o) => o.payment_mode === 'CASH')
    .reduce((sum, o) => sum + o.net_amount, 0);

  const upiSales = completedOrders
    .filter((o) => o.payment_mode === 'UPI')
    .reduce((sum, o) => sum + o.net_amount, 0);

  const khataSales = completedOrders
    .filter((o) => o.payment_mode === 'KHATA')
    .reduce((sum, o) => sum + o.net_amount, 0);

  const floatNum = parseFloat(openingFloat) || 0;
  const pettyNum = parseFloat(pettyExpenses) || 0;
  const expectedCash = floatNum + cashSales - pettyNum;

  const actualNum = actualCash !== '' ? parseFloat(actualCash) || 0 : expectedCash;
  const variance = actualNum - expectedCash;

  const handlePrintSlip = () => {
    window.print();
  };

  const handleSaveShift = async () => {
    setIsSaving(true);
    try {
      const report: ShiftReport = {
        id: crypto.randomUUID ? crypto.randomUUID() : 'shift-' + Date.now(),
        shift_date: new Date().toISOString().split('T')[0],
        cashier_id: user?.id || profile?.id || 'cashier-01',
        cashier_name: profile?.full_name || 'Counter Cashier',
        opening_float: floatNum,
        expected_cash: expectedCash,
        actual_cash: actualNum,
        cash_variance: variance,
        total_upi: upiSales,
        total_khata: khataSales,
        total_sales: totalSales,
        petty_expenses: pettyNum,
        notes: notes.trim() || null,
        closed_at: new Date().toISOString(),
      };

      await saveShiftReport(report);
      setSavedReport(report);
      playBeep(2200, 180);
      triggerHaptic(100);

      // Reload history
      const pastReports = await getRecentShiftReports(10);
      setRecentReports(pastReports);
    } catch (err) {
      console.error('Error saving shift report:', err);
      alert('Failed to save shift report');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-600/30 text-emerald-400 border border-emerald-500/30">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">Day-End Cash Drawer & Shift Close</h3>
              <p className="text-xs text-slate-400 font-mono">
                Physical Cash Reconciliation & Cashier Handover
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 pt-2 gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('RECONCILE')}
            className={`py-2 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'RECONCILE'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Today's Shift Reconciliation</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('HISTORY')}
            className={`py-2 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'HISTORY'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Recent Shift Reports ({recentReports.length})</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === 'RECONCILE' ? (
            loading ? (
              <div className="py-16 text-center text-xs text-slate-400 space-y-2">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent mx-auto" />
                <p>Calculating shift registers...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* 1. Today's Turnover Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold mb-1">
                      <span>Total Sales</span>
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <div className="text-base font-black font-mono text-slate-900">{formatINR(totalSales)}</div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">{completedOrders.length} bills today</div>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
                    <div className="flex items-center justify-between text-emerald-800 text-[11px] font-semibold mb-1">
                      <span>Cash In Register</span>
                      <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <div className="text-base font-black font-mono text-emerald-700">{formatINR(cashSales)}</div>
                    <div className="text-[10px] text-emerald-600 font-mono mt-0.5">Counter cash bills</div>
                  </div>

                  <div className="p-3 rounded-xl bg-sky-50/60 border border-sky-200">
                    <div className="flex items-center justify-between text-sky-800 text-[11px] font-semibold mb-1">
                      <span>UPI QR Sales</span>
                      <QrCode className="w-3.5 h-3.5 text-sky-600" />
                    </div>
                    <div className="text-base font-black font-mono text-sky-700">{formatINR(upiSales)}</div>
                    <div className="text-[10px] text-sky-600 font-mono mt-0.5">Direct bank credit</div>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200">
                    <div className="flex items-center justify-between text-amber-800 text-[11px] font-semibold mb-1">
                      <span>Khata (Udhar)</span>
                      <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                    </div>
                    <div className="text-base font-black font-mono text-amber-700">{formatINR(khataSales)}</div>
                    <div className="text-[10px] text-amber-600 font-mono mt-0.5">Seasonal receivables</div>
                  </div>
                </div>

                {/* 2. Physical Drawer Math */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                  <h4 className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                    Physical Drawer Calculation
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Opening Cash Float (₹)</label>
                      <input
                        type="number"
                        min="0"
                        value={openingFloat}
                        onChange={(e) => setOpeningFloat(e.target.value)}
                        placeholder="e.g. 2000"
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-sm focus:outline-none focus:border-emerald-600"
                      />
                      <span className="text-[10px] text-slate-400">Cash in drawer at start of shift</span>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Petty Cash Expenses (₹)</label>
                      <input
                        type="number"
                        min="0"
                        value={pettyExpenses}
                        onChange={(e) => setPettyExpenses(e.target.value)}
                        placeholder="e.g. 150 (Chai, courier...)"
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-sm focus:outline-none focus:border-emerald-600"
                      />
                      <span className="text-[10px] text-slate-400">Paid out from till during the day</span>
                    </div>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-slate-200 flex justify-between items-center font-bold">
                    <span className="text-slate-600">Expected Physical Cash in Drawer:</span>
                    <span className="text-lg font-black font-mono text-slate-900">{formatINR(expectedCash)}</span>
                  </div>
                </div>

                {/* 3. Physical Count Input & Variance */}
                <div className="space-y-2">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-800 uppercase tracking-wider text-xs">
                      Actual Physical Cash Counted *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold text-base">₹</span>
                      <input
                        type="number"
                        min="0"
                        value={actualCash}
                        onChange={(e) => setActualCash(e.target.value)}
                        placeholder={expectedCash.toString()}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-8 pr-4 py-2.5 text-lg font-mono font-black text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Variance Banner */}
                  <div
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-bold transition-all ${
                      variance === 0
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : variance > 0
                        ? 'bg-sky-50 border-sky-200 text-sky-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {variance === 0 ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                      )}
                      <span>
                        {variance === 0
                          ? 'Drawer Perfectly Balanced (No Variance)'
                          : variance > 0
                          ? 'Cash Surplus / Excess in Drawer'
                          : 'Cash Deficit / Shortage in Drawer'}
                      </span>
                    </div>
                    <span className="font-mono text-sm font-black">
                      {variance > 0 ? `+${formatINR(variance)}` : formatINR(variance)}
                    </span>
                  </div>
                </div>

                {/* Handover Notes */}
                <div className="space-y-1 text-xs">
                  <label className="font-bold text-slate-700 uppercase">Cashier Handover Notes</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. ₹500 kept in safe, ₹150 paid to parcel courier, rest handed to Virender."
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            )
          ) : (
            /* HISTORY TAB */
            <div className="space-y-3">
              {recentReports.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-400 space-y-1">
                  <History className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="font-semibold text-slate-600">No shift reports recorded yet</p>
                  <p className="text-[11px]">When you close today's shift, it will be archived here.</p>
                </div>
              ) : (
                recentReports.map((rep) => (
                  <div key={rep.id} className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2 text-xs">
                    <div className="flex justify-between items-start font-bold">
                      <div>
                        <span className="text-slate-900 text-sm font-black font-mono">Date: {rep.shift_date}</span>
                        <p className="text-slate-500 text-[11px] font-normal">Cashier: {rep.cashier_name}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-emerald-700 font-mono font-black">{formatINR(rep.total_sales)}</span>
                        <p className="text-[10px] text-slate-400 font-mono">{formatISTDate(rep.closed_at)}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                      <div>
                        <span className="text-slate-400 block">Expected Cash</span>
                        <span className="font-mono font-bold text-slate-700">{formatINR(rep.expected_cash)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Actual Cash</span>
                        <span className="font-mono font-bold text-slate-700">{formatINR(rep.actual_cash)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Variance</span>
                        <span
                          className={`font-mono font-bold ${
                            rep.cash_variance === 0
                              ? 'text-emerald-700'
                              : rep.cash_variance > 0
                              ? 'text-sky-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {rep.cash_variance > 0 ? `+${formatINR(rep.cash_variance)}` : formatINR(rep.cash_variance)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200 font-semibold text-xs transition-colors"
          >
            Close
          </button>

          {activeTab === 'RECONCILE' && (
            <div className="flex items-center gap-2">
              {savedReport && (
                <button
                  type="button"
                  onClick={handlePrintSlip}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-white text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Printer className="w-4 h-4 text-slate-500" />
                  <span>Print Shift Slip</span>
                </button>
              )}

              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveShift}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center gap-1.5 transition-all"
              >
                {isSaving ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{savedReport ? 'Update Shift Report' : 'Save & Close Shift'}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
