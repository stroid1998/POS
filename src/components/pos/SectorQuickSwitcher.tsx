import React from 'react';
import { useTenant } from '../../context/TenantContext';
import { SECTOR_TEMPLATES } from '../../config/sectorTemplates';
import { TenantSector } from '../../types/tenant';
import { Sparkles } from 'lucide-react';

interface SectorQuickSwitcherProps {
  className?: string;
}

export const SectorQuickSwitcher: React.FC<SectorQuickSwitcherProps> = ({ className = '' }) => {
  const { tenant, switchTenant, allTenants, saveTenant } = useTenant();

  const handleSelectSector = async (sectorKey: TenantSector) => {
    // 1. Locate tenant for this sector
    let target = allTenants.find((t) => t.sector === sectorKey);
    const template = SECTOR_TEMPLATES[sectorKey];

    if (!target && template) {
      target = {
        ...tenant,
        id: `tenant-demo-${sectorKey}`,
        business_name: template.name,
        tagline: template.description,
        sector: sectorKey,
        theme: { ...template.theme },
        labels: { ...template.labels },
        features: { ...template.features },
      };
    }

    if (target) {
      localStorage.setItem('saas_active_tenant_id', target.id);
      localStorage.setItem('kanwar_demo_mode', 'true');
      localStorage.setItem('kanwar_demo_role', 'owner');
      try {
        await saveTenant(target);
      } catch (_) {}
      switchTenant(target.id);
    }

    // Force page reload so full layout, themes, categories and catalog update cleanly
    const url = new URL(window.location.href);
    url.searchParams.set('sector', sectorKey);
    window.location.href = url.toString();
  };

  const sectors: { key: TenantSector; label: string; icon: string; color: string }[] = [
    { key: 'agri', label: 'Agri-Retail', icon: '🌿', color: '#16a34a' },
    { key: 'pharmacy', label: 'Clinic / Pharmacy', icon: '🩺', color: '#0891b2' },
    { key: 'general', label: 'Kirana / General', icon: '🛒', color: '#2563eb' },
    { key: 'garments', label: 'Garments', icon: '👗', color: '#9333ea' },
    { key: 'hardware', label: 'Hardware', icon: '🔨', color: '#d97706' },
  ];

  return (
    <div className={`flex items-center gap-1 bg-slate-800/90 border border-slate-700/80 p-1 rounded-xl shadow-inner ${className}`}>
      <div className="flex items-center gap-1 px-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
        <Sparkles className="w-3 h-3 text-amber-400" />
        <span className="hidden xl:inline">Business Layout:</span>
      </div>
      <div className="flex items-center gap-1">
        {sectors.map((sec) => {
          const isActive = tenant.sector === sec.key;
          return (
            <button
              key={sec.key}
              type="button"
              onClick={() => handleSelectSector(sec.key)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                isActive
                  ? 'bg-white text-slate-900 shadow-md scale-100'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
              title={`Switch POS layout & theme to ${sec.label}`}
            >
              <span>{sec.icon}</span>
              <span className="whitespace-nowrap">{sec.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
