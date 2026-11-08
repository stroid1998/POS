import React, { useState } from 'react';
import { useTenant } from '../../context/TenantContext';
import { useAdminTheme } from '../../context/AdminThemeContext';
import {
  getSaasConfig,
  saveSaasConfig,
  SaasPlatformConfig,
} from '../../services/saasPlatformService';
import {
  Bot,
  Download,
  Check,
  Save,
  Sparkles,
  CreditCard,
  Building,
  QrCode,
  Shield,
  KeyRound,
  History,
  CheckCircle2,
  Sun,
  Moon,
  Palette,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { cn } from '../../lib/utils';
import {
  setCustomPlatformKey,
  generateRandomPlatformKey,
  getActivePlatformKey,
} from '../../services/superAdminSecurityService';
import {
  credentialAuditService,
  CredentialAuditRecord,
} from '../../services/credentialAuditService';

export const AdminSettingsPage: React.FC = () => {
  const { allTenants } = useTenant();
  const { isDark, themeMode, setThemeMode } = useAdminTheme();

  const [config, setConfig] = useState<SaasPlatformConfig>(() => getSaasConfig());
  const [geminiApiKey, setGeminiApiKey] = useState(() => localStorage.getItem('kanwar_gemini_key') || '');
  const [platformKey, setPlatformKey] = useState(() => getActivePlatformKey());
  const [keySaveMessage, setKeySaveMessage] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [fleetAuditLogs] = useState<CredentialAuditRecord[]>(() => credentialAuditService.getAllAuditRecords());
  const [showAuditModal, setShowAuditModal] = useState(false);

  const handleUpdatePlatformKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!platformKey || platformKey.trim().length < 8) {
      setKeySaveMessage('Platform Security Key must be at least 8 characters long.');
      return;
    }
    const ok = setCustomPlatformKey(platformKey.trim());
    if (ok) {
      setKeySaveMessage('Platform Security Master Key successfully updated!');
      credentialAuditService.logCredentialEvent({
        tenant_id: 'GLOBAL_SUPER_ADMIN',
        tenant_name: 'DukaanHQ Platform HQ',
        user_email: 'admin@dukaanhq.com',
        user_name: 'Super Admin',
        user_role: 'SUPER_ADMIN',
        changed_by: 'Super Admin',
        action: 'PASSWORD_CHANGED',
        status: 'SUCCESS',
      });
      setTimeout(() => setKeySaveMessage(null), 3000);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveSaasConfig({
      ...config,
      gemini_api_key: geminiApiKey.trim(),
    });

    if (geminiApiKey) {
      localStorage.setItem('kanwar_gemini_key', geminiApiKey.trim());
    }

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleExportBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(allTenants, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `dukaanhq_saas_clients_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div
      className={cn(
        'p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl min-h-screen transition-colors duration-200',
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      )}
    >
      {/* Header */}
      <div
        className={cn(
          'flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b transition-colors',
          isDark ? 'border-slate-800' : 'border-slate-200'
        )}
      >
        <div>
          <h1 className={cn('text-2xl font-black tracking-tight flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
            Master Platform Configuration & Billing Gateway
            <span className="text-xs bg-amber-500/10 text-amber-500 border border-amber-500/30 font-mono font-bold px-2 py-0.5 rounded-full">
              GLOBAL HQ
            </span>
          </h1>
          <p className={cn('text-xs mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Configure your SaaS platform identity, subscription collection bank details, master AI keys, and tenant backups
          </p>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4" />
          <span>Master SaaS platform settings and billing gateway updated successfully!</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Super Admin Theme Mode (Moved from header to platform settings) */}
        <div
          className={cn(
            'border p-6 rounded-2xl space-y-4 transition-colors',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <div className="flex items-center justify-between">
            <h3 className={cn('font-extrabold text-sm uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
              <Palette className="w-4 h-4 text-amber-500" />
              Super Admin Theme & Display Mode
            </h3>
            <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded uppercase">
              {themeMode} MODE ACTIVE
            </span>
          </div>
          <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Configure the visual appearance of the Super Admin Control Tower. Choose between dark room cockpit mode or crisp daylight high-contrast mode.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setThemeMode('dark')}
              className={cn(
                'p-4 rounded-xl border flex items-center gap-3 transition-all text-left cursor-pointer',
                isDark
                  ? 'bg-slate-950 border-amber-500 ring-2 ring-amber-500/30 text-white'
                  : 'bg-slate-900/40 border-slate-700 text-slate-400 hover:text-white hover:border-slate-600'
              )}
            >
              <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-amber-400 shrink-0">
                <Moon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="font-bold text-xs block text-white">Dark Cockpit Theme</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  Slate-950 deep canvas with high-contrast amber accents. Reduces eye strain.
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setThemeMode('light')}
              className={cn(
                'p-4 rounded-xl border flex items-center gap-3 transition-all text-left cursor-pointer',
                !isDark
                  ? 'bg-white border-amber-500 ring-2 ring-amber-500/30 text-slate-900 shadow-sm'
                  : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-white hover:border-slate-600'
              )}
            >
              <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-300 flex items-center justify-center text-amber-600 shrink-0">
                <Sun className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className={cn('font-bold text-xs block', isDark ? 'text-white' : 'text-slate-900')}>
                  Light Daylight Theme
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Crisp white cards with clean borders for bright office environments.
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* White-Label Platform Identity */}
        <div
          className={cn(
            'border p-6 rounded-2xl space-y-4 transition-colors',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <h3 className={cn('font-extrabold text-sm uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
            <Sparkles className="w-4 h-4 text-amber-500" />
            SaaS Platform Identity & Support
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>
                SaaS Platform Brand Name
              </label>
              <Input
                type="text"
                value={config.platform_name}
                onChange={(e) => setConfig({ ...config, platform_name: e.target.value })}
                placeholder="e.g. DukaanHQ"
                className={cn(
                  'font-bold',
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                )}
              />
              <span className="text-[10px] text-slate-400">Displayed on client invoices, broadcasts, and Super Admin headers</span>
            </div>

            <div className="space-y-1">
              <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>
                Company Legal Entity Name
              </label>
              <Input
                type="text"
                value={config.company_legal_name}
                onChange={(e) => setConfig({ ...config, company_legal_name: e.target.value })}
                placeholder="e.g. DukaanHQ Cloud Technologies Pvt Ltd"
                className={isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}
              />
              <span className="text-[10px] text-slate-400">Legal entity name printed as the SaaS service provider</span>
            </div>

            <div className="space-y-1">
              <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>
                Platform Support WhatsApp
              </label>
              <Input
                type="tel"
                value={config.support_whatsapp}
                onChange={(e) => setConfig({ ...config, support_whatsapp: e.target.value })}
                placeholder="e.g. 918219740484"
                className={cn('font-mono', isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900')}
              />
              <span className="text-[10px] text-slate-400">Official WhatsApp helpline for shopkeepers and clients</span>
            </div>

            <div className="space-y-1">
              <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>
                Support & Billing Email
              </label>
              <Input
                type="email"
                value={config.support_email}
                onChange={(e) => setConfig({ ...config, support_email: e.target.value })}
                placeholder="e.g. billing@dukaanhq.com"
                className={cn('font-mono', isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900')}
              />
              <span className="text-[10px] text-slate-400">Email for official billing and renewal correspondence</span>
            </div>
          </div>
        </div>

        {/* SaaS Subscription Collection Gateway (Where Clients Pay YOU) */}
        <div
          className={cn(
            'border p-6 rounded-2xl space-y-4 transition-colors',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <div className="flex items-center justify-between">
            <h3 className={cn('font-extrabold text-sm uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
              <CreditCard className="w-4 h-4 text-emerald-500" />
              SaaS Subscription Collection Gateway (Where Clients Pay YOU)
            </h3>
            <span className="text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              REVENUE GATEWAY
            </span>
          </div>
          <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>
            These are YOUR platform banking credentials used in 1-Click WhatsApp SaaS Invoices sent to merchant clients (Kanwar Enterprises, Apex Chemist, etc.) to collect monthly software subscription fees.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1 sm:col-span-2">
              <label className={cn('text-xs font-bold flex items-center gap-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>
                <QrCode className="w-3.5 h-3.5 text-emerald-500" />
                Platform Receiving UPI ID / VPA *
              </label>
              <Input
                type="text"
                value={config.upi_vpa}
                onChange={(e) => setConfig({ ...config, upi_vpa: e.target.value })}
                placeholder="e.g. dukaanhq.billing@okaxis or your-upi@okhdfcbank"
                className={cn(
                  'font-mono font-bold text-emerald-600 dark:text-emerald-400',
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                )}
              />
              <span className="text-[10px] text-slate-400">
                Merchants will tap this 1-click UPI deep link to transfer monthly software fees directly with 0% gateway cuts.
              </span>
            </div>

            <div className="space-y-1">
              <label className={cn('text-xs font-bold flex items-center gap-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>
                <Building className="w-3.5 h-3.5 text-slate-400" />
                Platform Bank Name & Branch
              </label>
              <Input
                type="text"
                value={config.bank_name}
                onChange={(e) => setConfig({ ...config, bank_name: e.target.value })}
                placeholder="e.g. HDFC Bank, Shimla Branch"
                className={isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}
              />
            </div>

            <div className="space-y-1">
              <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>Account Number</label>
              <Input
                type="text"
                value={config.bank_account_no}
                onChange={(e) => setConfig({ ...config, bank_account_no: e.target.value })}
                placeholder="e.g. 50200088991122"
                className={cn('font-mono', isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900')}
              />
            </div>

            <div className="space-y-1">
              <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>IFSC Code</label>
              <Input
                type="text"
                value={config.bank_ifsc}
                onChange={(e) => setConfig({ ...config, bank_ifsc: e.target.value })}
                placeholder="e.g. HDFC0001234"
                className={cn('font-mono uppercase', isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900')}
              />
            </div>

            <div className="space-y-1">
              <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>
                Account Holder Name (Beneficiary)
              </label>
              <Input
                type="text"
                value={config.bank_account_holder}
                onChange={(e) => setConfig({ ...config, bank_account_holder: e.target.value })}
                placeholder="e.g. DukaanHQ Cloud Technologies Pvt Ltd"
                className={cn('font-semibold', isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900')}
              />
            </div>
          </div>
        </div>

        {/* Global Developer & AI Credentials */}
        <div
          className={cn(
            'border p-6 rounded-2xl space-y-4 transition-colors',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <div className="flex items-center justify-between">
            <h3 className={cn('font-extrabold text-sm uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
              <Bot className="w-4 h-4 text-sky-500" />
              Master Google Gemini AI Engine & Model Selector
            </h3>
            <span className="text-[10px] font-mono font-bold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-full">
              MULTIMODAL AI
            </span>
          </div>
          <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Powers <strong>Inward Bill OCR auto-scanning</strong>, <strong>Agri-Doctor crop diagnostics</strong>, and automated purchase extraction across all connected merchant stores.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>
                Active Gemini AI Model
              </label>
              <select
                value={config.active_ai_model || 'gemini-1.5-flash'}
                onChange={(e) => setConfig({ ...config, active_ai_model: e.target.value })}
                className={cn(
                  'w-full px-3 py-2 rounded-xl text-sm font-semibold border transition-colors',
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                )}
              >
                <option value="gemini-1.5-flash">Gemini 1.5 Flash (Recommended: Ultra-fast & ₹0.04/scan)</option>
                <option value="gemini-2.0-flash">Gemini 2.0 Flash (Next-Gen Multimodal Vision)</option>
                <option value="gemini-1.5-pro">Gemini 1.5 Pro (Deep Multi-page Complex Reasoning)</option>
              </select>
              <span className="text-[10px] text-slate-400">Instantly applies across all stores with 0 code changes</span>
            </div>

            <div className="space-y-1">
              <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>
                Gemini API Key (Google AI Studio)
              </label>
              <Input
                type="password"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className={cn('font-mono', isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900')}
              />
              <span className="text-[10px] text-slate-400">Master key holding central API credits for all stores</span>
            </div>
          </div>
        </div>

        {/* Backup & Data Export */}
        <div
          className={cn(
            'border p-6 rounded-2xl space-y-4 transition-colors',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <h3 className={cn('font-extrabold text-sm uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
            <Download className="w-4 h-4 text-emerald-500" />
            Platform Backup & Client Migration
          </h3>
          <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Export a complete JSON bundle of all {allTenants.length} customer tenant accounts, themes, regulatory licenses, and store configurations.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleExportBackup}
            className={cn(
              'border text-xs font-bold flex items-center gap-2 transition-colors',
              isDark
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
            )}
          >
            <Download className="w-4 h-4" />
            <span>Download All Tenants JSON ({allTenants.length} Stores)</span>
          </Button>
        </div>

        {/* Super Admin Platform 2FA Master Key Configuration */}
        <div
          className={cn(
            'border p-6 rounded-2xl space-y-4 transition-colors',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <div className="flex items-center justify-between">
            <h3 className={cn('font-extrabold text-sm uppercase tracking-wider flex items-center gap-2', isDark ? 'text-white' : 'text-slate-900')}>
              <Shield className="w-4 h-4 text-amber-500" />
              Super Admin 2FA Platform Security Key
            </h3>
            <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded">
              SUPREME AUTHORITY
            </span>
          </div>
          <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Change the supreme Platform Master Key used as 2-factor authentication for Super Admin login. Only you as the platform administrator can update this key.
          </p>

          {keySaveMessage && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-500 text-xs flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>{keySaveMessage}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full space-y-1">
              <label className={cn('text-xs font-bold', isDark ? 'text-slate-300' : 'text-slate-700')}>
                Active Platform Master Key (Cryptographic High Entropy)
              </label>
              <Input
                type="text"
                value={platformKey}
                onChange={(e) => setPlatformKey(e.target.value)}
                placeholder="HQ-XXXX-YYYY-ZZZZ"
                className={cn('font-mono font-bold tracking-wider', isDark ? 'bg-slate-800 border-slate-700 text-amber-300' : 'bg-slate-50 border-slate-200 text-slate-900')}
              />
            </div>

            <Button
              type="button"
              onClick={() => {
                const freshKey = generateRandomPlatformKey();
                setPlatformKey(freshKey);
              }}
              variant="outline"
              className="border-slate-700 hover:bg-slate-800 text-slate-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer py-2.5 px-3 rounded-xl shrink-0"
              title="Generate a cryptographically randomized 128-bit key"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Generate Random Key</span>
            </Button>

            <Button
              type="button"
              onClick={handleUpdatePlatformKey}
              variant="secondary"
              className="bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-400 font-bold text-xs flex items-center gap-1.5 cursor-pointer py-2.5 px-4 rounded-xl shrink-0"
            >
              <KeyRound className="w-4 h-4" />
              <span>Save Key</span>
            </Button>
          </div>
        </div>

        {/* Global Fleet Credential & Password Change Audit Trail - Collapsible Panel */}
        <div
          className={cn(
            'border rounded-2xl overflow-hidden transition-colors',
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          )}
        >
          <button
            type="button"
            onClick={() => setShowAuditModal(!showAuditModal)}
            className="w-full p-5 flex items-center justify-between text-left hover:bg-slate-800/20 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
                <History className="w-4 h-4" />
              </div>
              <div>
                <h3 className={cn('font-extrabold text-sm uppercase tracking-wider', isDark ? 'text-white' : 'text-slate-900')}>
                  Fleet-Wide Password &amp; Credential Audit Ledger
                </h3>
                <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>
                  Immutable security governance across all tenant cashiers, managers, and store owners.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 font-bold">
                {fleetAuditLogs.length} Events Logged
              </span>
              <span className="text-xs text-slate-400 font-bold px-2 py-1 rounded bg-slate-800">
                {showAuditModal ? 'Collapse ▲' : 'Inspect Ledger ▼'}
              </span>
            </div>
          </button>

          {showAuditModal && (
            <div className="p-6 border-t border-slate-800/80 space-y-4">
              {fleetAuditLogs.length === 0 ? (
                <p className={cn('text-xs py-4 text-center', isDark ? 'text-slate-500' : 'text-slate-400')}>
                  No credential modifications detected across tenant stores.
                </p>
              ) : (
                <div className="overflow-x-auto max-h-72 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className={cn('border-b font-bold text-[10px] uppercase', isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500')}>
                        <th className="py-2 px-2">Time (IST)</th>
                        <th className="py-2 px-2">Tenant Store</th>
                        <th className="py-2 px-2">User / Email</th>
                        <th className="py-2 px-2">Role</th>
                        <th className="py-2 px-2">Action</th>
                        <th className="py-2 px-2">Changed By</th>
                        <th className="py-2 px-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50 font-mono text-[11px]">
                      {fleetAuditLogs.map((log) => (
                        <tr key={log.id} className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}>
                          <td className="py-2 px-2 whitespace-nowrap text-slate-400">
                            {new Date(log.timestamp).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className={cn('py-2 px-2 font-bold font-sans', isDark ? 'text-white' : 'text-slate-900')}>
                            {log.tenant_name || log.tenant_id}
                          </td>
                          <td className="py-2 px-2 font-sans">
                            <span className="font-semibold block">{log.user_name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{log.user_email}</span>
                          </td>
                          <td className="py-2 px-2 uppercase font-bold text-[10px] text-amber-400">
                            {log.user_role}
                          </td>
                          <td className="py-2 px-2">
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold text-[10px]">
                              {log.action.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="py-2 px-2 font-sans text-slate-400">{log.changed_by}</td>
                          <td className="py-2 px-2 text-right">
                            <span className="text-emerald-400 font-bold flex items-center justify-end gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{log.status}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold border-transparent flex items-center gap-2 px-5 py-2.5 shadow-lg shadow-amber-500/20"
          >
            <Save className="w-4 h-4" />
            <span>Save Master Platform Settings</span>
          </Button>
        </div>
      </form>
    </div>
  );
};
