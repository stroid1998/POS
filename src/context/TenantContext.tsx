import React, { createContext, useContext, useEffect, useState } from 'react';
import { TenantConfig, DEFAULT_TENANT, SEED_TENANTS } from '../types/tenant';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getActiveTenantId, setActiveTenantId } from '../lib/tenantStorage';
import { saveStoreSettings } from '../lib/settings';

const LOCAL_TENANTS_KEY = 'saas_all_tenants';

interface TenantContextType {
  tenant: TenantConfig;
  allTenants: TenantConfig[];
  isLoading: boolean;
  switchTenant: (tenantId: string) => void;
  saveTenant: (tenant: TenantConfig) => Promise<void>;
  createTenant: (newTenant: Omit<TenantConfig, 'id' | 'created_at' | 'updated_at'>) => Promise<TenantConfig>;
  deleteTenant: (tenantId: string) => Promise<void>;
  refreshTenants: () => Promise<void>;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allTenants, setAllTenants] = useState<TenantConfig[]>([DEFAULT_TENANT]);
  const [activeTenant, setActiveTenant] = useState<TenantConfig>(DEFAULT_TENANT);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Apply theme dynamically to HTML CSS variables
  const applyTheme = (t: TenantConfig) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.style.setProperty('--color-primary', t.theme.primary);
    root.style.setProperty('--color-primary-dark', t.theme.primary_dark);
    root.style.setProperty('--color-primary-light', t.theme.primary_light);
    root.style.setProperty('--color-accent', t.theme.accent);
    if (t.theme.sidebar_bg) {
      root.style.setProperty('--color-sidebar-bg', t.theme.sidebar_bg);
    }
    if (t.theme.sidebar_text) {
      root.style.setProperty('--color-sidebar-text', t.theme.sidebar_text);
    }
    document.title = `${t.business_name} - Strata Retail OS`;
  };

  // Load tenants from Supabase (or fallback to Local Storage)
  const loadTenants = async () => {
    setIsLoading(true);
    try {
      let loaded: TenantConfig[] = [];

      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('tenants')
          .select('*')
          .order('created_at', { ascending: true });

        if (!error && data && data.length > 0) {
          loaded = data.map((d: any) => ({
            ...d,
            theme: d.theme || DEFAULT_TENANT.theme,
            labels: d.labels || DEFAULT_TENANT.labels,
            features: d.features || DEFAULT_TENANT.features,
            store_settings: d.store_settings || DEFAULT_TENANT.store_settings,
            subscription_status: d.subscription_status || 'active',
            subscription_renews_at: d.subscription_renews_at || '2026-12-31',
            monthly_price: d.monthly_price ?? (d.plan === 'enterprise' ? 3999 : d.plan === 'pro' ? 1999 : 999),
            last_synced_at: d.last_synced_at || new Date().toISOString(),
          }));
        }
      }

      // If empty or offline, fallback to localStorage cache
      if (loaded.length === 0) {
        const saved = localStorage.getItem(LOCAL_TENANTS_KEY);
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            loaded = parsed.map((d: any) => ({
              ...d,
              subscription_status: d.subscription_status || 'active',
              subscription_renews_at: d.subscription_renews_at || '2026-12-31',
              monthly_price: d.monthly_price ?? (d.plan === 'enterprise' ? 3999 : d.plan === 'pro' ? 1999 : 999),
              last_synced_at: d.last_synced_at || new Date().toISOString(),
            }));
          } catch {
            loaded = [...SEED_TENANTS];
          }
        } else {
          loaded = [...SEED_TENANTS];
          localStorage.setItem(LOCAL_TENANTS_KEY, JSON.stringify(SEED_TENANTS));
        }
      }

      // Ensure full seed client portfolio is present for multi-tenant SaaS simulation
      if (loaded.length <= 1) {
        const existingIds = new Set(loaded.map((t) => t.id));
        const merged = [...loaded, ...SEED_TENANTS.filter((s) => !existingIds.has(s.id))];
        loaded = merged;
        localStorage.setItem(LOCAL_TENANTS_KEY, JSON.stringify(merged));
      }

      setAllTenants(loaded);

      // Determine active tenant
      const activeId = getActiveTenantId();
      const userRole = localStorage.getItem('kanwar_demo_role');

      // STRICT ISOLATION GUARD:
      // If the active session is a retail customer (owner, manager, cashier, field) or unauthenticated,
      // the store MUST ALWAYS default to Kanwar Enterprises (DEFAULT_TENANT).
      // Only platform Super Admins impersonating another store in /admin/tenants can view other tenants.
      const isSuperAdmin = userRole === 'super_admin';
      const targetId = isSuperAdmin ? activeId : DEFAULT_TENANT.id;

      if (!isSuperAdmin && activeId !== DEFAULT_TENANT.id) {
        setActiveTenantId(DEFAULT_TENANT.id);
      }

      const current = loaded.find((t) => t.id === targetId) || DEFAULT_TENANT;
      setActiveTenant(current);
      applyTheme(current);
      if (current.store_settings) {
        saveStoreSettings(current.store_settings);
      }
    } catch (err) {
      console.warn('Error loading tenants, using default fallback:', err);
      setActiveTenant(DEFAULT_TENANT);
      applyTheme(DEFAULT_TENANT);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTenants();
  }, []);

  // Switch Active Tenant
  const switchTenant = (tenantId: string) => {
    const target = allTenants.find((t) => t.id === tenantId);
    if (target) {
      setActiveTenantId(target.id);
      setActiveTenant(target);
      applyTheme(target);
      if (target.store_settings) {
        saveStoreSettings(target.store_settings);
      }
    }
  };

  // Save / Update Tenant
  const saveTenant = async (updated: TenantConfig) => {
    try {
      if (isSupabaseConfigured) {
        await supabase
          .from('tenants')
          .upsert({
            id: updated.id,
            slug: updated.slug,
            business_name: updated.business_name,
            tagline: updated.tagline,
            sector: updated.sector,
            logo_url: updated.logo_url,
            theme: updated.theme,
            labels: updated.labels,
            features: updated.features,
            store_settings: updated.store_settings,
            plan: updated.plan,
            is_active: updated.is_active,
            subscription_status: updated.subscription_status,
            subscription_renews_at: updated.subscription_renews_at,
            monthly_price: updated.monthly_price,
            last_synced_at: updated.last_synced_at,
            updated_at: new Date().toISOString(),
          });
      }

      const nextList = allTenants.map((t) => (t.id === updated.id ? updated : t));
      setAllTenants(nextList);
      localStorage.setItem(LOCAL_TENANTS_KEY, JSON.stringify(nextList));

      if (activeTenant.id === updated.id) {
        setActiveTenant(updated);
        applyTheme(updated);
        if (updated.store_settings) {
          saveStoreSettings(updated.store_settings);
        }
      }
    } catch (err) {
      console.error('Failed to update tenant:', err);
      throw err;
    }
  };

  // Create New Tenant
  const createTenant = async (
    newTenantData: Omit<TenantConfig, 'id' | 'created_at' | 'updated_at'>
  ): Promise<TenantConfig> => {
    const newId = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : 'tenant-' + Date.now();

    const created: TenantConfig = {
      ...newTenantData,
      id: newId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      await supabase.from('tenants').insert({
        id: created.id,
        slug: created.slug,
        business_name: created.business_name,
        tagline: created.tagline,
        sector: created.sector,
        logo_url: created.logo_url,
        theme: created.theme,
        labels: created.labels,
        features: created.features,
        store_settings: created.store_settings,
        plan: created.plan,
        is_active: created.is_active,
        subscription_status: created.subscription_status,
        subscription_renews_at: created.subscription_renews_at,
        monthly_price: created.monthly_price,
        last_synced_at: created.last_synced_at,
      });
    }

    const nextList = [...allTenants, created];
    setAllTenants(nextList);
    localStorage.setItem(LOCAL_TENANTS_KEY, JSON.stringify(nextList));

    return created;
  };

  // Delete / Archive Tenant
  const deleteTenant = async (tenantId: string) => {
    if (tenantId === DEFAULT_TENANT.id) {
      throw new Error('The primary default template cannot be deleted.');
    }

    if (isSupabaseConfigured) {
      await supabase.from('tenants').delete().eq('id', tenantId);
    }

    const nextList = allTenants.filter((t) => t.id !== tenantId);
    setAllTenants(nextList);
    localStorage.setItem(LOCAL_TENANTS_KEY, JSON.stringify(nextList));

    if (activeTenant.id === tenantId) {
      const fallback = nextList[0] || DEFAULT_TENANT;
      switchTenant(fallback.id);
    }
  };

  return (
    <TenantContext.Provider
      value={{
        tenant: activeTenant,
        allTenants,
        isLoading,
        switchTenant,
        saveTenant,
        createTenant,
        deleteTenant,
        refreshTenants: loadTenants,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = (): TenantContextType => {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};
