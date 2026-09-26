import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, User, UserPlus } from 'lucide-react';
import { Customer } from '../../types/database';
import { searchLocalCustomers } from '../../lib/db';
import { formatINR } from '../../lib/utils';
import { QuickCustomerModal } from './QuickCustomerModal';

interface CustomerSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCustomer: (customer: Customer) => void;
}

export const CustomerSelectModal: React.FC<CustomerSelectModalProps> = ({
  isOpen,
  onClose,
  onSelectCustomer,
}) => {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<Customer[]>([]);
  const [isQuickCustomerOpen, setIsQuickCustomerOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      searchLocalCustomers(search).then(setResults);
    }
  }, [search, isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <>
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl z-10 flex flex-col max-h-[85vh] overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-100">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                Select Customer
              </h3>
              <p className="text-[11px] text-slate-500">
                Search customers by name, phone or village
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsQuickCustomerOpen(true)}
              className="px-2.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-[#0e525b] text-xs font-bold flex items-center gap-1 transition-colors active:scale-95"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ New</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search input */}
        <div className="p-3 border-b border-slate-200 bg-white">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Name, Phone, Village..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 min-h-[220px]">
          {results.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <User className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500 font-medium">No customers matching "{search}"</p>
              <button
                type="button"
                onClick={() => setIsQuickCustomerOpen(true)}
                className="px-4 py-2 bg-[#0e525b] hover:bg-[#093c43] text-white rounded-xl text-xs font-bold shadow-md shadow-teal-900/20 active:scale-95 transition-all"
              >
                + Register "{search || 'Customer'}" as New Customer
              </button>
            </div>
          ) : (
            results.map((c) => (
              <div
                key={c.id}
                onClick={() => {
                  onSelectCustomer(c);
                  onClose();
                }}
                className="p-3 rounded-2xl hover:bg-emerald-50/80 cursor-pointer flex items-center justify-between text-xs transition-colors group"
              >
                <div className="min-w-0 pr-2">
                  <p className="font-extrabold text-slate-900 text-xs sm:text-sm group-hover:text-emerald-900 truncate">
                    {c.name}
                  </p>
                  <p className="text-slate-500 text-[11px] truncate">
                    {c.village} • {c.phone} {c.orchard_name ? `• ${c.orchard_name}` : ''}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-amber-700 font-mono font-bold text-xs">
                    {formatINR(c.current_balance)}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Limit: {formatINR(c.credit_limit)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>

      {/* Inline Quick Customer Modal */}
      <QuickCustomerModal
        isOpen={isQuickCustomerOpen}
        onClose={() => setIsQuickCustomerOpen(false)}
        onCustomerCreated={(c) => {
          onSelectCustomer(c);
          setIsQuickCustomerOpen(false);
          onClose();
        }}
      />
    </>,
    document.body
  );
};

