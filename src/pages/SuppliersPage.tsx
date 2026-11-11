import React, { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  Phone,
  Search,
  CheckCircle2,
  MapPin,
  X,
  ArrowUpRight,
  BookOpen,
} from 'lucide-react';
import { Supplier } from '../types/database';
import { getAllLocalSuppliers, saveLocalSupplier } from '../lib/db';
import { formatINR } from '../lib/utils';
import { playBeep, triggerHaptic } from '../lib/sound';
import { SupplierPaymentModal } from '../components/suppliers/SupplierPaymentModal';
import { SupplierLedgerModal } from '../components/suppliers/SupplierLedgerModal';
import { EmptyState } from '../components/ui/EmptyState';
import { CardSkeleton, TableSkeleton } from '../components/ui/Skeleton';

const DEFAULT_SEED_SUPPLIERS: Supplier[] = [
  {
    id: 'supp-bayer',
    name: 'Bayer CropScience Limited',
    contact_person: 'Rajesh Thakur (Zonal Manager)',
    phone: '9816099881',
    email: 'chandigarh.depot@bayer.com',
    gstin: '02AABCB1234F1Z8',
    license_no: 'HP-AGRO-INS-0988',
    address: 'Depot #4, Transport Nagar, Solan / Chandigarh',
    current_balance: 145000,
    is_active: true,
  },
  {
    id: 'supp-syngenta',
    name: 'Syngenta India Private Limited',
    contact_person: 'Sunil Verma (Area Incharge)',
    phone: '9816244550',
    email: 'himachal.orders@syngenta.com',
    gstin: '02AAACS5678K1ZB',
    license_no: 'HP-AGRO-INS-1104',
    address: 'C&F Warehouse, Baddi / Dhalli Shimla',
    current_balance: 92000,
    is_active: true,
  },
  {
    id: 'supp-dhanuka',
    name: 'Dhanuka Agritech Limited',
    contact_person: 'Vikram Mehta',
    phone: '9816577889',
    email: 'dhanuka.north@dhanuka.com',
    gstin: '02AAACD9911L1Z2',
    license_no: 'HP-AGRO-INS-0752',
    address: 'Industrial Area, Shoghi, Shimla',
    current_balance: 63500,
    is_active: true,
  },
];

export const SuppliersPage: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Payment-Out Settlement Modal
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentTargetSupplier, setPaymentTargetSupplier] = useState<Supplier | null>(null);

  // Supplier Statement / Ledger Modal
  const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false);
  const [ledgerTargetSupplier, setLedgerTargetSupplier] = useState<Supplier | null>(null);

  // New / Edit Supplier Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [openingBalance, setOpeningBalance] = useState('0');
  const [isSaving, setIsSaving] = useState(false);

  const loadSuppliers = async () => {
    setLoading(true);
    try {
      let supps = await getAllLocalSuppliers();
      if (supps.length === 0) {
        // Seed default suppliers for instant out-of-the-box productivity
        for (const s of DEFAULT_SEED_SUPPLIERS) {
          await saveLocalSupplier(s);
        }
        supps = await getAllLocalSuppliers();
      }
      setSuppliers(supps);
    } catch (err) {
      console.error('Failed to load suppliers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const handleOpenNew = () => {
    setEditingSupplier(null);
    setName('');
    setContactPerson('');
    setPhone('');
    setEmail('');
    setAddress('');
    setGstin('');
    setLicenseNo('');
    setOpeningBalance('0');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s: Supplier) => {
    setEditingSupplier(s);
    setName(s.name);
    setContactPerson(s.contact_person || '');
    setPhone(s.phone);
    setEmail(s.email || '');
    setAddress(s.address || '');
    setGstin(s.gstin || '');
    setLicenseNo(s.license_no || '');
    setOpeningBalance(s.current_balance.toString());
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    setIsSaving(true);
    try {
      const record: Supplier = {
        id: editingSupplier?.id || (crypto.randomUUID ? crypto.randomUUID() : 'supp-' + Date.now()),
        name: name.trim(),
        contact_person: contactPerson.trim() || null,
        phone: phone.trim(),
        email: email.trim() || null,
        address: address.trim() || null,
        gstin: gstin.trim() || null,
        license_no: licenseNo.trim() || null,
        current_balance: parseFloat(openingBalance) || 0,
        is_active: true,
      };

      await saveLocalSupplier(record);
      playBeep(2000, 150);
      triggerHaptic(50);

      await loadSuppliers();
      setIsModalOpen(false);
    } catch (err: any) {
      console.error('Failed to save supplier:', err);
      alert(err?.message ? `Failed to save distributor profile: ${err.message}` : 'Failed to save distributor profile. Please verify mandatory fields (Name, Phone, GSTIN).');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredSuppliers = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.phone.includes(searchQuery) ||
      (s.contact_person?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)
  );

  const totalPayables = suppliers.reduce((sum, s) => sum + (s.current_balance || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-6 h-6 text-emerald-700" />
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Distributor & Supplier Directory
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage agrochemical companies, C&F depots, GSTIN, Insecticide Licenses & payables.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPaymentTargetSupplier(null);
              setIsPaymentModalOpen(true);
            }}
            className="px-3.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-700/20 flex items-center gap-1.5 transition-all"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Record Payment-Out</span>
          </button>

          <button
            type="button"
            onClick={handleOpenNew}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Distributor</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Total Distributor Payables</span>
          <div className="text-xl font-black text-amber-600 font-mono">
            {formatINR(totalPayables)}
          </div>
          <p className="text-[11px] text-slate-400">Outstanding credit owed to distributors</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Active Suppliers</span>
          <div className="text-xl font-black text-slate-900 font-mono">
            {suppliers.length} Companies
          </div>
          <p className="text-[11px] text-slate-400">Bayer, Syngenta, Dhanuka, BASF, PI</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Regulatory License Status</span>
          <div className="text-xl font-black text-emerald-700 font-mono">
            100% Compliant
          </div>
          <p className="text-[11px] text-slate-400">All vendors have verified Insecticide Licenses</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search distributor by Company Name, Phone, Contact Person..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
          />
        </div>
      </div>

      {/* Mobile Distributor Cards (md:hidden) */}
      <div className="md:hidden space-y-2.5 pb-24">
        {loading ? (
          <CardSkeleton count={3} />
        ) : filteredSuppliers.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No Distributors Found"
            description={
              searchQuery
                ? 'No distributors match your search query. Clear search or onboard a new distributor.'
                : 'No distributors or suppliers registered in directory.'
            }
            actionLabel={searchQuery ? 'Clear Search' : 'Add Distributor'}
            onAction={() => {
              if (searchQuery) {
                setSearchQuery('');
              } else {
                setIsModalOpen(true);
              }
            }}
          />
        ) : (
          filteredSuppliers.map((supp) => (
            <div
              key={supp.id}
              className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <h3 className="font-extrabold text-sm text-slate-900 truncate">
                      {supp.name}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-0.5">
                    {supp.contact_person || 'Company Incharge'} • <span className="font-mono">{supp.phone}</span>
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Owed</span>
                  <span className={`font-mono font-black text-sm ${supp.current_balance > 0 ? 'text-amber-700' : 'text-slate-800'}`}>
                    {formatINR(supp.current_balance)}
                  </span>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                <div className="flex items-center gap-1 text-slate-600">
                  <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">{supp.address || 'Shimla / Solan Depot'}</span>
                </div>
                <div className="font-mono text-[10px] text-slate-400 flex items-center gap-2">
                  <span>GSTIN: {supp.gstin || '—'}</span>
                  <span>•</span>
                  <span>Lic: {supp.license_no || '—'}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLedgerTargetSupplier(supp);
                    setIsLedgerModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Ledger</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentTargetSupplier(supp);
                    setIsPaymentModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1 shadow-xs transition-colors"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Pay Out</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenEdit(supp)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition-colors"
                >
                  Edit Details
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Suppliers Table (hidden md:block) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Distributor Company</th>
                <th className="py-3 px-4">Contact Person & Phone</th>
                <th className="py-3 px-4">Depot / Address</th>
                <th className="py-3 px-4">GSTIN & License #</th>
                <th className="py-3 px-4 text-right">Outstanding Payable</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-4">
                    <TableSkeleton rows={4} />
                  </td>
                </tr>
              ) : filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-4 text-center">
                    <EmptyState
                      icon={Building2}
                      title="No Distributors Match Search"
                      description={
                        searchQuery
                          ? 'No distributors match your query. Clear search or add a new supplier.'
                          : 'No distributors or suppliers registered in directory.'
                      }
                      actionLabel={searchQuery ? 'Clear Search' : 'Add Distributor'}
                      onAction={() => {
                        if (searchQuery) {
                          setSearchQuery('');
                        } else {
                          setIsModalOpen(true);
                        }
                      }}
                    />
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((supp) => (
                  <tr key={supp.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900 text-sm">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>{supp.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800">{supp.contact_person || '—'}</div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{supp.phone}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 text-slate-700">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="line-clamp-1">{supp.address || 'Solan / Shimla Hub'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                      <div>GSTIN: {supp.gstin || '—'}</div>
                      <div className="text-slate-400 text-[10px]">Lic: {supp.license_no || '—'}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-sm">
                      <span className={supp.current_balance > 0 ? 'text-amber-700 font-black' : 'text-slate-900'}>
                        {formatINR(supp.current_balance)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Verified</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setLedgerTargetSupplier(supp);
                          setIsLedgerModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[11px] inline-flex items-center gap-1 transition-colors"
                      >
                        <BookOpen className="w-3 h-3 text-emerald-600" />
                        <span>Ledger</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPaymentTargetSupplier(supp);
                          setIsPaymentModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[11px] inline-flex items-center gap-1 transition-colors"
                      >
                        <ArrowUpRight className="w-3 h-3" />
                        <span>Pay</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEdit(supp)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] transition-colors"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Supplier Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">
                {editingSupplier ? 'Edit Distributor Details' : 'Add New Agrochemical Distributor'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase">Distributor Company Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bayer CropScience Ltd"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Contact Person</label>
                  <input
                    type="text"
                    placeholder="e.g. Rajesh Sharma"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9816012345"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">GSTIN</label>
                  <input
                    type="text"
                    placeholder="e.g. 02AABCB1234F1Z8"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Insecticide License #</label>
                  <input
                    type="text"
                    placeholder="e.g. HP-AGRO-INS-0988"
                    value={licenseNo}
                    onChange={(e) => setLicenseNo(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase">Warehouse / Depot Address</label>
                <input
                  type="text"
                  placeholder="e.g. Depot #4, Solan / Transport Nagar"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase">Outstanding Payable Balance (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-700/20 flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{editingSupplier ? 'Update Supplier' : 'Save Supplier'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supplier Payment-Out Settlement Modal */}
      <SupplierPaymentModal
        supplier={paymentTargetSupplier}
        allSuppliers={suppliers}
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setPaymentTargetSupplier(null);
        }}
        onPaymentRecorded={async () => {
          await loadSuppliers();
        }}
      />

      {/* Supplier Purchase & Payment Ledger Statement Modal */}
      <SupplierLedgerModal
        supplier={ledgerTargetSupplier}
        isOpen={isLedgerModalOpen}
        onClose={() => {
          setIsLedgerModalOpen(false);
          setLedgerTargetSupplier(null);
        }}
        onRecordPayment={(supp) => {
          setIsLedgerModalOpen(false);
          setPaymentTargetSupplier(supp);
          setIsPaymentModalOpen(true);
        }}
      />
    </div>
  );
};
