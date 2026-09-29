import React, { useEffect, useState, useMemo } from 'react';
import { useMarketingStore } from '../store/useMarketingStore';
import { CampaignTemplate } from '../services/marketingService';
import { CouponModal } from '../components/marketing/CouponModal';
import { LoyaltyAdjustmentModal } from '../components/marketing/LoyaltyAdjustmentModal';
import { CampaignPreviewModal } from '../components/marketing/CampaignPreviewModal';
import {
  Tag,
  Award,
  Radio,
  Plus,
  Search,
  Copy,
  Check,
  Trash2,
  Power,
  Calendar,
  Users,
  Smartphone,
  Send,
  Sparkles,
  RefreshCw,
  Gift,
} from 'lucide-react';

export const MarketingPage: React.FC = () => {
  const {
    discountCodes,
    loyaltySummaries,
    campaignTemplates,
    activeTab,
    searchQuery,
    selectedCustomer,
    isLoading,
    setActiveTab,
    setSearchQuery,
    setSelectedCustomer,
    fetchDiscountCodes,
    createDiscountCode,
    toggleDiscountCode,
    deleteDiscountCode,
    fetchLoyaltySummaries,
    adjustLoyaltyPoints,
    fetchCampaignTemplates,
  } = useMarketingStore();

  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [isLoyaltyModalOpen, setIsLoyaltyModalOpen] = useState(false);
  const [previewCampaign, setPreviewCampaign] = useState<CampaignTemplate | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  useEffect(() => {
    fetchDiscountCodes();
    fetchLoyaltySummaries();
    fetchCampaignTemplates();
  }, [fetchDiscountCodes, fetchLoyaltySummaries, fetchCampaignTemplates]);

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // Filtered Discount Codes
  const filteredDiscounts = useMemo(() => {
    if (!searchQuery.trim()) return discountCodes;
    const q = searchQuery.toLowerCase();
    return discountCodes.filter(
      (d) => d.code.toLowerCase().includes(q) || (d.description && d.description.toLowerCase().includes(q))
    );
  }, [discountCodes, searchQuery]);

  // Filtered Loyalty Summaries
  const filteredLoyalty = useMemo(() => {
    if (!searchQuery.trim()) return loyaltySummaries;
    const q = searchQuery.toLowerCase();
    return loyaltySummaries.filter(
      (s) =>
        s.customer.name.toLowerCase().includes(q) ||
        s.customer.phone.includes(q) ||
        s.customer.village.toLowerCase().includes(q)
    );
  }, [loyaltySummaries, searchQuery]);

  // KPI Calculations
  const stats = useMemo(() => {
    const activeCoupons = discountCodes.filter((d) => d.is_active).length;
    const totalPoints = loyaltySummaries.reduce((sum, s) => sum + s.totalPoints, 0);
    const growersWithPoints = loyaltySummaries.filter((s) => s.totalPoints > 0).length;
    const campaignsCount = campaignTemplates.length;
    return { activeCoupons, totalPoints, growersWithPoints, campaignsCount };
  }, [discountCodes, loyaltySummaries, campaignTemplates]);

  return (
    <div className="space-y-5 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Marketing & Grower Loyalty
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Seasonal promo codes, orchard loyalty point rewards, and university spray advisory broadcasts.
          </p>
        </div>

        {/* Primary Action Button */}
        <div className="flex items-center gap-2">
          {activeTab === 'coupons' && (
            <button
              onClick={() => setIsCouponModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Create Promo Code</span>
            </button>
          )}

          <button
            onClick={() => {
              fetchDiscountCodes();
              fetchLoyaltySummaries();
            }}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shadow-2xs"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Active Coupons</span>
            <Tag className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{stats.activeCoupons}</span>
            <span className="text-xs text-slate-400 font-medium">Promo Codes</span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Points in Circulation</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              {stats.totalPoints.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-amber-600 font-semibold">Pts</span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Reward Members</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{stats.growersWithPoints}</span>
            <span className="text-xs text-purple-600 font-medium">Growers</span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Broadcast Alerts</span>
            <Radio className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{stats.campaignsCount}</span>
            <span className="text-xs text-blue-600 font-medium">Templates</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('coupons')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'coupons' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Tag className="w-3.5 h-3.5 text-emerald-600" />
            <span>Discount Codes ({discountCodes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('loyalty')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'loyalty' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span>Grower Loyalty Points</span>
          </button>

          <button
            onClick={() => setActiveTab('campaigns')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'campaigns' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-blue-500" />
            <span>Advisory Broadcasts</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder={
              activeTab === 'coupons'
                ? 'Search coupon codes...'
                : activeTab === 'loyalty'
                ? 'Search grower or mobile...'
                : 'Search campaigns...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium"
          />
        </div>
      </div>

      {/* TAB 1: DISCOUNT CODES */}
      {activeTab === 'coupons' && (
        <div className="space-y-4">
          {filteredDiscounts.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 shadow-2xs">
              <Tag className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-900">No Promo Codes Created Yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Create seasonal coupons like 'PINKBUD10' or 'DORMANT5' to drive apple orchard sales.
              </p>
              <button
                onClick={() => setIsCouponModalOpen(true)}
                className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors inline-flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Code</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredDiscounts.map((coupon) => (
                <div
                  key={coupon.id}
                  className={`bg-white rounded-2xl border p-4 shadow-2xs flex flex-col justify-between transition-all ${
                    coupon.is_active ? 'border-slate-200/90' : 'border-slate-200 bg-slate-50/60 opacity-60'
                  }`}
                >
                  <div className="space-y-2">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-base text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                          {coupon.code}
                        </span>
                        <button
                          onClick={() => handleCopyCode(coupon.code, coupon.id)}
                          className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
                          title="Copy Code"
                        >
                          {copiedCodeId === coupon.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                          coupon.is_active
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        {coupon.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </div>

                    {/* Value Badge */}
                    <div className="text-xl font-black text-emerald-700">
                      {coupon.discount_type === 'PERCENTAGE'
                        ? `${coupon.discount_value}% OFF`
                        : `₹${coupon.discount_value} OFF`}
                    </div>

                    {/* Details */}
                    {coupon.description && (
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">{coupon.description}</p>
                    )}

                    <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                      {coupon.min_order_amount ? (
                        <div>Min. Order: ₹{coupon.min_order_amount.toLocaleString('en-IN')}</div>
                      ) : null}
                      {coupon.max_discount_amount ? (
                        <div>Max Cap: ₹{coupon.max_discount_amount.toLocaleString('en-IN')}</div>
                      ) : null}
                      {coupon.valid_to ? (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>Expires: {new Date(coupon.valid_to).toLocaleDateString('en-IN')}</span>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 mt-3">
                    <button
                      onClick={() => toggleDiscountCode(coupon.id, !coupon.is_active)}
                      className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1 ${
                        coupon.is_active
                          ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      <Power className="w-3 h-3" />
                      <span>{coupon.is_active ? 'Deactivate' : 'Activate'}</span>
                    </button>

                    <button
                      onClick={() => deleteDiscountCode(coupon.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      title="Delete Coupon"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: GROWER LOYALTY */}
      {activeTab === 'loyalty' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-amber-500" />
                <span>Grower Loyalty Ledger & Reward Balance</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Award points on timely mandi khata clearance; redeem for seasonal spray pruning tools.
              </p>
            </div>
          </div>

          {filteredLoyalty.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No growers found matching "{searchQuery}".
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-bold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Grower Name</th>
                    <th className="py-3 px-4">Mobile Number</th>
                    <th className="py-3 px-4">Village</th>
                    <th className="py-3 px-4 text-right">Points Balance</th>
                    <th className="py-3 px-4 text-right">Voucher Value (₹)</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredLoyalty.map((row) => (
                    <tr key={row.customer.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">{row.customer.name}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">📞 +91 {row.customer.phone}</td>
                      <td className="py-3 px-4 text-slate-600">{row.customer.village}</td>
                      <td className="py-3 px-4 text-right">
                        <span className="font-black text-amber-600 text-sm bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                          {row.totalPoints} Pts
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">
                        ₹{(row.totalPoints * 1).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => {
                            setSelectedCustomer(row.customer);
                            setIsLoyaltyModalOpen(true);
                          }}
                          className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-2xs transition-colors"
                        >
                          Adjust Points
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ADVISORY BROADCASTS */}
      {activeTab === 'campaigns' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {campaignTemplates.map((camp) => (
              <div
                key={camp.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                        camp.channel === 'WHATSAPP'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-blue-50 text-blue-800 border-blue-200'
                      }`}
                    >
                      {camp.channel}
                    </span>

                    <span className="text-[11px] font-bold text-slate-500">
                      Reach: ~{camp.estimated_reach || 400} Growers
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-slate-900">{camp.title}</h3>

                  <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 font-medium leading-relaxed">
                    {camp.message}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    onClick={() => setPreviewCampaign(camp)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-slate-500" />
                    <span>Preview on Phone</span>
                  </button>

                  <button
                    onClick={() => {
                      const cleanMsg = encodeURIComponent(camp.message);
                      window.open(`https://wa.me/?text=${cleanMsg}`, '_blank');
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Share WhatsApp</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      {/* Create Coupon Modal */}
      <CouponModal
        isOpen={isCouponModalOpen}
        onClose={() => setIsCouponModalOpen(false)}
        onSave={async (data) => {
          await createDiscountCode(data);
        }}
      />

      {/* Adjust Loyalty Points Modal */}
      <LoyaltyAdjustmentModal
        isOpen={isLoyaltyModalOpen}
        onClose={() => {
          setIsLoyaltyModalOpen(false);
          setSelectedCustomer(null);
        }}
        customer={selectedCustomer}
        currentPoints={
          loyaltySummaries.find((s) => s.customer.id === selectedCustomer?.id)?.totalPoints ?? 0
        }
        onConfirm={async (data) => {
          await adjustLoyaltyPoints(data);
        }}
      />

      {/* Smartphone Simulator Preview Modal */}
      <CampaignPreviewModal
        isOpen={previewCampaign !== null}
        onClose={() => setPreviewCampaign(null)}
        campaign={previewCampaign}
      />
    </div>
  );
};
