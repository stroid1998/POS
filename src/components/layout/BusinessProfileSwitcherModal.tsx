import React, { useState } from 'react';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { SECTOR_TEMPLATES } from '../../config/sectorTemplates';
import { TenantSector } from '../../types/tenant';
import { Building2, Check, Plus } from 'lucide-react';
import { TenantOnboardingModal } from '../onboarding/TenantOnboardingModal';

export interface BusinessProfilePreset {
  id: string;
  name: string;
  businessName: string;
  sector: TenantSector;
  ownerName: string;
  role: 'owner' | 'manager' | 'staff';
  icon: string;
  accentBadge: string;
  themeColor: string;
  tagline: string;
}

export const BUSINESS_PROFILES: BusinessProfilePreset[] = [
  {
    id: '00000000-0000-0000-0000-000000000002',
    name: 'Clinic & Medical Pharmacy',
    businessName: 'Apex Medicos & Healthcare',
    sector: 'pharmacy',
    ownerName: 'Dr. Vikram Sharma (Chemist & MD)',
    role: 'owner',
    icon: '🩺',
    accentBadge: 'Rx & Patient Care',
    themeColor: '#0891b2',
    tagline: '24x7 Prescription Dispensary & Patient Care',
  },
  {
    id: '00000000-0000-0000-0000-000000000004',
    name: 'Kirana & Supermarket',
    businessName: 'Valley Fresh Supermarket',
    sector: 'general',
    ownerName: 'Amit Sood (Store Manager)',
    role: 'owner',
    icon: '🛒',
    accentBadge: 'FMCG & Groceries',
    themeColor: '#2563eb',
    tagline: 'Daily Groceries, Fresh Produce & Staples',
  },
  {
    id: '00000000-0000-0000-0000-000000000006',
    name: 'Garments & Fashion Boutique',
    businessName: 'Shimla Threads & Fashion Boutique',
    sector: 'garments',
    ownerName: 'Pooja Sood (Store Director)',
    role: 'owner',
    icon: '👗',
    accentBadge: 'Apparel & Woollens',
    themeColor: '#9333ea',
    tagline: 'Apparel, Footwear, Woollens & Casuals',
  },
  {
    id: '00000000-0000-0000-0000-000000000003',
    name: 'Hardware & Sanitary Store',
    businessName: 'Theog Hardware & Sanitary Store',
    sector: 'hardware',
    ownerName: 'Suresh Chauhan (Managing Partner)',
    role: 'owner',
    icon: '🔨',
    accentBadge: 'Paints & Building Supplies',
    themeColor: '#d97706',
    tagline: 'Pipes, Paints, Cement & Power Tools',
  },
  {
    id: '00000000-0000-0000-0000-000000000001',
    name: 'Agri-Retail & Inputs',
    businessName: 'Kanwar Enterprises',
    sector: 'agri',
    ownerName: 'Kanwar Ji (Store Owner)',
    role: 'owner',
    icon: '🌿',
    accentBadge: 'Orchard Agro-Chemicals',
    themeColor: '#16a34a',
    tagline: 'Apple Orchard Inputs & Agro-Retail Hub',
  },
];

export const BusinessProfileSwitcherModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const { tenant, allTenants, switchTenant, saveTenant } = useTenant();
  const { setProfile, setRole } = useAuth() as any;

  if (!isOpen) return null;

  const handleActivateProfile = async (preset: BusinessProfilePreset) => {
    // 1. Find matching tenant or construct one
    let target = allTenants.find((t) => t.id === preset.id || t.sector === preset.sector);
    const template = SECTOR_TEMPLATES[preset.sector];

    if (!target) {
      target = {
        ...tenant,
        id: preset.id,
        business_name: preset.businessName,
        tagline: preset.tagline,
        sector: preset.sector,
        theme: { ...template.theme },
        labels: { ...template.labels },
        features: { ...template.features },
      };
    } else {
      target = {
        ...target,
        sector: preset.sector,
        theme: { ...template.theme },
        labels: { ...template.labels },
        features: { ...template.features },
      };
    }

    // Persist into tenant context & storage
    localStorage.setItem('saas_active_tenant_id', target.id);
    localStorage.setItem('kanwar_demo_mode', 'true');
    localStorage.setItem('kanwar_demo_role', preset.role);
    localStorage.setItem('kanwar_active_business_profile', preset.id);

    // Update active profile in auth
    if (setProfile && setRole) {
      setProfile({
        id: `profile-${preset.sector}`,
        full_name: preset.ownerName,
        role: preset.role,
        created_at: new Date().toISOString(),
      });
      setRole(preset.role);
    }

    try {
      await saveTenant(target);
    } catch (_) {}

    switchTenant(target.id);
    onClose();

    // Trigger instant page reload to apply all CSS variables, catalog models, and route permissions cleanly
    window.location.reload();
  };

  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
        <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          {/* Header */}
          <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-slate-800 border border-slate-700">
                <Building2 className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <h2 className="text-lg font-black tracking-tight">Switch Business & POS Profile</h2>
                <p className="text-xs text-slate-400">
                  Instantly switch the entire application, product catalog, labels, and color theme
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsOnboardingOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ New Shop</span>
              </button>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-white px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-bold transition-all"
              >
                Close (Esc)
              </button>
            </div>
          </div>

        {/* Profile Card List */}
        <div className="p-6 space-y-3 max-h-[70vh] overflow-y-auto">
          {BUSINESS_PROFILES.map((preset) => {
            const isCurrent = tenant.sector === preset.sector;
            return (
              <div
                key={preset.id}
                onClick={() => handleActivateProfile(preset)}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-4 ${
                  isCurrent
                    ? 'border-emerald-500 bg-emerald-50/50 shadow-md ring-2 ring-emerald-500/20'
                    : 'border-slate-200 hover:border-slate-400 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-13 h-13 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-md text-white font-bold"
                    style={{ backgroundColor: preset.themeColor }}
                  >
                    <span>{preset.icon}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-sm text-slate-900">{preset.businessName}</h3>
                      <span
                        className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full font-mono text-white"
                        style={{ backgroundColor: preset.themeColor }}
                      >
                        {preset.accentBadge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 font-medium">{preset.tagline}</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Logged in as: <strong className="text-slate-700">{preset.ownerName}</strong>
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  {isCurrent ? (
                    <span className="flex items-center gap-1 text-xs font-black text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-xl">
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Active</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition-all"
                    >
                      Test Profile
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>Switching updates all navigation tabs, terminology, colors, and the POS terminal.</span>
          <span className="font-mono text-slate-400">Strata Multi-Tenant OS</span>
        </div>
      </div>
    </div>

    <TenantOnboardingModal
      isOpen={isOnboardingOpen}
      onClose={() => setIsOnboardingOpen(false)}
      onCompleted={() => {
        setIsOnboardingOpen(false);
        onClose();
        window.location.reload();
      }}
    />
  </>
  );
};
