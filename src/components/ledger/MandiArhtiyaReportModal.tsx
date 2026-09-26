import React, { useState } from 'react';
import {
  X,
  Building2,
  Printer,
  MessageCircle,
  Search,
} from 'lucide-react';
import { Customer } from '../../types/database';
import { formatINR, formatISTDate } from '../../lib/utils';
import { Button } from '../ui/Button';

interface MandiArhtiyaReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  customers: Customer[];
}

export interface ArhtiyaGroup {
  mandiName: string;
  arhtiyaName: string;
  customers: Customer[];
  totalDues: number;
}

export const MandiArhtiyaReportModal: React.FC<MandiArhtiyaReportModalProps> = ({
  isOpen,
  onClose,
  customers,
}) => {
  const [selectedMandi, setSelectedMandi] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedGroupIndex, setSelectedGroupIndex] = useState<number>(0);

  if (!isOpen) return null;

  // Group customers by Mandi and Arhtiya
  const groupMap = new Map<string, ArhtiyaGroup>();

  for (const c of customers) {
    if (c.current_balance <= 0) continue; // Only growers with outstanding Khata balances

    const mandi = c.mandi_name || 'Unassigned Mandi';
    const arhtiya = c.arhtiya_name || 'Direct / Unassigned Arhtiya';
    const key = `${mandi}:::${arhtiya}`;

    if (!groupMap.has(key)) {
      groupMap.set(key, {
        mandiName: mandi,
        arhtiyaName: arhtiya,
        customers: [],
        totalDues: 0,
      });
    }

    const grp = groupMap.get(key)!;
    grp.customers.push(c);
    grp.totalDues += c.current_balance;
  }

  const allGroups = Array.from(groupMap.values()).sort((a, b) => b.totalDues - a.totalDues);

  // Unique Mandis for filter
  const mandis = ['ALL', ...Array.from(new Set(allGroups.map((g) => g.mandiName)))];

  const filteredGroups = allGroups.filter((g) => {
    const matchesMandi = selectedMandi === 'ALL' || g.mandiName === selectedMandi;
    const matchesSearch =
      g.arhtiyaName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.mandiName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.customers.some((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesMandi && matchesSearch;
  });

  const activeGroup = filteredGroups[selectedGroupIndex] || filteredGroups[0] || null;

  // WhatsApp statement message generator
  const generateArhtiyaWhatsAppText = (group: ArhtiyaGroup) => {
    let msg = `*KANWAR ENTERPRISES - SHALI BAZAR, THEOG*\n`;
    msg += `*Apple Harvest 2026 - Grower Khata Settlement Summary*\n`;
    msg += `Arhtiya: *${group.arhtiyaName}*\n`;
    msg += `Mandi: *${group.mandiName}*\n`;
    msg += `Date: ${formatISTDate(new Date())}\n\n`;
    msg += `Respected Arhtiya Ji,\n`;
    msg += `Please find below the outstanding spray/pesticide khata dues of apple growers consigning fruit to your shop for the 2026 harvest settlement:\n\n`;

    group.customers.forEach((c, idx) => {
      msg += `${idx + 1}. *${c.name}* (${c.village}): ${formatINR(c.current_balance)}\n`;
      if (c.phone) msg += `   Ph: ${c.phone}\n`;
    });

    msg += `\n*TOTAL OUTSTANDING RECOVERY: ${formatINR(group.totalDues)}*\n\n`;
    msg += `Please adjust/remit the above amount from their respective apple sales proceeds (Bikri/Chakota).\n`;
    msg += `Bank: HDFC Bank Theog | IFSC: HDFC0001234 | A/C: 50200012345678\n`;
    msg += `For queries, contact Kanwar Enterprises: +91 98160 12345`;

    return encodeURIComponent(msg);
  };

  const handleShareWhatsApp = (group: ArhtiyaGroup) => {
    const text = generateArhtiyaWhatsAppText(group);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  const totalMandiDues = filteredGroups.reduce((sum, g) => sum + g.totalDues, 0);
  const totalGrowersCount = filteredGroups.reduce((sum, g) => sum + g.customers.length, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header (No print) */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between no-print">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-800 border border-slate-700">
              <Building2 className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base tracking-tight">
                  Mandi Arhtiya Harvest Recovery Report
                </h3>
                <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">
                  Harvest Settlement
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Consolidated debt recovery statements for Parala, Dhalli & Solan fruit commission agents
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Toolbar (No print) */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs no-print">
          {/* Mandi Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {mandis.map((mandi) => (
              <button
                key={mandi}
                type="button"
                onClick={() => {
                  setSelectedMandi(mandi);
                  setSelectedGroupIndex(0);
                }}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap ${
                  selectedMandi === mandi
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {mandi}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search Arhtiya or Grower..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedGroupIndex(0);
              }}
              className="w-full bg-white border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-slate-500"
            />
          </div>
        </div>

        {/* Summary Metric Ribbon */}
        <div className="px-4 py-2 bg-amber-50/70 border-b border-amber-200/80 flex items-center justify-between text-xs text-amber-950 font-semibold no-print">
          <div className="flex items-center gap-3">
            <span>
              Total Arhtiya Portfolios: <strong>{filteredGroups.length}</strong>
            </span>
            <span>•</span>
            <span>
              Growers with Udhar: <strong>{totalGrowersCount}</strong>
            </span>
          </div>
          <div className="text-right">
            <span>Consolidated Mandi Recovery: </span>
            <strong className="text-sm font-mono font-black text-amber-800">
              {formatINR(totalMandiDues)}
            </strong>
          </div>
        </div>

        {/* Two-Column Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Column: List of Arhtiya Groups (No print) */}
          <div className="w-80 border-r border-slate-200 bg-slate-50/50 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1 no-print">
            {filteredGroups.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No matching Arhtiya groups found
              </div>
            ) : (
              filteredGroups.map((grp, idx) => {
                const isSelected = activeGroup?.arhtiyaName === grp.arhtiyaName && activeGroup?.mandiName === grp.mandiName;

                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedGroupIndex(idx)}
                    className={`p-3 rounded-2xl cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-white border-2 border-emerald-600 shadow-sm'
                        : 'bg-white/70 border border-slate-200/80 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="font-extrabold text-xs text-slate-900 leading-snug">
                        {grp.arhtiyaName}
                      </h4>
                    </div>

                    <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                      {grp.mandiName}
                    </p>

                    <div className="flex items-center justify-between pt-2 mt-1.5 border-t border-slate-100 text-[11px]">
                      <span className="text-slate-500 font-mono">
                        {grp.customers.length} {grp.customers.length === 1 ? 'grower' : 'growers'}
                      </span>
                      <span className="font-mono font-black text-amber-700">
                        {formatINR(grp.totalDues)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Column: Statement Preview & Dispatch */}
          <div className="flex-1 overflow-y-auto p-5 bg-white space-y-4">
            {!activeGroup ? (
              <div className="py-20 text-center text-slate-400 text-xs">
                Select an Arhtiya account on the left to preview statement
              </div>
            ) : (
              <div className="space-y-4">
                {/* Statement Document Preview */}
                <div className="p-5 rounded-2xl bg-white border border-slate-300 shadow-xs space-y-4 print:border-none print:shadow-none">
                  {/* Shop Branding Header */}
                  <div className="text-center pb-3 border-b border-slate-200 space-y-1">
                    <h2 className="font-black text-base text-slate-900 tracking-wide uppercase">
                      KANWAR ENTERPRISES
                    </h2>
                    <p className="text-xs text-slate-600 font-medium">
                      Apple Orchard Inputs & Pesticides • Shali Bazar, Theog, Shimla (H.P.)
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Phone: +91 98160 12345 • GSTIN: 02AAACK1234F1Z5
                    </p>
                  </div>

                  {/* Arhtiya Mandi Badge */}
                  <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-amber-800 uppercase font-bold tracking-wider">
                        Commission Agent (Arhtiya)
                      </span>
                      <h3 className="font-black text-sm text-slate-900">{activeGroup.arhtiyaName}</h3>
                      <p className="text-[11px] text-slate-600">{activeGroup.mandiName}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-amber-800 uppercase font-bold tracking-wider">
                        Consolidated Dues
                      </span>
                      <p className="text-base font-mono font-black text-amber-800">
                        {formatINR(activeGroup.totalDues)}
                      </p>
                      <p className="text-[10px] text-slate-500">{activeGroup.customers.length} Customers</p>
                    </div>
                  </div>

                  {/* Customer Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                        <tr>
                          <th className="py-2 px-3">#</th>
                          <th className="py-2 px-3">Customer Name</th>
                          <th className="py-2 px-3">Village / Orchard</th>
                          <th className="py-2 px-3">Phone</th>
                          <th className="py-2 px-3 text-right">Outstanding Khata</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activeGroup.customers.map((c, idx) => (
                          <tr key={c.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                            <td className="py-2.5 px-3 font-bold text-slate-900">{c.name}</td>
                            <td className="py-2.5 px-3 text-slate-600">
                              {c.village} {c.orchard_name ? `• ${c.orchard_name}` : ''}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-600">{c.phone}</td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-700">
                              {formatINR(c.current_balance)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t-2 border-slate-900 bg-slate-50 font-black text-xs">
                          <td colSpan={4} className="py-2.5 px-3 text-slate-900 uppercase">
                            Total Recovery Dues
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-sm text-emerald-800">
                            {formatINR(activeGroup.totalDues)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  {/* Settlement Note */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600 space-y-1">
                    <p className="font-bold text-slate-800">
                      Settlement Instruction for Arhtiya:
                    </p>
                    <p>
                      Kindly deduct the specified pesticide dues from the fruit auction proceeds
                      (Chakota) of the growers above and remit to Kanwar Enterprises bank account:
                    </p>
                    <p className="font-mono text-slate-800 font-semibold">
                      HDFC Bank Theog • A/C: 50200012345678 • IFSC: HDFC0001234
                    </p>
                  </div>
                </div>

                {/* Dispatch Buttons (No print) */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 no-print">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={handlePrint}
                    className="gap-1.5 text-xs font-bold"
                  >
                    <Printer className="w-4 h-4 text-slate-600" />
                    <span>Print Statement</span>
                  </Button>

                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => handleShareWhatsApp(activeGroup)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 text-xs font-bold shadow-emerald-700/20"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-200" />
                    <span>Send to Arhtiya on WhatsApp</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
