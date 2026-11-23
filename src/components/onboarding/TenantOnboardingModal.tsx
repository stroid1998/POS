import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Sparkles,
  Store,
  ArrowRight,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { TenantSector } from '../../types/tenant';
import { SECTOR_TEMPLATES } from '../../config/sectorTemplates';
import { MASTER_CATALOG } from '../../config/masterCatalog';
import { db } from '../../lib/db';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface TenantOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleted?: () => void;
}

const SECTOR_CHOICES: {
  sector: TenantSector;
  title: string;
  tagline: string;
  icon: string;
  color: string;
  seedCount: number;
}[] = [
  {
    sector: 'agri',
    title: 'Agri-Retail & Inputs',
    tagline: 'Pesticides, fertilizers, seeds, orchard credit & spraying compendiums',
    icon: '🌱',
    color: 'from-emerald-500 to-teal-700',
    seedCount: 15,
  },
  {
    sector: 'pharmacy',
    title: 'Retail Pharmacy & Chemist',
    tagline: 'Batch & expiry tracking, Schedule H drugs, generic salt search & doctor Rx',
    icon: '💊',
    color: 'from-cyan-500 to-blue-700',
    seedCount: 5,
  },
  {
    sector: 'general',
    title: 'Kirana & FMCG Supermarket',
    tagline: 'High-speed barcode scanner counter, packaged grocery, staples & daily retail',
    icon: '🛒',
    color: 'from-blue-500 to-indigo-700',
    seedCount: 5,
  },
  {
    sector: 'garments',
    title: 'Apparel & Garments Store',
    tagline: 'Size × Color matrix, fashion style variants, seasonal discounts & loyalty rewards',
    icon: '👕',
    color: 'from-purple-500 to-pink-700',
    seedCount: 4,
  },
  {
    sector: 'electronics',
    title: 'Electronics & Mobile Store',
    tagline: 'IMEI / Serial number registry, 12/24M warranty slips & accessory counter',
    icon: '📱',
    color: 'from-amber-500 to-orange-700',
    seedCount: 3,
  },
  {
    sector: 'hardware',
    title: 'Hardware, Paints & Sanitary',
    tagline: 'Building materials, pipes, paints, bulk contractor accounts & tonnage converter',
    icon: '🔨',
    color: 'from-stone-600 to-amber-800',
    seedCount: 2,
  },
];

export const TenantOnboardingModal: React.FC<TenantOnboardingModalProps> = ({
  isOpen,
  onClose,
  onCompleted,
}) => {
  const { createTenant, switchTenant } = useTenant();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedSector, setSelectedSector] = useState<TenantSector>('general');
  const [businessName, setBusinessName] = useState<string>('');
  const [tagline, setTagline] = useState<string>('');
  const [ownerName, setOwnerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [gstin, setGstin] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [upiVpa, setUpiVpa] = useState<string>('');
  const [preloadCatalog, setPreloadCatalog] = useState<boolean>(true);
  const [isDeploying, setIsDeploying] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSelectSector = (sec: TenantSector) => {
    setSelectedSector(sec);
    const preset = SECTOR_TEMPLATES[sec];
    if (!tagline) setTagline(preset.description);
    setStep(2);
  };

  const handleFinishDeployment = async () => {
    if (!businessName.trim()) {
      alert('Please enter your business or shop name.');
      return;
    }

    setIsDeploying(true);
    try {
      const template = SECTOR_TEMPLATES[selectedSector];
      const slug = businessName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .slice(0, 24);

      // 1. Create Tenant
      const created = await createTenant({
        slug: slug || `shop-${Date.now().toString().slice(-4)}`,
        business_name: businessName.trim(),
        tagline: tagline.trim() || template.description,
        sector: selectedSector,
        contact_person: ownerName.trim() || 'Store Owner',
        theme: template.theme,
        labels: template.labels,
        features: template.features,
        plan: 'pro',
        is_active: true,
        store_settings: {
          store_name: businessName.trim(),
          tagline: tagline.trim() || template.description,
          address: address.trim() || 'Main Market, Himachal Pradesh',
          phone: phone.trim(),
          email: '',
          gstin: gstin.trim(),
          pan_no: '',
          license_no: '',
          upi_vpa: upiVpa.trim(),
          bank_name: '',
          bank_account_no: '',
          bank_ifsc: '',
          bank_account_holder: businessName.trim(),
          invoice_prefix: `${slug.toUpperCase().slice(0, 3)}/26-27`,
          default_invoice_format: 'bill_of_supply',
          terms_and_conditions: 'Thank you for your business! Please check items before leaving.',
          state: 'Himachal Pradesh',
          state_code: '02',
          pincode: '171212',
          default_paper_width: '80mm',
          sound_enabled: true,
          default_credit_markup: 15,
        },
      });

      // 2. Pre-seed catalog items if requested
      if (preloadCatalog) {
        const sectorItems = MASTER_CATALOG.filter(
          (item) => item.sector === selectedSector || (selectedSector === 'agri' && item.sector === 'agri')
        );
        const now = new Date().toISOString();

        for (const it of sectorItems) {
          await db.products.put({
            id: `prod-${it.id.replace('mc-', '')}-${Date.now().toString().slice(-4)}`,
            tenant_id: created.id,
            sku: `${it.brand.slice(0, 3).toUpperCase()}-${it.name.slice(0, 4).toUpperCase()}`,
            barcode: `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
            name: it.name,
            brand: it.brand,
            category: it.category,
            technical_name: it.technical_name,
            unit_measure: it.unit_measure,
            pack_size: 1,
            retail_price: it.retail_price,
            wholesale_cost: it.wholesale_price,
            credit_price: it.credit_price,
            gst_rate: it.gst_rate,
            hsn_code: it.hsn_code,
            current_stock: 40,
            min_stock_level: 5,
            batch_no: `BAT-${Math.floor(1000 + Math.random() * 9000)}`,
            expiry_date: new Date(Date.now() + 365 * 24 * 3600 * 1000 * 2).toISOString().slice(0, 10),
            is_active: true,
            created_at: now,
            updated_at: now,
          });
        }
      }

      // 3. Switch active tenant
      switchTenant(created.id);

      playBeep(2400, 200);
      triggerHaptic(100);

      if (onCompleted) onCompleted();
      onClose();
    } catch (err: any) {
      console.error('Failed to create tenant:', err);
      alert('Error creating merchant workspace: ' + (err.message || 'Unknown error'));
    } finally {
      setIsDeploying(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">
                New Merchant Onboarding Wizard
              </h3>
              <p className="text-[11px] text-indigo-200">
                Step {step} of 3: {step === 1 ? 'Select Retail Industry' : step === 2 ? 'Store Profile & Tax' : 'Confirmation & Launch'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="flex border-b border-slate-100 bg-slate-50 text-[11px] font-bold">
          <div className={`flex-1 py-2 text-center border-r border-slate-200 ${step >= 1 ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-400'}`}>
            1. Industry Niche
          </div>
          <div className={`flex-1 py-2 text-center border-r border-slate-200 ${step >= 2 ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-400'}`}>
            2. Business Identity
          </div>
          <div className={`flex-1 py-2 text-center ${step >= 3 ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-400'}`}>
            3. Instant Seed & Launch
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {step === 1 && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600 font-medium">
                Choose the retail sector for this store. The layout, terminology, and tax configurations will adapt automatically:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {SECTOR_CHOICES.map((choice) => (
                  <button
                    key={choice.sector}
                    type="button"
                    onClick={() => handleSelectSector(choice.sector)}
                    className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:shadow-md text-left transition-all group flex flex-col justify-between space-y-2 bg-white"
                  >
                    <div className="flex items-start justify-between">
                      <div className="text-2xl">{choice.icon}</div>
                      <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        {choice.seedCount} seed items
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors">
                        {choice.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                        {choice.tagline}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Shop / Business Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Medicos, Royal Garments"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Proprietor / Owner Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Vikram Sharma"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Contact Mobile (WhatsApp Bills)</label>
                  <input
                    type="tel"
                    placeholder="e.g. 9816012345"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">GSTIN / Tax ID (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. 02AABCA1234F1Z1"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 uppercase focus:outline-none focus:border-indigo-600 focus:bg-white"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="font-bold text-slate-700">Store Address / Market Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Near Bus Stand, Theog, Shimla, HP 171212"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="font-bold text-slate-700">Merchant UPI ID (For Dynamic QR Codes)</label>
                  <input
                    type="text"
                    placeholder="e.g. apexmedicos@okhdfcbank"
                    value={upiVpa}
                    onChange={(e) => setUpiVpa(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-indigo-900 text-sm">
                  <Store className="w-4 h-4" />
                  <span>{businessName || 'New Store Workspace'}</span>
                </div>
                <p className="text-slate-600">
                  Sector: <strong className="uppercase text-indigo-700">{selectedSector}</strong> •
                  Preset Layout: <strong className="text-indigo-700">{SECTOR_TEMPLATES[selectedSector].theme.layout_preset}</strong>
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900">Preload Standard Catalog Items</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Seeds starter inventory, HSN codes, and pricing for {selectedSector} vertical.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={preloadCatalog}
                  onChange={(e) => setPreloadCatalog(e.target.checked)}
                  className="w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => ((s - 1) as 1 | 2))}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-white transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {step === 2 && (
            <button
              type="button"
              disabled={!businessName.trim()}
              onClick={() => setStep(3)}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/20 disabled:opacity-50 transition-all"
            >
              <span>Continue to Review</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {step === 3 && (
            <button
              type="button"
              disabled={isDeploying}
              onClick={handleFinishDeployment}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-emerald-700/20 disabled:opacity-50 transition-all"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isDeploying ? 'Deploying Workspace...' : 'Launch Merchant Workspace'}</span>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
