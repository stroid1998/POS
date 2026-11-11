import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTenant } from '../../context/TenantContext';
import { TenantConfig, TenantSector, SubscriptionStatus, PosLayoutPreset, DEFAULT_TENANT } from '../../types/tenant';
import { UserRole } from '../../types/database';
import { ProvisionCredentialsModal } from '../../components/admin/ProvisionCredentialsModal';
import { SECTOR_TEMPLATES } from '../../config/sectorTemplates';
import {
  Plus,
  Store,
  ExternalLink,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Sparkles,
  Search,
  Sliders,
  Palette,
  Check,
  Building,
  CreditCard,
  Layers,
  Phone,
  Zap,
  MessageSquare,
  Activity,
  Radio,
  Calendar,
  Users,
  Shield,
  Key,
  X,
} from 'lucide-react';
import { parseAndValidateGstin } from '../../services/gstLookupService';
import { generateSaaSInvoiceWhatsAppUrl } from '../../services/saasPlatformService';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAdminTheme } from '../../context/AdminThemeContext';
import { cn } from '../../lib/utils';

const COLOR_PRESETS = [
  { name: 'Agri Green', hex: '#16a34a', dark: '#15803d', light: '#dcfce7', accent: '#0e525b', sidebar: '#0f172a' },
  { name: 'Retail Blue', hex: '#2563eb', dark: '#1d4ed8', light: '#dbeafe', accent: '#0f172a', sidebar: '#0f172a' },
  { name: 'Pharmacy Cyan', hex: '#0891b2', dark: '#0e7490', light: '#cffafe', accent: '#be123c', sidebar: '#082f49' },
  { name: 'Fashion Purple', hex: '#9333ea', dark: '#7e22ce', light: '#f3e8ff', accent: '#ec4899', sidebar: '#2e1065' },
  { name: 'Hardware Amber', hex: '#d97706', dark: '#b45309', light: '#fef3c7', accent: '#334155', sidebar: '#1c1917' },
  { name: 'Electronics Orange', hex: '#ea580c', dark: '#c2410c', light: '#ffedd5', accent: '#1e293b', sidebar: '#0f172a' },
  { name: 'Rose Red', hex: '#e11d48', dark: '#be123c', light: '#ffe4e6', accent: '#f59e0b', sidebar: '#4c0519' },
  { name: 'Slate Dark', hex: '#334155', dark: '#1e293b', light: '#f1f5f9', accent: '#3b82f6', sidebar: '#020617' },
];

const SUBSCRIPTION_STATUS_CONFIG: Record<
  SubscriptionStatus,
  { label: string; bg: string; text: string; border: string; dot: string }
> = {
  active: {
    label: 'Active',
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-400',
    border: 'border-emerald-500/30',
    dot: 'bg-emerald-400',
  },
  expiring_soon: {
    label: 'Expiring Soon',
    bg: 'bg-amber-500/15',
    text: 'text-amber-400',
    border: 'border-amber-500/30',
    dot: 'bg-amber-400',
  },
  grace_period: {
    label: 'Overdue (Grace)',
    bg: 'bg-rose-500/15',
    text: 'text-rose-400',
    border: 'border-rose-500/30',
    dot: 'bg-rose-400',
  },
  trial: {
    label: '14-Day Trial',
    bg: 'bg-sky-500/15',
    text: 'text-sky-400',
    border: 'border-sky-500/30',
    dot: 'bg-sky-400',
  },
  suspended: {
    label: 'Suspended',
    bg: 'bg-red-950/80',
    text: 'text-rose-400',
    border: 'border-rose-800',
    dot: 'bg-rose-600',
  },
};

type ModalTab = 'BASIC' | 'THEME' | 'REGULATORY' | 'PRINT' | 'BANKING' | 'MODULES';

export const AdminTenantsPage: React.FC = () => {
  const { tenant: currentActiveTenant, allTenants, switchTenant, createTenant, saveTenant, deleteTenant } = useTenant();
  const { isDark } = useAdminTheme();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState<ModalTab>('BASIC');
  const [editingTenant, setEditingTenant] = useState<TenantConfig | null>(null);
  const [quickGstInput, setQuickGstInput] = useState('');
  const [gstFeedback, setGstFeedback] = useState<string | null>(null);
  const [showAdvancedColors, setShowAdvancedColors] = useState(false);

  // Deep Form State
  const [formData, setFormData] = useState({
    business_name: '',
    tagline: '',
    slug: '',
    sector: 'general' as TenantSector,
    contact_person: '',
    // Theme Colors & Layout Architecture
    primaryColor: '#2563eb',
    primaryDark: '#1d4ed8',
    primaryLight: '#dbeafe',
    accentColor: '#0f172a',
    sidebarBg: '#0f172a',
    sidebarText: '#f8fafc',
    loginBg: '#020617',
    layout_preset: 'speed_counter' as PosLayoutPreset,
    card_radius: 'md' as 'sm' | 'md' | 'lg' | 'xl' | '2xl',
    surface_tone: 'slate' as 'slate' | 'zinc' | 'stone' | 'neutral',
    // Terminology
    customerLabel: 'Customer',
    ledgerLabel: 'Credit Book',
    productLabel: 'Products & Stock',
    posLabel: 'Billing Counter',
    // Contact & Location
    address: '',
    phone: '',
    email: '',
    state: 'Himachal Pradesh',
    state_code: '02',
    pincode: '',
    // Tax & Regulatory
    gstin: '',
    pan_no: '',
    fssai_license: '',
    drug_license: '',
    pesticide_license: '',
    license_no: '',
    // Printing & Billing
    invoice_prefix: 'INV/25-26',
    default_paper_width: '80mm' as '80mm' | '58mm',
    default_invoice_format: 'bill_of_supply' as 'bill_of_supply' | 'thermal',
    custom_receipt_header: '',
    custom_receipt_footer: '',
    terms_and_conditions: 'Thanks for doing business with us!',
    // Banking
    bank_name: '',
    bank_account_no: '',
    bank_ifsc: '',
    bank_account_holder: '',
    upi_vpa: '',
    // Quotas, Plan & SaaS Subscription
    plan: 'starter' as 'starter' | 'pro' | 'enterprise',
    subscription_status: 'active' as SubscriptionStatus,
    subscription_renews_at: '2026-12-31',
    monthly_price: 1999,
    max_products: 1000,
    max_staff: 3,
    max_monthly_bills: 2000,
    max_monthly_ai_scans: 100,
    features: { ...SECTOR_TEMPLATES.general.features },
  });

  // Fleet Health Stats
  const totalMrr = allTenants.reduce((sum, t) => {
    const price = t.monthly_price ?? (t.plan === 'enterprise' ? 3999 : t.plan === 'pro' ? 1999 : 999);
    return sum + (t.is_active ? price : 0);
  }, 0);

  const activeCount = allTenants.filter(
    (t) => (t.subscription_status === 'active' || !t.subscription_status) && t.is_active
  ).length;

  const overdueCount = allTenants.filter(
    (t) => t.subscription_status === 'grace_period' || t.subscription_status === 'expiring_soon'
  ).length;

  const filteredTenants = allTenants.filter((t) => {
    const matchesSearch =
      t.business_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.sector.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.store_settings.phone && t.store_settings.phone.includes(searchQuery));
    const matchesSector = sectorFilter === 'ALL' || t.sector === sectorFilter;
    return matchesSearch && matchesSector;
  });

  const handleOpenNewModal = () => {
    setEditingTenant(null);
    setActiveModalTab('BASIC');
    const defaultSector = SECTOR_TEMPLATES.general;
    setFormData({
      business_name: '',
      tagline: 'Modern POS & Retail ERP',
      slug: '',
      sector: 'general',
      contact_person: '',
      primaryColor: defaultSector.theme.primary,
      primaryDark: defaultSector.theme.primary_dark,
      primaryLight: defaultSector.theme.primary_light,
      accentColor: defaultSector.theme.accent || '#0f172a',
      sidebarBg: defaultSector.theme.sidebar_bg || '#0f172a',
      sidebarText: defaultSector.theme.sidebar_text || '#f8fafc',
      loginBg: defaultSector.theme.login_bg || '#020617',
      layout_preset: defaultSector.theme.layout_preset || 'speed_counter',
      card_radius: defaultSector.theme.card_radius || 'md',
      surface_tone: defaultSector.theme.surface_tone || 'slate',
      customerLabel: defaultSector.labels.customer,
      ledgerLabel: defaultSector.labels.ledger,
      productLabel: defaultSector.labels.product,
      posLabel: defaultSector.labels.pos,
      address: '',
      phone: '',
      email: '',
      state: 'Himachal Pradesh',
      state_code: '02',
      pincode: '',
      gstin: '',
      pan_no: '',
      fssai_license: '',
      drug_license: '',
      pesticide_license: '',
      license_no: '',
      invoice_prefix: 'INV/25-26',
      default_paper_width: '80mm',
      default_invoice_format: 'bill_of_supply',
      custom_receipt_header: 'Welcome to our store!',
      custom_receipt_footer: 'Please check items before leaving. Goods once sold cannot be returned without receipt.',
      terms_and_conditions: 'Thanks for doing business with us!',
      bank_name: '',
      bank_account_no: '',
      bank_ifsc: '',
      bank_account_holder: '',
      upi_vpa: '',
      plan: 'starter',
      subscription_status: 'active',
      subscription_renews_at: '2026-12-31',
      monthly_price: 999,
      max_products: 1000,
      max_staff: 3,
      max_monthly_bills: 2000,
      max_monthly_ai_scans: 100,
      features: { ...defaultSector.features },
    });
    setQuickGstInput('');
    setGstFeedback(null);
    setIsModalOpen(true);
  };

  const handleApplyQuickGstin = () => {
    const res = parseAndValidateGstin(quickGstInput);
    if (!res.isValid) {
      setGstFeedback(res.error || 'Invalid 15-digit GSTIN');
      return;
    }

    setFormData((prev) => ({
      ...prev,
      gstin: res.gstin,
      pan_no: res.pan,
      state: res.stateName,
      state_code: res.stateCode,
      invoice_prefix: res.suggestedInvoicePrefix,
      slug: prev.slug || res.pan.toLowerCase(),
    }));

    setGstFeedback(`✅ GSTIN Validated! State: ${res.stateName} (${res.stateCode}), PAN: ${res.pan}, Prefix: ${res.suggestedInvoicePrefix}`);
    setTimeout(() => setGstFeedback(null), 5000);
  };

  const handleOpenEditModal = (t: TenantConfig) => {
    setEditingTenant(t);
    setActiveModalTab('BASIC');
    setFormData({
      business_name: t.business_name,
      tagline: t.tagline,
      slug: t.slug,
      sector: t.sector,
      contact_person: t.contact_person || '',
      primaryColor: t.theme.primary,
      primaryDark: t.theme.primary_dark,
      primaryLight: t.theme.primary_light,
      accentColor: t.theme.accent || '#0f172a',
      sidebarBg: t.theme.sidebar_bg || '#0f172a',
      sidebarText: t.theme.sidebar_text || '#f8fafc',
      loginBg: t.theme.login_bg || '#020617',
      layout_preset: t.theme.layout_preset || 'speed_counter',
      card_radius: t.theme.card_radius || 'md',
      surface_tone: t.theme.surface_tone || 'slate',
      customerLabel: t.labels.customer,
      ledgerLabel: t.labels.ledger,
      productLabel: t.labels.product,
      posLabel: t.labels.pos,
      address: t.store_settings.address || '',
      phone: t.store_settings.phone || '',
      email: t.store_settings.email || '',
      state: t.store_settings.state || 'Himachal Pradesh',
      state_code: t.store_settings.state_code || '02',
      pincode: t.store_settings.pincode || '',
      gstin: t.store_settings.gstin || '',
      pan_no: t.store_settings.pan_no || '',
      fssai_license: t.store_settings.fssai_license || '',
      drug_license: t.store_settings.drug_license || '',
      pesticide_license: t.store_settings.pesticide_license || '',
      license_no: t.store_settings.license_no || '',
      invoice_prefix: t.store_settings.invoice_prefix || 'INV/25-26',
      default_paper_width: t.store_settings.default_paper_width || '80mm',
      default_invoice_format: t.store_settings.default_invoice_format || 'bill_of_supply',
      custom_receipt_header: t.store_settings.custom_receipt_header || '',
      custom_receipt_footer: t.store_settings.custom_receipt_footer || '',
      terms_and_conditions: t.store_settings.terms_and_conditions || 'Thanks for doing business with us!',
      bank_name: t.store_settings.bank_name || '',
      bank_account_no: t.store_settings.bank_account_no || '',
      bank_ifsc: t.store_settings.bank_ifsc || '',
      bank_account_holder: t.store_settings.bank_account_holder || '',
      upi_vpa: t.store_settings.upi_vpa || '',
      plan: t.plan || 'starter',
      subscription_status: t.subscription_status || 'active',
      subscription_renews_at: t.subscription_renews_at || '2026-12-31',
      monthly_price: t.monthly_price ?? (t.plan === 'enterprise' ? 3999 : t.plan === 'pro' ? 1999 : 999),
      max_products: t.quota_limits?.max_products || 2000,
      max_staff: t.quota_limits?.max_staff || 5,
      max_monthly_bills: t.quota_limits?.max_monthly_bills || 5000,
      max_monthly_ai_scans: t.quota_limits?.max_monthly_ai_scans ?? 100,
      features: { ...t.features },
    });
    setIsModalOpen(true);
  };

  const handleUpdateSubscriptionStatus = async (
    t: TenantConfig,
    newStatus: SubscriptionStatus
  ) => {
    await saveTenant({
      ...t,
      subscription_status: newStatus,
    });
  };

  const handleSectorChange = (sector: TenantSector) => {
    const template = SECTOR_TEMPLATES[sector];
    setFormData((prev) => ({
      ...prev,
      sector,
      primaryColor: template.theme.primary,
      primaryDark: template.theme.primary_dark,
      primaryLight: template.theme.primary_light,
      accentColor: template.theme.accent || '#0f172a',
      sidebarBg: template.theme.sidebar_bg || '#0f172a',
      sidebarText: template.theme.sidebar_text || '#f8fafc',
      loginBg: template.theme.login_bg || '#020617',
      layout_preset: template.theme.layout_preset || 'speed_counter',
      card_radius: template.theme.card_radius || 'md',
      surface_tone: template.theme.surface_tone || 'slate',
      customerLabel: template.labels.customer,
      ledgerLabel: template.labels.ledger,
      productLabel: template.labels.product,
      posLabel: template.labels.pos,
      features: { ...template.features },
    }));
  };

  const handleColorPresetSelect = (preset: typeof COLOR_PRESETS[0]) => {
    setFormData((prev) => ({
      ...prev,
      primaryColor: preset.hex,
      primaryDark: preset.dark,
      primaryLight: preset.light,
      accentColor: preset.accent,
      sidebarBg: preset.sidebar,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.business_name.trim()) return;

    const slug =
      formData.slug.trim() ||
      formData.business_name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .slice(0, 20);

    const tenantPayload = {
      slug,
      business_name: formData.business_name.trim(),
      tagline: formData.tagline.trim(),
      sector: formData.sector,
      contact_person: formData.contact_person.trim(),
      theme: {
        primary: formData.primaryColor,
        primary_dark: formData.primaryDark,
        primary_light: formData.primaryLight,
        accent: formData.accentColor,
        sidebar_bg: formData.sidebarBg,
        sidebar_text: formData.sidebarText,
        login_bg: formData.loginBg,
        layout_preset: formData.layout_preset,
        card_radius: formData.card_radius,
        surface_tone: formData.surface_tone,
      },
      labels: {
        customer: formData.customerLabel,
        ledger: formData.ledgerLabel,
        product: formData.productLabel,
        pos: formData.posLabel,
      },
      features: formData.features,
      quota_limits: {
        max_products: Number(formData.max_products) || 1000,
        max_staff: Number(formData.max_staff) || 3,
        max_monthly_bills: Number(formData.max_monthly_bills) || 2000,
        max_monthly_ai_scans: Number((formData as any).max_monthly_ai_scans) || 100,
        max_storage_mb: 1024,
      },
      store_settings: {
        ...DEFAULT_TENANT.store_settings,
        store_name: formData.business_name.trim(),
        tagline: formData.tagline.trim(),
        address: formData.address.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        state: formData.state.trim(),
        state_code: formData.state_code.trim(),
        pincode: formData.pincode.trim(),
        gstin: formData.gstin.trim(),
        pan_no: formData.pan_no.trim(),
        fssai_license: formData.fssai_license.trim(),
        drug_license: formData.drug_license.trim(),
        pesticide_license: formData.pesticide_license.trim(),
        license_no: formData.license_no.trim() || formData.pesticide_license.trim() || formData.drug_license.trim() || formData.fssai_license.trim(),
        invoice_prefix: formData.invoice_prefix.trim() || 'INV/25-26',
        default_paper_width: formData.default_paper_width,
        default_invoice_format: formData.default_invoice_format,
        custom_receipt_header: formData.custom_receipt_header.trim(),
        custom_receipt_footer: formData.custom_receipt_footer.trim(),
        terms_and_conditions: formData.terms_and_conditions.trim(),
        bank_name: formData.bank_name.trim(),
        bank_account_no: formData.bank_account_no.trim(),
        bank_ifsc: formData.bank_ifsc.trim(),
        bank_account_holder: formData.bank_account_holder.trim(),
        upi_vpa: formData.upi_vpa.trim(),
      },
      plan: formData.plan,
      is_active: true,
      subscription_status: formData.subscription_status,
      subscription_renews_at: formData.subscription_renews_at,
      monthly_price: Number(formData.monthly_price) || (formData.plan === 'enterprise' ? 3999 : formData.plan === 'pro' ? 1999 : 999),
    };

    if (editingTenant) {
      await saveTenant({
        ...editingTenant,
        ...tenantPayload,
      });
    } else {
      await createTenant(tenantPayload);
    }

    setIsModalOpen(false);
  };

  const handleDelete = async (t: TenantConfig) => {
    if (confirm(`Are you sure you want to delete client account "${t.business_name}"?`)) {
      try {
        await deleteTenant(t.id);
      } catch (err: any) {
        alert(err.message || 'Cannot delete default template');
      }
    }
  };

  const handleToggleStatus = async (t: TenantConfig) => {
    await saveTenant({
      ...t,
      is_active: !t.is_active,
    });
  };

  const [demoModalTenant, setDemoModalTenant] = useState<TenantConfig | null>(null);
  const [provisionModalTenant, setProvisionModalTenant] = useState<TenantConfig | null>(null);

  const handleLaunchDemoShowcase = (targetTenant: TenantConfig, targetRole: UserRole, targetPath: string = '/pos') => {
    switchTenant(targetTenant.id);
    localStorage.setItem('kanwar_demo_mode', 'true');
    localStorage.setItem('kanwar_demo_role', targetRole);
    localStorage.setItem('saas_active_tenant_id', targetTenant.id);
    window.open(`${window.location.origin}${targetPath}?tenant=${targetTenant.id}`, '_blank');
  };

  const handleLaunchStoreNewTab = (tenantId: string, path: string = '/pos') => {
    switchTenant(tenantId);
    localStorage.setItem('kanwar_demo_mode', 'true');
    localStorage.setItem('kanwar_demo_role', 'owner');
    localStorage.setItem('saas_active_tenant_id', tenantId);
    window.open(`${window.location.origin}${path}?tenant=${tenantId}`, '_blank');
  };

  return (
    <div
      className={cn(
        'p-4 sm:p-6 lg:p-8 space-y-6 min-h-screen transition-colors duration-200',
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      )}
    >
      {/* Page Header */}
      <div
        className={cn(
          'flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b transition-colors',
          isDark ? 'border-slate-800' : 'border-slate-200'
        )}
      >
        <div>
          <h1 className={cn('text-2xl font-black tracking-tight flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
            Client Store Accounts
            <span className="text-xs bg-amber-500/10 text-amber-500 border border-amber-500/30 font-mono font-bold px-2 py-0.5 rounded-full">
              {allTenants.length} TENANTS
            </span>
          </h1>
          <p className={cn('text-xs mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Manage customized white-label storefronts, domain branding, multi-color themes, and regulatory licenses
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleOpenNewModal}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 border-transparent flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add New Customer Store</span>
        </Button>
      </div>

      {/* Fleet SaaS Health Radar Stats Banner */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div
          className={cn(
            'border rounded-2xl p-4 flex items-center justify-between transition-colors',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <div>
            <p className={cn('text-[11px] font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Fleet Stores
            </p>
            <p className={cn('text-2xl font-black mt-0.5', isDark ? 'text-white' : 'text-slate-900')}>
              {allTenants.length}
            </p>
            <p className="text-[10px] text-emerald-500 flex items-center gap-1 mt-1 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              100% Isolated Dexie DB
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <Store className="w-5 h-5" />
          </div>
        </div>

        <div
          className={cn(
            'border rounded-2xl p-4 flex items-center justify-between transition-colors',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <div>
            <p className={cn('text-[11px] font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Monthly SaaS MRR
            </p>
            <p className="text-2xl font-black text-emerald-500 mt-0.5">
              ₹{totalMrr.toLocaleString('en-IN')}
            </p>
            <p className={cn('text-[10px] mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Active Billing Contracts
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        <div
          className={cn(
            'border rounded-2xl p-4 flex items-center justify-between transition-colors',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <div>
            <p className={cn('text-[11px] font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Active vs Overdue
            </p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className={cn('text-2xl font-black', isDark ? 'text-white' : 'text-slate-900')}>
                {activeCount}
              </span>
              <span className="text-xs text-slate-500 font-bold">active</span>
              {overdueCount > 0 && (
                <span className="text-xs text-rose-500 font-black bg-rose-500/15 px-1.5 py-0.5 rounded border border-rose-500/30">
                  {overdueCount} due
                </span>
              )}
            </div>
            <p className={cn('text-[10px] mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
              {overdueCount > 0 ? 'Collect via 1-Tap UPI WhatsApp' : 'All subscriptions current'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div
          className={cn(
            'border rounded-2xl p-4 flex items-center justify-between transition-colors',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <div>
            <p className={cn('text-[11px] font-bold uppercase tracking-wider', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Control Hub
            </p>
            <div className="flex items-center gap-1.5 mt-1.5">
              <button
                type="button"
                onClick={() => navigate('/admin/broadcasts')}
                className="px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-amber-300 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                title="Send Flash Announcement to in-store tickers"
              >
                <Radio className="w-3 h-3" />
                <span>Ticker</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/catalog')}
                className="px-2 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-600 dark:text-sky-300 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                title="Broadcast master SKUs & GST rates to all stores"
              >
                <Layers className="w-3 h-3" />
                <span>Catalog</span>
              </button>
            </div>
            <p className={cn('text-[10px] mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>Fleet Push & Broadcasts</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-500 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div
          className={cn(
            'flex-1 flex items-center gap-3 border px-3 py-2 rounded-xl w-full transition-colors',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Search stores by business name, slug, phone, or sector..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn(
              'w-full bg-transparent border-none text-xs focus:outline-hidden',
              isDark ? 'text-white placeholder:text-slate-500' : 'text-slate-900 placeholder:text-slate-400'
            )}
          />
        </div>

        {/* Sector Quick Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setSectorFilter('ALL')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer',
              sectorFilter === 'ALL'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : isDark
                ? 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 shadow-xs'
            )}
          >
            All Sectors
          </button>
          {Object.keys(SECTOR_TEMPLATES).map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSectorFilter(sec)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap capitalize transition-colors cursor-pointer',
                sectorFilter === sec
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : isDark
                  ? 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 shadow-xs'
              )}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      {/* Store Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTenants.map((t) => {
          const isCurrentlyActive = currentActiveTenant.id === t.id;
          const enabledCount = Object.values(t.features).filter(Boolean).length;

          return (
            <div
              key={t.id}
              className={cn(
                'border rounded-2xl p-5 flex flex-col justify-between transition-all',
                isCurrentlyActive
                  ? 'border-amber-500 shadow-xl shadow-amber-500/10 ring-1 ring-amber-500/30'
                  : isDark
                  ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
              )}
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-md font-bold text-base shrink-0"
                      style={{ backgroundColor: t.theme.primary }}
                    >
                      <Store className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className={cn('font-extrabold text-sm truncate flex items-center gap-1.5', isDark ? 'text-white' : 'text-slate-900')}>
                        {t.business_name}
                        {isCurrentlyActive && (
                          <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 font-mono font-bold px-1.5 py-0.2 rounded">
                            ACTIVE
                          </span>
                        )}
                      </h3>
                      <p className={cn('text-[11px] capitalize truncate', isDark ? 'text-slate-400' : 'text-slate-500')}>
                        {t.sector} • <span className="font-mono text-slate-400">{t.slug}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(t)}
                    title={t.is_active ? 'Account Active (Click to Pause)' : 'Account Suspended (Click to Activate)'}
                    className="cursor-pointer shrink-0"
                  >
                    {t.is_active ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-500" />
                    )}
                  </button>
                </div>

                {/* Client Account Details Box */}
                <div
                  className={cn(
                    'space-y-1.5 text-xs p-3 rounded-xl border transition-colors',
                    isDark ? 'bg-slate-950/70 border-slate-800/80 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                  )}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Users className="w-3 h-3 text-sky-500" /> Account Owner:
                    </span>
                    <span className={cn('font-semibold', isDark ? 'text-white' : 'text-slate-900')}>
                      {t.contact_person || 'Proprietor'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-emerald-500" /> WhatsApp / Phone:
                    </span>
                    <span className={cn('font-mono', isDark ? 'text-slate-200' : 'text-slate-800')}>{t.store_settings.phone || 'None'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Building className="w-3 h-3 text-amber-500" /> Location:
                    </span>
                    <span className={cn('truncate max-w-[170px] text-right', isDark ? 'text-slate-200' : 'text-slate-800')}>
                      {t.store_settings.state || 'India'} {t.store_settings.pincode ? `(${t.store_settings.pincode})` : ''}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Sliders className="w-3 h-3 text-sky-400" /> POS Layout Mode:
                    </span>
                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
                      {t.theme.layout_preset || 'speed_counter'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Layers className="w-3 h-3 text-purple-500" /> Plan Resource Quotas:
                    </span>
                    <span className={cn('font-mono text-[11px]', isDark ? 'text-slate-300' : 'text-slate-600')}>
                      {(t.quota_limits?.max_products || 1000).toLocaleString('en-IN')} SKUs • {t.quota_limits?.max_staff || 3} Staff
                    </span>
                  </div>
                  <div className={cn('flex justify-between items-center pt-0.5 border-t', isDark ? 'border-slate-800/60' : 'border-slate-200')}>
                    <span className="text-slate-400 flex items-center gap-1">
                      <Shield className="w-3 h-3 text-emerald-500" /> Active Modules:
                    </span>
                    <span className="font-semibold text-emerald-500 font-mono">
                      {enabledCount} / {Object.keys(t.features).length} ERP Modules
                    </span>
                  </div>
                </div>

                {/* SaaS Subscription Health Radar & WhatsApp Bill Box */}
                {(() => {
                  const statusKey = t.subscription_status || 'active';
                  const statusConfig = SUBSCRIPTION_STATUS_CONFIG[statusKey] || SUBSCRIPTION_STATUS_CONFIG.active;
                  const price = t.monthly_price ?? (t.plan === 'enterprise' ? 3999 : t.plan === 'pro' ? 1999 : 999);
                  const formattedPrice = `₹${price.toLocaleString('en-IN')}/mo`;
                  const renewsFormatted = t.subscription_renews_at
                    ? new Date(t.subscription_renews_at).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '31 Dec 2026';

                  return (
                    <div
                      className={cn(
                        'border rounded-xl p-3 space-y-2 transition-colors',
                        isDark ? 'bg-slate-950/90 border-slate-800/90' : 'bg-slate-50 border-slate-200'
                      )}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-bold flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${statusConfig.dot} ${statusKey === 'active' ? 'animate-pulse' : ''}`} />
                          <span className="text-[11px] uppercase tracking-wider text-slate-400">SaaS Health</span>
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] font-mono font-bold uppercase text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">
                            {t.plan}
                          </span>
                          <span className={cn('font-extrabold text-xs font-mono', isDark ? 'text-white' : 'text-slate-900')}>
                            {formattedPrice}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 shrink-0 ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}>
                            <span>{statusConfig.label}</span>
                          </span>
                          <span className="text-[10px] text-slate-400 truncate flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-500 shrink-0" />
                            {renewsFormatted}
                          </span>
                        </div>

                        {/* Quick Status Select */}
                        <select
                          value={statusKey}
                          onChange={(e) => handleUpdateSubscriptionStatus(t, e.target.value as SubscriptionStatus)}
                          className="bg-slate-900 border border-slate-700 text-[10px] font-mono text-slate-300 rounded px-1.5 py-0.5 focus:outline-hidden focus:border-amber-400 cursor-pointer shrink-0"
                          title="Change subscription status"
                        >
                          <option value="active">Active</option>
                          <option value="expiring_soon">Expiring Soon</option>
                          <option value="grace_period">Grace Period</option>
                          <option value="trial">14d Trial</option>
                          <option value="suspended">Suspended</option>
                        </select>
                      </div>

                      {/* 1-Click WhatsApp SaaS Billing Collection Button */}
                      {t.store_settings?.phone ? (
                        <a
                          href={generateSaaSInvoiceWhatsAppUrl(t)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full mt-1.5 py-1.5 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                          title={`Send WhatsApp SaaS invoice to ${t.store_settings.phone} with 1-Tap UPI Deep Link to Platform`}
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                          <span>WhatsApp SaaS Bill ({formattedPrice})</span>
                        </a>
                      ) : (
                        <div className="text-[10px] text-amber-400/80 bg-amber-500/10 px-2 py-1 rounded text-center">
                          ⚠️ Add store phone in customize to enable 1-Click WhatsApp billing
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Color Scheme Palette Preview */}
                <div className="flex items-center justify-between text-xs pt-1 px-1">
                  <span className="text-slate-400 text-[11px] flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5" /> Palette:
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400 font-mono">Primary:</span>
                    <div
                      className="w-4 h-4 rounded-full border border-white/20 shadow-xs"
                      style={{ backgroundColor: t.theme.primary }}
                      title={`Primary: ${t.theme.primary}`}
                    />
                    <span className="text-[10px] text-slate-400 font-mono ml-1">Accent:</span>
                    <div
                      className="w-4 h-4 rounded-full border border-white/20 shadow-xs"
                      style={{ backgroundColor: t.theme.accent }}
                      title={`Accent: ${t.theme.accent}`}
                    />
                  </div>
                </div>
              </div>

              {/* Primary Actions: Clean, Non-Overflowing Action Grid */}
              <div className="pt-3 mt-3 border-t border-slate-800 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleOpenEditModal(t)}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer py-2 rounded-xl"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>Manage Store</span>
                  </Button>

                  <button
                    type="button"
                    onClick={() => setProvisionModalTenant(t)}
                    className="w-full py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Generate and provision login credentials for store owner"
                  >
                    <Key className="w-3.5 h-3.5 text-emerald-400" />
                    <span>🔑 Credentials</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDemoModalTenant(t)}
                    className="flex-1 py-1.5 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Open interactive customer demo launcher"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>⚡ Demo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLaunchStoreNewTab(t.id, '/pos')}
                    className="flex-1 py-1.5 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Launch client's POS in support mode for troubleshooting"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
                    <span>Support</span>
                  </button>

                  {t.id !== DEFAULT_TENANT.id && (
                    <button
                      type="button"
                      onClick={() => handleDelete(t)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 border border-transparent hover:border-rose-900/50 transition-colors cursor-pointer shrink-0"
                      title="Delete Customer Store"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Advanced Customization Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full p-6 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white">
                    {editingTenant ? `Customize: ${editingTenant.business_name}` : 'Onboard New Customer Store'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Granular visual theming, business licenses, custom receipts, banking & plan quotas
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* 60-Second Fast GSTIN Autofill Wizard */}
            {!editingTenant && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>60-Second Quick GSTIN Onboarding</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Auto-resolves State, PAN & Fiscal Invoicing</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Paste 15-digit Indian GSTIN (e.g. 02AAAAA0000A1Z5)..."
                    value={quickGstInput}
                    onChange={(e) => setQuickGstInput(e.target.value.toUpperCase())}
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white font-mono placeholder:text-slate-500 uppercase focus:outline-hidden focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={handleApplyQuickGstin}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black transition-colors cursor-pointer shrink-0"
                  >
                    Auto-Fill Store
                  </button>
                </div>
                {gstFeedback && (
                  <p className="text-[11px] font-mono font-bold text-emerald-400 animate-in fade-in">
                    {gstFeedback}
                  </p>
                )}
              </div>
            )}

            {/* Modal Tabs Bar */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveModalTab('BASIC')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  activeModalTab === 'BASIC' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                1. Basic & Sector
              </button>
              <button
                type="button"
                onClick={() => setActiveModalTab('THEME')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  activeModalTab === 'THEME' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                2. Theme & Colors
              </button>
              <button
                type="button"
                onClick={() => setActiveModalTab('REGULATORY')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  activeModalTab === 'REGULATORY' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                3. Tax & Licenses
              </button>
              <button
                type="button"
                onClick={() => setActiveModalTab('PRINT')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  activeModalTab === 'PRINT' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                4. Bill & Receipts
              </button>
              <button
                type="button"
                onClick={() => setActiveModalTab('BANKING')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  activeModalTab === 'BANKING' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                5. Bank & UPI
              </button>
              <button
                type="button"
                onClick={() => setActiveModalTab('MODULES')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  activeModalTab === 'MODULES' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                6. Modules & Quotas
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* TAB 1: BASIC & SECTOR */}
              {activeModalTab === 'BASIC' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-amber-400" />
                      Select Business Sector (Auto-applies presets)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {Object.entries(SECTOR_TEMPLATES).map(([key, template]) => {
                        const isSelected = formData.sector === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handleSectorChange(key as TenantSector)}
                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-amber-500/10 border-amber-500 text-amber-300 font-bold'
                                : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs">{template.name.split('/')[0]}</span>
                              <span
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: template.theme.primary }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Business Name *</label>
                      <Input
                        type="text"
                        required
                        placeholder="e.g. Apex Chemist & Surgical"
                        value={formData.business_name}
                        onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Account Owner / Proprietor Name</label>
                      <Input
                        type="text"
                        placeholder="e.g. Dr. Vikram Sharma or R.S. Kanwar"
                        value={formData.contact_person}
                        onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Tagline / Subtitle</label>
                      <Input
                        type="text"
                        placeholder="e.g. Medicines & Healthcare Hub"
                        value={formData.tagline}
                        onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Store Contact Phone</label>
                      <Input
                        type="tel"
                        placeholder="e.g. 9816098765"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Business Email</label>
                      <Input
                        type="email"
                        placeholder="e.g. apex.chemist@gmail.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-300">Full Store Address</label>
                      <Input
                        type="text"
                        placeholder="e.g. Shop No 4, Civil Hospital Road, Theog, Shimla"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">URL Identifier / Slug</label>
                      <Input
                        type="text"
                        placeholder="e.g. apex-chemist"
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white font-mono text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">State & State Code</label>
                      <div className="grid grid-cols-3 gap-2">
                        <Input
                          type="text"
                          placeholder="Himachal"
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                          className="bg-slate-800 border-slate-700 text-white col-span-2 text-xs"
                        />
                        <Input
                          type="text"
                          placeholder="02"
                          value={formData.state_code}
                          onChange={(e) => setFormData({ ...formData, state_code: e.target.value })}
                          className="bg-slate-800 border-slate-700 text-white font-mono text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: THEME & COLOR BRANDING & LAYOUT ARCHITECTURE */}
              {activeModalTab === 'THEME' && (
                <div className="space-y-6">
                  {/* Layout Preset Selector */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5 text-amber-400" />
                        POS Operating Layout Architecture
                      </span>
                      <span className="text-[10px] text-slate-500 font-normal">Controls screen workflow & ergonomics</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {[
                        {
                          id: 'speed_counter',
                          title: 'Speed Barcode Counter',
                          desc: 'Rapid continuous scanner stream for Kirana, FMCG, Supermarkets',
                          badge: 'FMCG / Kirana',
                        },
                        {
                          id: 'agri_orchard',
                          title: 'Agri Orchard & Advisory',
                          desc: 'Live farmer ledger balances, spray calendar alerts & chemical active salts',
                          badge: 'Agro Retail',
                        },
                        {
                          id: 'batch_matrix',
                          title: 'Batch & Expiry Matrix',
                          desc: 'Chemist medicine strips, batch verification, generic substitutes & Rx',
                          badge: 'Pharmacy',
                        },
                        {
                          id: 'table_kot',
                          title: 'Table & KOT Terminal',
                          desc: 'Dine-in tables, room delivery, combo modifiers & kitchen printer route',
                          badge: 'Restaurant / Cafe',
                        },
                        {
                          id: 'variant_showcase',
                          title: 'Variant Style Matrix',
                          desc: 'Apparel size & color pills, seasonal offer banners, loyalty rewards',
                          badge: 'Clothing / Fashion',
                        },
                        {
                          id: 'imei_warranty',
                          title: 'Serial & IMEI Tracker',
                          desc: 'Dual-pane IMEI prompt on scan, warranty slips & device repair book',
                          badge: 'Electronics',
                        },
                        {
                          id: 'bulk_contractor',
                          title: 'Bulk & Contractor Dispatch',
                          desc: 'Tonnage/sq ft converter, builder site drop tags & weight calculation',
                          badge: 'Hardware & Spares',
                        },
                      ].map((layout) => {
                        const isSelected = formData.layout_preset === layout.id;
                        return (
                          <button
                            key={layout.id}
                            type="button"
                            onClick={() => setFormData({ ...formData, layout_preset: layout.id as PosLayoutPreset })}
                            className={`p-3 rounded-2xl border text-left transition-all cursor-pointer relative flex flex-col justify-between ${
                              isSelected
                                ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-400/50'
                                : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span className={`text-xs font-black ${isSelected ? 'text-amber-300' : 'text-white'}`}>
                                  {layout.title}
                                </span>
                                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                                  {layout.badge}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 leading-tight">
                                {layout.desc}
                              </p>
                            </div>
                            {isSelected && (
                              <div className="flex items-center gap-1 text-[10px] font-black text-amber-400 mt-2">
                                <Check className="w-3 h-3 stroke-[3]" /> Active Layout
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Visual Theme Palette Selector */}
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Palette className="w-3.5 h-3.5 text-amber-400" />
                        Choose Brand Color Palette
                      </span>
                      <span className="text-[10px] text-slate-500 font-normal">Sets primary buttons, badges, and POS header</span>
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {COLOR_PRESETS.map((preset) => {
                        const isSelected = formData.primaryColor.toLowerCase() === preset.hex.toLowerCase();
                        return (
                          <button
                            key={preset.hex}
                            type="button"
                            onClick={() => handleColorPresetSelect(preset)}
                            className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-slate-800 border-white text-white font-bold ring-2 ring-amber-400'
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="w-4 h-4 rounded-full border border-white/20"
                                style={{ backgroundColor: preset.hex }}
                              />
                              <span className="text-xs">{preset.name}</span>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Surface Tone & Card Radius */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-400">Card Radius Style</label>
                      <select
                        value={formData.card_radius}
                        onChange={(e) => setFormData({ ...formData, card_radius: e.target.value as any })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="sm">Sharp Minimal (sm) - Technical / Industrial</option>
                        <option value="md">Modern Compact (md) - Supermarket / Tech</option>
                        <option value="lg">Smooth Rounded (lg) - Standard Agro & Retail</option>
                        <option value="xl">Boutique Elegant (xl) - Fashion / Lifestyle</option>
                        <option value="2xl">Pill Curve (2xl) - Cafe & Restaurant</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-400">Dark Surface Tone</label>
                      <select
                        value={formData.surface_tone}
                        onChange={(e) => setFormData({ ...formData, surface_tone: e.target.value as any })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="slate">Cool Slate (Default Retail)</option>
                        <option value="zinc">Cyber Zinc (Electronics & Tech)</option>
                        <option value="stone">Warm Stone (Hardware & Industrial)</option>
                        <option value="neutral">Pure Neutral (Clinical & Fashion)</option>
                      </select>
                    </div>
                  </div>

                  {/* Single Clean Active Theme Preview */}
                  <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-black shadow-md text-sm"
                        style={{ backgroundColor: formData.primaryColor }}
                      >
                        POS
                      </div>
                      <div>
                        <span className="text-xs font-black text-white block">Active Theme & Layout Preview</span>
                        <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                          Layout: <strong className="text-amber-400">{formData.layout_preset}</strong> • Radius: {formData.card_radius} • Tone: {formData.surface_tone}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          Primary: {formData.primaryColor} • Sidebar: {formData.sidebarBg}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAdvancedColors(!showAdvancedColors)}
                      className="text-xs font-bold text-amber-400 hover:text-amber-300 underline cursor-pointer shrink-0"
                    >
                      {showAdvancedColors ? 'Hide Custom Hex' : 'Custom Hex Pickers'}
                    </button>
                  </div>

                  {/* Optional Collapsible Advanced Custom Hex Color Pickers */}
                  {showAdvancedColors && (
                    <div className="space-y-2 pt-3 border-t border-slate-800 animate-in fade-in">
                      <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Fine-Tune Specific Hex Codes
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1 bg-slate-950 p-3 rounded-xl border border-slate-800">
                          <label className="text-[11px] font-bold text-slate-400 block">Primary Accent</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={formData.primaryColor}
                              onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                              className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                            />
                            <Input
                              type="text"
                              value={formData.primaryColor}
                              onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                              className="bg-slate-800 border-slate-700 text-white font-mono text-xs"
                            />
                          </div>
                        </div>

                        <div className="space-y-1 bg-slate-950 p-3 rounded-xl border border-slate-800">
                          <label className="text-[11px] font-bold text-slate-400 block">Hover / Dark Shade</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={formData.primaryDark}
                              onChange={(e) => setFormData({ ...formData, primaryDark: e.target.value })}
                              className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                            />
                            <Input
                              type="text"
                              value={formData.primaryDark}
                              onChange={(e) => setFormData({ ...formData, primaryDark: e.target.value })}
                              className="bg-slate-800 border-slate-700 text-white font-mono text-xs"
                            />
                          </div>
                        </div>

                        <div className="space-y-1 bg-slate-950 p-3 rounded-xl border border-slate-800">
                          <label className="text-[11px] font-bold text-slate-400 block">Sidebar / Shell</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={formData.sidebarBg}
                              onChange={(e) => setFormData({ ...formData, sidebarBg: e.target.value })}
                              className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                            />
                            <Input
                              type="text"
                              value={formData.sidebarBg}
                              onChange={(e) => setFormData({ ...formData, sidebarBg: e.target.value })}
                              className="bg-slate-800 border-slate-700 text-white font-mono text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Sector Custom Terminology */}
                  <div className="space-y-2 pt-3 border-t border-slate-800">
                    <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-amber-400" />
                      Sector Terminology (How buttons & titles read)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div className="space-y-1">
                        <span className="text-[11px] text-slate-400">Customer Term:</span>
                        <Input
                          type="text"
                          value={formData.customerLabel}
                          onChange={(e) => setFormData({ ...formData, customerLabel: e.target.value })}
                          className="bg-slate-800 border-slate-700 text-white text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[11px] text-slate-400">Ledger Term:</span>
                        <Input
                          type="text"
                          value={formData.ledgerLabel}
                          onChange={(e) => setFormData({ ...formData, ledgerLabel: e.target.value })}
                          className="bg-slate-800 border-slate-700 text-white text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[11px] text-slate-400">Product Term:</span>
                        <Input
                          type="text"
                          value={formData.productLabel}
                          onChange={(e) => setFormData({ ...formData, productLabel: e.target.value })}
                          className="bg-slate-800 border-slate-700 text-white text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[11px] text-slate-400">POS Term:</span>
                        <Input
                          type="text"
                          value={formData.posLabel}
                          onChange={(e) => setFormData({ ...formData, posLabel: e.target.value })}
                          className="bg-slate-800 border-slate-700 text-white text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: REGULATORY & LICENSES */}
              {activeModalTab === 'REGULATORY' && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-400">
                    Enter official trade, tax and regulatory numbers. These will print automatically on Bills of Supply and Thermal Slips.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">GSTIN (Goods & Service Tax No.)</label>
                      <Input
                        type="text"
                        placeholder="e.g. 02AAAAA0000A1Z5"
                        value={formData.gstin}
                        onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">PAN Number (Income Tax)</label>
                      <Input
                        type="text"
                        placeholder="e.g. AYPPS3238K"
                        value={formData.pan_no}
                        onChange={(e) => setFormData({ ...formData, pan_no: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">FSSAI License (Groceries / Food / Cafe)</label>
                      <Input
                        type="text"
                        placeholder="e.g. 10020064001234"
                        value={formData.fssai_license}
                        onChange={(e) => setFormData({ ...formData, fssai_license: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Drug License (Chemist / Pharmacy)</label>
                      <Input
                        type="text"
                        placeholder="e.g. DL-20B-12345, DL-21B-67890"
                        value={formData.drug_license}
                        onChange={(e) => setFormData({ ...formData, drug_license: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Insecticides / Pesticide License (Agri)</label>
                      <Input
                        type="text"
                        placeholder="e.g. HP-AGRO-LIC-2024-8841"
                        value={formData.pesticide_license}
                        onChange={(e) => setFormData({ ...formData, pesticide_license: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">General Trade / Shop License No.</label>
                      <Input
                        type="text"
                        placeholder="e.g. THEOG-MC-TRADE-8910"
                        value={formData.license_no}
                        onChange={(e) => setFormData({ ...formData, license_no: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: BILLING & RECEIPTS */}
              {activeModalTab === 'PRINT' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Invoice Number Prefix *</label>
                      <Input
                        type="text"
                        placeholder="e.g. APEX/25-26"
                        value={formData.invoice_prefix}
                        onChange={(e) => setFormData({ ...formData, invoice_prefix: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white font-mono"
                      />
                      <span className="text-[10px] text-slate-500">Bills will format as APEX/25-26/001</span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Thermal Slip Paper Width</label>
                      <select
                        value={formData.default_paper_width}
                        onChange={(e) => setFormData({ ...formData, default_paper_width: e.target.value as any })}
                        className="w-full bg-slate-800 border border-slate-700 text-xs font-semibold text-white rounded-xl px-3 py-2.5 outline-hidden"
                      >
                        <option value="80mm">80mm Standard POS Printer (Epson / TVS)</option>
                        <option value="58mm">58mm Compact Bluetooth Thermal Printer</option>
                      </select>
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-300">Custom Receipt Top Greeting / Announcement</label>
                      <Input
                        type="text"
                        placeholder="e.g. Festival Season Sale: 5% Off on Purchases Above ₹1,000"
                        value={formData.custom_receipt_header}
                        onChange={(e) => setFormData({ ...formData, custom_receipt_header: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-300">Custom Return Policy / Footer Note</label>
                      <textarea
                        rows={2}
                        placeholder="e.g. Please verify medicines and expiry before leaving the counter."
                        value={formData.custom_receipt_footer}
                        onChange={(e) => setFormData({ ...formData, custom_receipt_footer: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 text-xs text-white rounded-xl p-3 outline-hidden"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-300">General Terms & Conditions</label>
                      <Input
                        type="text"
                        value={formData.terms_and_conditions}
                        onChange={(e) => setFormData({ ...formData, terms_and_conditions: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: BANKING & UPI */}
              {activeModalTab === 'BANKING' && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-400">
                    Bank details and UPI QR code string printed on A4 Bill of Supply for direct customer electronic payment.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Bank Name & Branch</label>
                      <Input
                        type="text"
                        placeholder="e.g. State Bank of India, Theog"
                        value={formData.bank_name}
                        onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Account Number</label>
                      <Input
                        type="text"
                        placeholder="e.g. 30891234567"
                        value={formData.bank_account_no}
                        onChange={(e) => setFormData({ ...formData, bank_account_no: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">IFSC Code</label>
                      <Input
                        type="text"
                        placeholder="e.g. SBIN0001234"
                        value={formData.bank_ifsc}
                        onChange={(e) => setFormData({ ...formData, bank_ifsc: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Account Holder Name</label>
                      <Input
                        type="text"
                        placeholder="e.g. Apex Chemist Pvt Ltd"
                        value={formData.bank_account_holder}
                        onChange={(e) => setFormData({ ...formData, bank_account_holder: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-300">UPI ID / VPA (For Dynamic QR Code)</label>
                      <Input
                        type="text"
                        placeholder="e.g. apexchemist@okaxis or 9816098765@upi"
                        value={formData.upi_vpa}
                        onChange={(e) => setFormData({ ...formData, upi_vpa: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: MODULES & QUOTAS */}
              {activeModalTab === 'MODULES' && (
                <div className="space-y-4">
                  {/* Subscription Tier & Billing Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Plan Tier</label>
                      <select
                        value={formData.plan}
                        onChange={(e) => {
                          const p = e.target.value as any;
                          const defaultPrice = p === 'enterprise' ? 3999 : p === 'pro' ? 1999 : 999;
                          setFormData({ ...formData, plan: p, monthly_price: defaultPrice });
                        }}
                        className="w-full bg-slate-800 border border-slate-700 text-xs font-semibold text-white rounded-xl px-2.5 py-1.5 outline-hidden"
                      >
                        <option value="starter">Starter Plan (₹999/mo)</option>
                        <option value="pro">Pro Plan (₹1,999/mo)</option>
                        <option value="enterprise">Enterprise Plan (₹3,999/mo)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Monthly SaaS Fee (₹)</label>
                      <Input
                        type="number"
                        value={formData.monthly_price}
                        onChange={(e) => setFormData({ ...formData, monthly_price: Number(e.target.value) })}
                        className="bg-slate-800 border-slate-700 text-white text-xs font-mono font-bold"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">SaaS Health Status</label>
                      <select
                        value={formData.subscription_status}
                        onChange={(e) => setFormData({ ...formData, subscription_status: e.target.value as any })}
                        className="w-full bg-slate-800 border border-slate-700 text-xs font-semibold text-white rounded-xl px-2.5 py-1.5 outline-hidden"
                      >
                        <option value="active">Active (Good Standing)</option>
                        <option value="expiring_soon">Expiring Soon</option>
                        <option value="grace_period">Overdue (Grace Period)</option>
                        <option value="trial">14-Day Free Trial</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Renewal Date</label>
                      <Input
                        type="date"
                        value={formData.subscription_renews_at}
                        onChange={(e) => setFormData({ ...formData, subscription_renews_at: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white text-xs font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Max Products Quota</label>
                      <Input
                        type="number"
                        value={formData.max_products}
                        onChange={(e) => setFormData({ ...formData, max_products: Number(e.target.value) })}
                        className="bg-slate-800 border-slate-700 text-white text-xs font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Max Staff Accounts</label>
                      <Input
                        type="number"
                        value={formData.max_staff}
                        onChange={(e) => setFormData({ ...formData, max_staff: Number(e.target.value) })}
                        className="bg-slate-800 border-slate-700 text-white text-xs font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Monthly Bill Limit</label>
                      <Input
                        type="number"
                        value={formData.max_monthly_bills}
                        onChange={(e) => setFormData({ ...formData, max_monthly_bills: Number(e.target.value) })}
                        className="bg-slate-800 border-slate-700 text-white text-xs font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-sky-400 flex items-center justify-between">
                        <span>Hard Monthly AI Scan Cap</span>
                        <span className="text-[10px] text-slate-400 font-normal">Gemini OCR</span>
                      </label>
                      <Input
                        type="number"
                        value={(formData as any).max_monthly_ai_scans ?? 100}
                        onChange={(e) => setFormData({ ...formData, max_monthly_ai_scans: Number(e.target.value) } as any)}
                        placeholder="e.g. 50, 150, 300"
                        className="bg-slate-800 border-sky-500/40 text-sky-300 text-xs font-mono"
                      />
                    </div>
                  </div>

                  {/* Modular ERP Feature Checklist */}
                  <div className="space-y-2 pt-2">
                    <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Enabled Features & Modules for this Store
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                      {Object.entries(formData.features).map(([featKey, isEnabled]) => (
                        <label
                          key={featKey}
                          className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                            isEnabled
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-semibold'
                              : 'bg-slate-800/40 border-slate-700/60 text-slate-500'
                          }`}
                        >
                          <span>{featKey.replace(/_/g, ' ')}</span>
                          <input
                            type="checkbox"
                            checked={isEnabled}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                features: {
                                  ...formData.features,
                                  [featKey as any]: e.target.checked,
                                },
                              })
                            }
                            className="rounded accent-emerald-500 w-4 h-4"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Submit Footer */}
              <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
                <span className="text-[11px] text-slate-500">
                  Changes save immediately to IndexedDB Dexie & Supabase.
                </span>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setIsModalOpen(false)}
                    className="bg-slate-800 border-slate-700 text-slate-300"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold border-transparent"
                  >
                    {editingTenant ? 'Save Changes' : 'Create Customer Store'}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Provision Credentials Modal */}
      {provisionModalTenant && (
        <ProvisionCredentialsModal
          tenant={provisionModalTenant}
          isOpen={!!provisionModalTenant}
          onClose={() => setProvisionModalTenant(null)}
        />
      )}

      {/* Interactive Customer Showcase / Demo Launcher Modal */}
      {demoModalTenant && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                  ⚡
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    Demo Showcase: {demoModalTenant.business_name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Select a staff or executive persona to launch an instant interactive demo
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDemoModalTenant(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  handleLaunchDemoShowcase(demoModalTenant, 'owner', '/');
                  setDemoModalTenant(null);
                }}
                className="w-full p-3.5 rounded-2xl bg-slate-800 hover:bg-emerald-950/40 border border-slate-700 hover:border-emerald-500/60 text-left transition-all flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <span>👑 Store Owner Persona</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono">Full ERP Cockpit</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Opens store dashboard with real-time gross margins, ledger summaries, and P&L charts.
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 shrink-0 ml-2" />
              </button>

              <button
                type="button"
                onClick={() => {
                  handleLaunchDemoShowcase(demoModalTenant, 'manager', '/purchases');
                  setDemoModalTenant(null);
                }}
                className="w-full p-3.5 rounded-2xl bg-slate-800 hover:bg-amber-950/40 border border-slate-700 hover:border-amber-500/60 text-left transition-all flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <span>💼 Store Manager Persona</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono">Procurement & Depots</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Opens inward supply purchases, stock replenishment, and supplier settlement records.
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-amber-400 shrink-0 ml-2" />
              </button>

              <button
                type="button"
                onClick={() => {
                  handleLaunchDemoShowcase(demoModalTenant, 'staff', '/pos');
                  setDemoModalTenant(null);
                }}
                className="w-full p-3.5 rounded-2xl bg-slate-800 hover:bg-sky-950/40 border border-slate-700 hover:border-sky-500/60 text-left transition-all flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                    <span>🛒 Counter Cashier Persona</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-300 font-mono">Fast POS Register</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Opens high-speed retail checkout, offline barcode billing, and receipt printing.
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-sky-400 shrink-0 ml-2" />
              </button>

              <button
                type="button"
                onClick={() => {
                  handleLaunchDemoShowcase(demoModalTenant, 'field', '/field-sales');
                  setDemoModalTenant(null);
                }}
                className="w-full p-3.5 rounded-2xl bg-slate-800 hover:bg-cyan-950/40 border border-slate-700 hover:border-cyan-500/60 text-left transition-all flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                    <span>📱 Orchard Field Agent Persona</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-mono">Mobile Field App</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Opens mobile-friendly field sales, farmer orchard visits, and offline order capture.
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 shrink-0 ml-2" />
              </button>
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-end">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setDemoModalTenant(null)}
                className="text-xs font-bold text-slate-400 hover:text-white"
              >
                Close Demo Launcher
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

