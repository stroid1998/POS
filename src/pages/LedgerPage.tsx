import React, { useEffect, useState } from 'react';
import { BookOpen, UserPlus, Phone, MapPin, Search, Database, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useSync } from '../hooks/useSync';
import { searchLocalCustomers } from '../lib/db';
import { Customer } from '../types/database';
import { formatINR } from '../lib/utils';

export const LedgerPage: React.FC = () => {
  const { isSyncing } = useSync();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const loadCustomers = async () => {
    try {
      const results = await searchLocalCustomers(searchQuery);
      setCustomers(results);
    } catch (err) {
      console.error('Error loading customers from Dexie:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [searchQuery, isSyncing]);

  // Compute aggregate numbers
  const totalOutstandingCredit = customers.reduce((sum, c) => sum + (c.current_balance || 0), 0);
  const totalCreditLimit = customers.reduce((sum, c) => sum + (c.credit_limit || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="w-6 h-6 text-emerald-700" />
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Orchardist Khata Ledger
            </h1>
            <Badge variant="success" className="gap-1 font-mono text-[10px]">
              <Database className="w-3 h-3" />
              <span>Dexie Mirrored</span>
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Seasonal spray credit, orchard limits & Arhtiya post-harvest settlement accounts.
          </p>
        </div>

        <Button variant="primary" size="sm" className="gap-2">
          <UserPlus className="w-4 h-4" />
          <span>New Customer Account</span>
        </Button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Total Credit Exposure</span>
          <div className="flex items-center gap-1 text-xl font-black text-amber-600 font-mono">
            {formatINR(totalOutstandingCredit)}
          </div>
          <p className="text-[11px] text-slate-400">Total Udhar across registered orchardists</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Registered Orchardists</span>
          <div className="text-xl font-black text-slate-900 font-mono">
            {customers.length} Accounts
          </div>
          <p className="text-[11px] text-slate-400">Theog, Fagu, Sandhu, Narkanda, Matiana</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Total Extended Credit Limit</span>
          <div className="flex items-center gap-1 text-xl font-black text-slate-800 font-mono">
            {formatINR(totalCreditLimit)}
          </div>
          <p className="text-[11px] text-slate-400">Maximum seasonal borrowing cap</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <Input
          type="text"
          placeholder="Search orchardist by Name, Phone Number, Village (Sandhu, Fagu...), or Orchard Name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          leftIcon={<Search className="w-4 h-4 text-slate-400" />}
        />
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Orchardist Name</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Village / Orchard</th>
                <th className="py-3 px-4 text-right">Credit Limit</th>
                <th className="py-3 px-4 text-right">Current Balance (Udhar)</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Loading local Khata ledger...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No matching orchardist accounts found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => {
                  const isHighExposure = c.current_balance >= c.credit_limit * 0.8;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 text-sm">
                        {c.name}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{c.phone}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-slate-900 font-medium">
                          <MapPin className="w-3 h-3 text-emerald-600" />
                          <span>{c.village}</span>
                        </div>
                        {c.orchard_name && (
                          <div className="text-[10px] text-slate-400">{c.orchard_name}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-medium text-slate-600">
                        {formatINR(c.credit_limit)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-sm">
                        <span className={c.current_balance > 0 ? 'text-amber-600' : 'text-slate-900'}>
                          {formatINR(c.current_balance)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {isHighExposure ? (
                          <Badge variant="warning" className="gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Near Limit</span>
                          </Badge>
                        ) : (
                          <Badge variant="success">Normal</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="py-2.5 px-4 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between items-center">
          <span>Showing {customers.length} orchardist accounts in IndexedDB</span>
          <span className="font-mono text-emerald-700 font-semibold">Zero Latency Search</span>
        </div>
      </div>
    </div>
  );
};
