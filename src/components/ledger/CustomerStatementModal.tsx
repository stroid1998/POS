import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, MessageCircle, ArrowUpRight, ArrowDownLeft, X } from 'lucide-react';
import { Customer, KhataLedgerEntry } from '../../types/database';
import { formatINR, formatISTDate } from '../../lib/utils';
import { Button } from '../ui/Button';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { buildSafeWhatsAppUrl } from '../../lib/safeLinks';

interface CustomerStatementModalProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
  onLogPayment: () => void;
}

export const CustomerStatementModal: React.FC<CustomerStatementModalProps> = ({
  customer,
  isOpen,
  onClose,
  onLogPayment,
}) => {
  const [entries, setEntries] = useState<KhataLedgerEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isOpen || !customer) return;

    const fetchLedger = async () => {
      setLoading(true);
      try {
        if (isSupabaseConfigured && navigator.onLine) {
          const { data, error } = await supabase
            .from('khata_ledger')
            .select('*')
            .eq('customer_id', customer.id)
            .order('created_at', { ascending: false });

          if (!error && data) {
            setEntries(data as KhataLedgerEntry[]);
          }
        }
      } catch (err) {
        console.warn('Error fetching ledger statements:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLedger();
  }, [isOpen, customer]);

  if (!isOpen || !customer) return null;

  const handleShareWhatsApp = () => {
    const targetPhone = customer.phone.replace(/\D/g, '');
    const cleanPhone = targetPhone.length === 10 ? `91${targetPhone}` : targetPhone;

    let msg = `*KANWAR ENTERPRISES - STATEMENT*\n`;
    msg += `_Shali Bazar, Theog, Shimla (H.P.)_\n`;
    msg += `-------------------------------------------\n`;
    msg += `Customer: *${customer.name}*\n`;
    msg += `Village: *${customer.village}* ${customer.orchard_name ? `(${customer.orchard_name})` : ''}\n`;
    msg += `Date: ${formatISTDate(new Date())}\n`;
    msg += `-------------------------------------------\n`;
    msg += `*Current Outstanding Balance: ${formatINR(customer.current_balance)}*\n`;
    msg += `Seasonal Credit Limit: ${formatINR(customer.credit_limit)}\n`;
    msg += `-------------------------------------------\n`;
    msg += `_For detailed bill receipts or settlements, visit our shop or contact +91 98160 00000._\n`;

    const url = buildSafeWhatsAppUrl(cleanPhone, msg);
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                {customer.name} • Season Statement
              </h3>
              <p className="text-xs text-slate-500">
                {customer.village} • Phone: {customer.phone}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Balance KPI Banner */}
        <div className="p-4 bg-emerald-950 text-white grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-emerald-300 font-medium">Outstanding Udhar:</span>
            <div className="text-xl font-mono font-black text-amber-300">
              {formatINR(customer.current_balance)}
            </div>
          </div>

          <div>
            <span className="text-emerald-300 font-medium">Credit Limit:</span>
            <div className="text-base font-mono font-bold text-white">
              {formatINR(customer.credit_limit)}
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 flex items-center justify-end">
            <Button
              variant="primary"
              size="sm"
              onClick={onLogPayment}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
            >
              Log Payment
            </Button>
          </div>
        </div>

        {/* Statement History List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Chronological Spray Season Ledger
          </h4>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading ledger history...</div>
          ) : entries.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
              <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-slate-700">No Online Ledger Entries Yet</p>
              <p className="text-[11px] text-slate-400">
                Opening Balance: {formatINR(customer.current_balance)}. New sales and settlements will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {entries.map((entry) => {
                const isDebit = entry.entry_type === 'DEBIT_PURCHASE';
                return (
                  <div key={entry.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isDebit ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isDebit ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">
                          {isDebit ? 'Pesticide / Spray Round Purchase' : 'Lump-Sum Debt Settlement'}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {formatISTDate(entry.created_at)} • {entry.notes || 'No description'}
                        </p>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <p className={`font-bold ${isDebit ? 'text-amber-700' : 'text-emerald-700'}`}>
                        {isDebit ? `+${formatINR(entry.amount)}` : `-${formatINR(entry.amount)}`}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Bal: {formatINR(entry.balance_after)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleShareWhatsApp}
            className="text-emerald-700 border-emerald-300 hover:bg-emerald-50 gap-1.5 text-xs font-bold"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send Statement on WhatsApp</span>
          </Button>

          <Button variant="secondary" size="sm" onClick={onClose} className="text-xs font-bold">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
