import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Camera,
  Package,
  Mic,
  FlaskConical,
  AlertTriangle,
  X,
  History,
  Calculator,
  ChevronUp,
  ArrowRight,
  LogOut,
  ArrowDownLeft,
  RotateCcw,
  UserPlus,
  Store,
  Clock,
  User,
  Zap,
  FileText,
  Keyboard,
  Sliders,
  Lock,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ProductCard } from '../components/pos/ProductCard';
import { CartPanel } from '../components/pos/CartPanel';
import { MobileCartSheet } from '../components/pos/MobileCartSheet';
import { BarcodeScannerModal } from '../components/scanner/BarcodeScannerModal';
import { SearchPaletteModal } from '../components/pos/SearchPaletteModal';
import { CheckoutModal } from '../components/checkout/CheckoutModal';
import { ReceiptModal } from '../components/checkout/ReceiptModal';
import { VoiceBillingModal } from '../components/pos/VoiceBillingModal';
import { AgriDoctorDrawer } from '../components/pos/AgriDoctorDrawer';
import { SprayBundleSelector } from '../components/pos/SprayBundleSelector';
import { RecentSalesDrawer } from '../components/pos/RecentSalesDrawer';
import { ShiftCloseModal } from '../components/pos/ShiftCloseModal';
import { InPosSettlementModal } from '../components/pos/InPosSettlementModal';
import { InPosReturnModal } from '../components/pos/InPosReturnModal';
import { QuickCustomerModal } from '../components/pos/QuickCustomerModal';
import { useTenant } from '../context/TenantContext';
import { CustomerSelectModal } from '../components/pos/CustomerSelectModal';
import { EstimatesListModal } from '../components/pos/EstimatesListModal';
import { BarcodeStickerModal } from '../components/inventory/BarcodeStickerModal';
import { KeyboardHelpModal } from '../components/pos/KeyboardHelpModal';
import { HeldCartsModal } from '../components/pos/HeldCartsModal';
import { CustomizeHotkeysModal } from '../components/pos/CustomizeHotkeysModal';
import { TerminalLockModal } from '../components/pos/TerminalLockModal';
import { useTerminalLock } from '../hooks/useTerminalLock';
import { getPosCustomSettings, PosCustomizationSettings } from '../lib/posHotkeys';
import { usePosKeyboardShortcuts } from '../hooks/usePosKeyboardShortcuts';
import { Toast } from '../components/ui/Toast';
import { SectorQuickSwitcher } from '../components/pos/SectorQuickSwitcher';
import { SectorLayoutBanner } from '../components/pos/SectorLayoutBanner';
import { RestaurantTableManager } from '../components/pos/RestaurantTableManager';
import { HardwareDimensionalCalculator } from '../components/pos/HardwareDimensionalCalculator';
import { ImeiCaptureModal } from '../components/pos/ImeiCaptureModal';
import { SECTOR_DEMO_DATA } from '../data/sectorDemoData';
import {
  searchLocalCustomers,
  getActiveAdvisories,
  dismissLocalAdvisory,
  db,
} from '../lib/db';
import { isEnvelopeInitialized, initializeEnvelopeKeys } from '../lib/dexieCrypto';
import { Product, Customer, UniversityAdvisory } from '../types/database';
import { CompletedSale } from '../lib/receipt';
import { useBarcodeScanner } from '../hooks/useBarcodeScanner';
import { useSync } from '../hooks/useSync';
import { useCartStore } from '../store/useCartStore';
import { formatINR } from '../lib/utils';

export const PosPage: React.FC = () => {
  const navigate = useNavigate();
  const { tenant } = useTenant();
  const cartItemCount = useCartStore((state) => state.getItemCount());
  const cartNetAmount = useCartStore((state) => state.getNetAmount());
  const selectedCustomer = useCartStore((state) => state.selectedCustomer);
  const setSelectedCustomer = useCartStore((state) => state.setSelectedCustomer);
  const pricingTier = useCartStore((state) => state.pricingTier);
  const setPricingTier = useCartStore((state) => state.setPricingTier);

  const [isMobileCartOpen, setIsMobileCartOpen] = useState<boolean>(false);
  const { isSyncing } = useSync();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [advisories, setAdvisories] = useState<UniversityAdvisory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [loading, setLoading] = useState<boolean>(true);
  const [isFastMovingOnly, setIsFastMovingOnly] = useState<boolean>(true);

  // Modals state
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState<boolean>(false);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [isSearchPaletteOpen, setIsSearchPaletteOpen] = useState<boolean>(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState<boolean>(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);
  const [isAgriDoctorOpen, setIsAgriDoctorOpen] = useState<boolean>(false);
  const [isRecentSalesOpen, setIsRecentSalesOpen] = useState<boolean>(false);
  const [isShiftCloseOpen, setIsShiftCloseOpen] = useState<boolean>(false);
  const [isSettlementModalOpen, setIsSettlementModalOpen] = useState<boolean>(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState<boolean>(false);
  const [isQuickCustomerModalOpen, setIsQuickCustomerModalOpen] = useState<boolean>(false);
  const [isEstimatesListOpen, setIsEstimatesListOpen] = useState<boolean>(false);
  const [isBarcodeStickerOpen, setIsBarcodeStickerOpen] = useState<boolean>(false);
  const [isImeiModalOpen, setIsImeiModalOpen] = useState<boolean>(false);
  const [pendingImeiProduct, setPendingImeiProduct] = useState<string>('');
  const [completedSale, setCompletedSale] = useState<CompletedSale | null>(null);

  // Mobile tools ribbon scroll ref & handler
  const mobileToolsRef = React.useRef<HTMLDivElement>(null);
  const handleToolsWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.deltaY !== 0) {
      e.currentTarget.scrollLeft += e.deltaY;
    }
  };

  // Live IST Clock
  const [currentTime, setCurrentTime] = useState<string>('');
  // Prevent hardware Back button from exiting POS
  useEffect(() => {
    window.history.pushState(null, '', window.location.href);
    const handlePopState = (_e: any) => {
      window.history.pushState(null, '', window.location.href);
      setToast({ type: 'warning', message: 'Use on-screen actions to navigate. Back button is disabled in POS.' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'warning' } | null>(null);

  // Fast-Finger Hotkeys & Held Carts
  const [isKeyboardHelpOpen, setIsKeyboardHelpOpen] = useState<boolean>(false);
  const [isCustomizeHotkeysOpen, setIsCustomizeHotkeysOpen] = useState<boolean>(false);
  const [posCustomSettings, setPosCustomSettings] = useState<PosCustomizationSettings>(() => getPosCustomSettings());

  useEffect(() => {
    const handleHotkeysUpdate = () => {
      setPosCustomSettings(getPosCustomSettings());
    };
    window.addEventListener('pos_hotkeys_updated', handleHotkeysUpdate);
    return () => window.removeEventListener('pos_hotkeys_updated', handleHotkeysUpdate);
  }, []);

  // Security: Shared Counter 30-Second Inactivity Lock & High-Value Khata Authorization
  const [khataAuthHash, setKhataAuthHash] = useState<string | undefined>(undefined);
  const {
    isLocked: isTerminalLocked,
    lockReason: terminalLockReason,
    authAmount: terminalAuthAmount,
    unlock: unlockTerminal,
    lockManually: lockTerminalManually,
    requestAuthForKhata,
  } = useTerminalLock({ timeoutMs: 45000, enabled: true });

  useEffect(() => {
    if (!isEnvelopeInitialized()) {
      initializeEnvelopeKeys('1234').catch((err) => {
        console.warn('Failed to auto-init envelope keys:', err);
      });
    }
  }, []);

  const [isHeldCartsOpen, setIsHeldCartsOpen] = useState<boolean>(false);
  const heldCarts = useCartStore((state) => state.heldCarts);
  const parkCurrentCart = useCartStore((state) => state.parkCurrentCart);

  const handleFastTender = (mode: 'CASH' | 'UPI' | 'KHATA') => {
    if (cartItemCount === 0) {
      setToast({ type: 'warning', message: 'Cart is empty. Select products first (Press F1 to search)!' });
      return;
    }
    if (mode === 'KHATA') {
      setPricingTier('CREDIT');
      if (!selectedCustomer) {
        setIsCustomerModalOpen(true);
        setToast({ type: 'warning', message: 'Please select a customer for Khata Udhar billing (F8).' });
        return;
      }
      // Mandatory security authorization on high-value credit charges (₹5,000+)
      if (cartNetAmount >= 5000) {
        requestAuthForKhata(cartNetAmount, (authHash) => {
          setKhataAuthHash(authHash);
          setIsCheckoutModalOpen(true);
        });
        return;
      }
    } else {
      setPricingTier('CASH');
    }
    setIsCheckoutModalOpen(true);
  };

  const handleParkCart = () => {
    const res = parkCurrentCart();
    if (res.success) {
      setToast({ type: 'success', message: res.message });
    } else {
      setToast({ type: 'warning', message: res.message });
    }
  };

  const closeAllActiveModals = () => {
    setIsSearchPaletteOpen(false);
    setIsCustomerModalOpen(false);
    setIsCameraModalOpen(false);
    setIsVoiceModalOpen(false);
    setIsAgriDoctorOpen(false);
    setIsRecentSalesOpen(false);
    setIsShiftCloseOpen(false);
    setIsSettlementModalOpen(false);
    setIsReturnModalOpen(false);
    setIsQuickCustomerModalOpen(false);
    setIsEstimatesListOpen(false);
    setIsBarcodeStickerOpen(false);
    setIsKeyboardHelpOpen(false);
    setIsHeldCartsOpen(false);
    setIsCheckoutModalOpen(false);
    setIsCustomizeHotkeysOpen(false);
  };

  usePosKeyboardShortcuts({
    onFocusSearch: () => setIsSearchPaletteOpen(true),
    onTenderCash: () => handleFastTender('CASH'),
    onTenderUpi: () => handleFastTender('UPI'),
    onTenderKhata: () => handleFastTender('KHATA'),
    onParkCart: handleParkCart,
    onRecallCart: () => setIsHeldCartsOpen(true),
    onOpenCustomerSelect: () => setIsCustomerModalOpen(true),
    onOpenHelp: () => setIsKeyboardHelpOpen(true),
    onCloseModals: closeAllActiveModals,
    isAnyModalOpen:
      isSearchPaletteOpen ||
      isCustomerModalOpen ||
      isCheckoutModalOpen ||
      isKeyboardHelpOpen ||
      isCustomizeHotkeysOpen ||
      isHeldCartsOpen,
  });

  // Load products from local Dexie database or Sector Demo Catalog
  const loadCatalog = async () => {
    try {
      const currentSector = tenant.sector || 'agri';
      // If non-agri sector, load industry-tailored inventory demo dataset
      if (currentSector !== 'agri' && SECTOR_DEMO_DATA[currentSector]?.sampleProducts?.length > 0) {
        const demoProducts = SECTOR_DEMO_DATA[currentSector].sampleProducts;
        if (selectedCategory === 'ALL') {
          setProducts(demoProducts);
        } else {
          setProducts(demoProducts.filter((p) => p.category.toUpperCase() === selectedCategory.toUpperCase()));
        }
        setLoading(false);
        return;
      }

      const allActive = await db.products.filter((p) => p.is_active).toArray();
      if (selectedCategory === 'ALL') {
        setProducts(allActive);
      } else {
        setProducts(allActive.filter((p) => p.category.toUpperCase() === selectedCategory.toUpperCase()));
      }
    } catch (err) {
      console.error('Error loading POS catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fast-Moving Apple Orchard Agrochemical Keywords
  const fastMovingKeywords = [
    'mancozeb', 'captan', 'score', 'difenoconazole', 'contaf', 'hexaconazole',
    'bavistin', 'carbendazim', 'dodine', 'antracol', 'propineb', 'coragen',
    'chlorpyrifos', 'confidor', 'imidacloprid', 'oberon', 'calcium nitrate',
    '19:19:19', '12:61:00', '00:00:50', 'boron', 'solubor', 'chaubattia', 'tree paste',
    'progibb', 'blitox', 'copper', 'biozyme', 'isabion', 'tso', 'mineral oil'
  ];

  const displayedProducts = React.useMemo(() => {
    if (selectedCategory !== 'ALL') {
      return products;
    }
    if (isFastMovingOnly) {
      const sorted = [...products].sort((a, b) => {
        const aText = (a.name + ' ' + (a.technical_name || '')).toLowerCase();
        const bText = (b.name + ' ' + (b.technical_name || '')).toLowerCase();
        const aMatch = fastMovingKeywords.some((k) => aText.includes(k));
        const bMatch = fastMovingKeywords.some((k) => bText.includes(k));
        if (aMatch && !bMatch) return -1;
        if (!aMatch && bMatch) return 1;
        return 0;
      });
      return sorted.slice(0, 24);
    }
    return products;
  }, [products, selectedCategory, isFastMovingOnly]);

  // Load customers for voice entity recognition
  const loadCustomers = async () => {
    try {
      const currentSector = tenant.sector || 'agri';
      if (currentSector !== 'agri' && SECTOR_DEMO_DATA[currentSector]?.sampleCustomers?.length > 0) {
        setCustomers(SECTOR_DEMO_DATA[currentSector].sampleCustomers);
        return;
      }
      const results = await searchLocalCustomers('');
      setCustomers(results);
    } catch (err) {
      console.error('Error loading customers for POS:', err);
    }
  };

  // Load active university or regulatory advisories
  const loadAdvisories = async () => {
    try {
      const currentSector = tenant.sector || 'agri';
      if (currentSector !== 'agri' && SECTOR_DEMO_DATA[currentSector]?.bannerAdvisory) {
        const adv = SECTOR_DEMO_DATA[currentSector].bannerAdvisory!;
        setAdvisories([
          {
            id: `adv-${currentSector}`,
            title: adv.title,
            alert_text: adv.description,
            severity: adv.severity,
            source: adv.source,
            is_active: true,
            published_date: new Date().toISOString(),
          },
        ]);
        return;
      }
      const advs = await getActiveAdvisories();
      setAdvisories(advs);
    } catch (err) {
      console.warn('Error loading advisories:', err);
    }
  };

  useEffect(() => {
    loadCatalog();
    loadCustomers();
    loadAdvisories();
  }, [selectedCategory, isSyncing, tenant.sector]);

  // Global keyboard shortcuts: Ctrl + K (Search), Ctrl + M (Voice), Ctrl + D (Doctor), Ctrl + H (History)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchPaletteOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setIsVoiceModalOpen((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setIsAgriDoctorOpen((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setIsRecentSalesOpen((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        lockTerminalManually();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Hardware USB/Bluetooth Barcode Scanner listener
  useBarcodeScanner({
    enabled:
      !isCameraModalOpen &&
      !isSearchPaletteOpen &&
      !isCheckoutModalOpen &&
      !isVoiceModalOpen &&
      !isAgriDoctorOpen &&
      !isRecentSalesOpen &&
      !isShiftCloseOpen,
    onScanSuccess: (product) => {
      if (tenant.sector === 'electronics') {
        setPendingImeiProduct(product.name);
        setIsImeiModalOpen(true);
      }
      setToast({
        type: 'success',
        message: `Scanned: ${product.name} (Batch ${product.batch_no})`,
      });
    },
    onScanNotFound: (code) => {
      setToast({
        type: 'warning',
        message: `Barcode "${code}" not found in local catalog`,
      });
    },
  });

  // Auto-hide toast after 3 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const categories = React.useMemo(() => {
    const currentSector = tenant.sector || 'agri';
    if (SECTOR_DEMO_DATA[currentSector]?.categories) {
      return SECTOR_DEMO_DATA[currentSector].categories;
    }
    return [
      'ALL',
      'Fungicide',
      'Insecticide',
      'Seeds',
      'Fertilizer',
      'Packaging',
      'Bio Stimulant',
      'Tonic',
      'PGR',
      'Oils',
      'Tools',
    ];
  }, [tenant.sector]);

  const handleProceedToPayment = () => {
    setIsCheckoutModalOpen(true);
  };

  const handleSaleCompleted = (sale: CompletedSale) => {
    setCompletedSale(sale);
    setIsReceiptModalOpen(true);
  };

  const handleNewSale = () => {
    setIsReceiptModalOpen(false);
    setCompletedSale(null);
  };

  const handleDismissAdvisory = async (id: string) => {
    await dismissLocalAdvisory(id);
    setAdvisories((prev) => prev.filter((a) => a.id !== id));
  };

  const activeAdvisory = advisories[0] || null;

  return (
    <div className="fixed inset-0 z-50 bg-[#f0f5f7] flex flex-col overflow-hidden">
      {/* Top Dedicated POS Header with Exit POS and Quick In-POS Operations */}
      <header className="bg-slate-900 text-white px-3 sm:px-4 py-2 border-b border-slate-800 flex items-center justify-between shadow-md shrink-0 z-30">
        {/* Left: Exit POS & Brand info */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs shadow-md shadow-rose-900/30 active:scale-95 transition-all"
            title="Exit POS Terminal and return to Main App"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Exit POS</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 border-l border-slate-700 pl-3">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center font-black text-white text-xs shrink-0"
              style={{ backgroundColor: tenant.theme.primary }}
            >
              <Store className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-extrabold text-xs text-white tracking-wide uppercase">{tenant.business_name} {tenant.labels.pos || 'POS'}</span>
              <span className="text-[10px] text-slate-400 font-mono ml-2">{tenant.sector.toUpperCase()}</span>
            </div>
          </div>
        </div>

        {/* Center: In-POS Operations Action Toolbar (Recent Bills, Receive Khata, Sale Return, + Customer) - Desktop */}
        <div className="hidden md:flex items-center gap-1.5 sm:gap-2">
          {/* Recent Bills (Ctrl + H) */}
          <button
            type="button"
            onClick={() => setIsRecentSalesOpen(true)}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
            title="View today's bills, reprint receipt, or void (Ctrl + H)"
          >
            <History className="w-3.5 h-3.5 text-slate-300" />
            <span className="hidden md:inline">Recent Bills</span>
          </button>

          {/* Receive Payment / Khata Settlement */}
          <button
            type="button"
            onClick={() => setIsSettlementModalOpen(true)}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/60 text-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
            title="Receive Khata payment from customer"
          >
            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Receive Payment</span>
          </button>

          {/* Sales Return & Restock */}
          <button
            type="button"
            onClick={() => setIsReturnModalOpen(true)}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-950/80 hover:bg-amber-900 border border-amber-700/60 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
            title="Process item return, refund & restock"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Return</span>
          </button>

          {/* Inline New Customer */}
          <button
            type="button"
            onClick={() => setIsQuickCustomerModalOpen(true)}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-teal-950/80 hover:bg-teal-900 border border-teal-700/60 text-teal-200 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
            title="Register new customer right in POS"
          >
            <UserPlus className="w-3.5 h-3.5 text-teal-400" />
            <span className="hidden md:inline">+ Customer</span>
          </button>

          {/* Estimates / Kaccha Bills */}
          <button
            type="button"
            onClick={() => setIsEstimatesListOpen(true)}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-950/80 hover:bg-amber-900 border border-amber-700/60 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
            title="View quotations and kaccha bills"
          >
            <FileText className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden lg:inline">Estimates</span>
          </button>


        </div>

        {/* Right: Tools & Live Clock */}
        <div className="flex items-center gap-2">
          {/* Quick Business Layout & Theme Switcher */}
          <SectorQuickSwitcher className="hidden lg:flex" />

          {/* Agri-Doctor (Ctrl + D) - Only for Agri sector */}
          {tenant.sector === 'agri' && (
            <button
              type="button"
              onClick={() => setIsAgriDoctorOpen(true)}
              className="hidden xl:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-900/60 border border-emerald-700/50 text-emerald-300 text-xs font-bold hover:bg-emerald-800/60"
              title="Agri-Doctor Compendium (Ctrl + D)"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Doctor</span>
            </button>
          )}

          {/* Instant Terminal Lock Button (Desktop) */}
          <button
            type="button"
            onClick={lockTerminalManually}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/80 border border-slate-700 hover:border-rose-700/60 text-slate-300 hover:text-rose-300 text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
            title="Lock POS Terminal Instantly"
          >
            <Lock className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lock</span>
          </button>

          {/* Live IST Clock */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 font-mono text-[11px]">
            <Clock className="w-3 h-3 text-slate-400" />
            <span>{currentTime}</span>
          </div>
        </div>
      </header>

      {/* Mobile Dedicated Horizontal Scrollable Quick Tools Ribbon */}
      <div
        ref={mobileToolsRef}
        onWheel={handleToolsWheel}
        className="md:hidden bg-white border-b border-slate-200/90 px-3 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0 z-20 shadow-xs touch-pan-x scroll-smooth"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {/* Scan Barcode */}
        <button
          type="button"
          onClick={() => setIsCameraModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-extrabold text-xs whitespace-nowrap active:scale-95 shrink-0 transition-colors shadow-2xs"
        >
          <Camera className="w-4 h-4 text-emerald-700" />
          <span>Scan Barcode</span>
        </button>

        {/* Voice Bill */}
        <button
          type="button"
          onClick={() => setIsVoiceModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-900 font-extrabold text-xs whitespace-nowrap active:scale-95 shrink-0 transition-colors shadow-2xs"
        >
          <Mic className="w-4 h-4 text-rose-600" />
          <span>Voice Bill</span>
        </button>

        {/* Agri-Doctor */}
        <button
          type="button"
          onClick={() => setIsAgriDoctorOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-[#0e525b] font-extrabold text-xs whitespace-nowrap active:scale-95 shrink-0 transition-colors shadow-2xs"
        >
          <FlaskConical className="w-4 h-4 text-teal-700" />
          <span>Agri-Doctor</span>
        </button>

        {/* Recent Bills */}
        <button
          type="button"
          onClick={() => setIsRecentSalesOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-extrabold text-xs whitespace-nowrap active:scale-95 shrink-0 transition-colors shadow-2xs"
        >
          <History className="w-4 h-4 text-slate-700" />
          <span>Recent Bills</span>
        </button>

        {/* Receive Khata */}
        <button
          type="button"
          onClick={() => setIsSettlementModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 border border-emerald-700 text-white font-extrabold text-xs whitespace-nowrap active:scale-95 shrink-0 transition-colors shadow-2xs"
        >
          <ArrowDownLeft className="w-4 h-4 text-emerald-100" />
          <span>Receive Khata</span>
        </button>

        {/* Sale Return */}
        <button
          type="button"
          onClick={() => setIsReturnModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-extrabold text-xs whitespace-nowrap active:scale-95 shrink-0 transition-colors shadow-2xs"
        >
          <RotateCcw className="w-4 h-4 text-amber-700" />
          <span>Sale Return</span>
        </button>

        {/* + Customer */}
        <button
          type="button"
          onClick={() => setIsQuickCustomerModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-extrabold text-xs whitespace-nowrap active:scale-95 shrink-0 transition-colors shadow-2xs"
        >
          <UserPlus className="w-4 h-4 text-sky-700" />
          <span>+ Customer</span>
        </button>

        {/* Estimates / Kaccha Bills */}
        <button
          type="button"
          onClick={() => setIsEstimatesListOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 font-extrabold text-xs whitespace-nowrap active:scale-95 shrink-0 transition-colors shadow-2xs"
        >
          <FileText className="w-4 h-4 text-amber-700" />
          <span>Estimates</span>
        </button>


        {/* Shift Close */}
        <button
          type="button"
          onClick={() => setIsShiftCloseOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 border border-slate-700 text-white font-extrabold text-xs whitespace-nowrap active:scale-95 shrink-0 transition-colors shadow-2xs"
        >
          <Calculator className="w-4 h-4 text-amber-400" />
          <span>Shift Close</span>
        </button>

        {/* Instant Lock (Mobile) */}
        <button
          type="button"
          onClick={lockTerminalManually}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 font-extrabold text-xs whitespace-nowrap active:scale-95 shrink-0 transition-colors shadow-2xs"
        >
          <Lock className="w-4 h-4 text-rose-600" />
          <span>Lock POS</span>
        </button>
      </div>

      {/* Main Terminal Workspace (Split Left Catalog + Right Cart) */}
      <div className="flex-1 flex flex-col lg:flex-row gap-3 sm:gap-4 p-2 sm:p-4 overflow-y-auto lg:overflow-hidden min-h-0">
        {/* Left Column: Product Catalog & Quick Search */}
        <div className="flex-1 flex flex-col min-w-0 space-y-3 lg:overflow-y-auto min-h-0 pr-0 lg:pr-1 pb-24 lg:pb-2">
          {/* Active University Advisory Banner (Dr. Y.S. Parmar UHF Nauni) */}
          {activeAdvisory && (
            <div
              className={`rounded-2xl p-3 flex items-start justify-between gap-3 text-xs shadow-xs border transition-all ${
                activeAdvisory.severity === 'CRITICAL'
                  ? 'bg-rose-50 border-rose-300 text-rose-950'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    activeAdvisory.severity === 'CRITICAL' ? 'text-rose-600' : 'text-amber-600'
                  }`}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="font-extrabold">{activeAdvisory.title}</strong>
                    <span className="text-[10px] font-mono bg-white/80 px-2 py-0.5 rounded-full font-bold uppercase border border-slate-200">
                      {activeAdvisory.source}
                    </span>
                  </div>
                  <p className="text-[11px] mt-1 leading-relaxed">{activeAdvisory.alert_text}</p>
                  {activeAdvisory.recommended_chemicals &&
                    activeAdvisory.recommended_chemicals.length > 0 && (
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        <span className="text-[10px] font-bold uppercase">
                          Recommended Sprays:
                        </span>
                        {activeAdvisory.recommended_chemicals.map((chem) => (
                          <span
                            key={chem}
                            className="bg-white border px-2 py-0.5 rounded-md font-mono text-[10px] font-bold text-slate-800 shadow-xs"
                          >
                            {chem}
                          </span>
                        ))}
                      </div>
                    )}
                </div>
              </div>
              <button
                onClick={() => handleDismissAdvisory(activeAdvisory.id)}
                className="p-1 rounded-lg hover:bg-black/5 text-slate-600"
                title="Dismiss advisory"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Unique Sector Layout Architecture Banner */}
          <SectorLayoutBanner onOpenAgriDoctor={() => setIsAgriDoctorOpen(true)} />

          {/* Restaurant Sector: Active Dine-In Tables & Kitchen KOT Selector */}
          {tenant.sector === 'restaurant' && (
            <RestaurantTableManager />
          )}

          {/* Hardware Sector: Contractor Area & Dimensional Converter */}
          {tenant.sector === 'hardware' && (
            <HardwareDimensionalCalculator />
          )}

          {/* Pre-Product Customer & Pricing Mode Bar */}
          <div className="bg-white rounded-2xl p-2.5 sm:p-3 border border-slate-200/90 shadow-2xs">
            {selectedCustomer ? (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                        {selectedCustomer.name}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-semibold">
                        {selectedCustomer.village}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                        {selectedCustomer.phone}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 font-mono mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span>Khata:</span>
                      <strong className="text-amber-700 font-bold">
                        {formatINR(selectedCustomer.current_balance)}
                      </strong>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-400 text-[10px]">
                        Limit: {formatINR(selectedCustomer.credit_limit)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsCustomerModalOpen(true)}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-xl border border-emerald-200 transition-colors"
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(null)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-slate-100 transition-colors"
                    title="Remove customer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setIsCustomerModalOpen(true)}
                  className="flex-1 py-2 px-3 rounded-xl border border-dashed border-slate-300 hover:border-primary text-slate-600 hover:text-primary text-xs font-bold flex items-center gap-2 transition-all bg-slate-50/50 hover:bg-primary-light/30 truncate"
                >
                  <User className="w-4 h-4 text-primary shrink-0" />
                  <span className="truncate">Select {tenant.labels.customer || 'Customer'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsQuickCustomerModalOpen(true)}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1 shrink-0 transition-colors active:scale-95"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>+ New</span>
                </button>

                {/* Rate Mode Toggle */}
                <div className="flex bg-slate-100 rounded-xl p-0.5 border border-slate-200 text-xs shrink-0 font-bold">
                  <button
                    type="button"
                    onClick={() => setPricingTier('CASH')}
                    className={`px-2.5 py-1 rounded-lg transition-colors ${
                      pricingTier === 'CASH'
                        ? 'bg-primary text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Cash selling rate"
                  >
                    Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => setPricingTier('CREDIT')}
                    className={`px-2.5 py-1 rounded-lg transition-colors ${
                      pricingTier === 'CREDIT'
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title={tenant.labels.ledger || 'Credit rate'}
                  >
                    {tenant.labels.ledger?.split(' ')[0] || 'Credit'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Top Search Bar matching Screen 1 */}
          <div className="md:hidden flex items-center gap-2">
            <div
              onClick={() => setIsSearchPaletteOpen(true)}
              className="flex-1 bg-white border border-slate-200/90 rounded-full px-4 py-2.5 flex items-center justify-between shadow-xs cursor-pointer active:scale-98 transition-all"
            >
              <div className="flex items-center gap-2.5 text-slate-400">
                <Search className="w-4 h-4 text-[#0e525b]" />
                <span className="text-xs text-slate-500 font-medium truncate">
                  Search products, chemical salts...
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCameraModalOpen(true);
                }}
                className="p-1 rounded-full text-slate-500 hover:text-slate-800"
              >
                <Camera className="w-4 h-4 text-slate-600" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setIsVoiceModalOpen(true)}
              className="w-10 h-10 rounded-full bg-rose-50 border border-rose-200/80 flex items-center justify-center text-rose-600 shrink-0 shadow-xs active:scale-95"
              title="Voice billing"
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>

          {/* Desktop Controls Bar */}
          <div className="hidden md:flex bg-white rounded-2xl p-3 sm:p-4 border border-slate-200 shadow-xs flex-wrap items-center justify-between gap-2.5">
            {/* Quick Search Palette Trigger */}
            <div
              onClick={() => setIsSearchPaletteOpen(true)}
              className="flex-1 min-w-[200px] bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl px-3 py-2 flex items-center justify-between cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2 text-slate-400">
                <Search className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-medium text-slate-500 truncate">
                  Search brand, chemical or salt (Ctrl + K)...
                </span>
              </div>
              <div className="flex items-center gap-1">
                <kbd className="hidden sm:inline-block font-mono text-[10px] font-bold text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-xs">
                  Ctrl + K
                </kbd>
              </div>
            </div>

            {/* Action Toolbar: Voice Assistant, Agri-Doctor, Camera Scan, Recent Bills, Shift Close */}
            <div className="flex items-center gap-2">
              {/* Recent Bills (Ctrl + H) */}
              <Button
                variant="outline"
                size="md"
                onClick={() => setIsRecentSalesOpen(true)}
                className="bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 text-xs font-bold gap-1.5 shadow-xs"
                title="Today's Bills, Voiding & Reprint (Ctrl + H)"
              >
                <History className="w-4 h-4 text-slate-600" />
                <span className="hidden sm:inline">Recent Bills</span>
              </Button>

              {/* Shift Close / Cash Drawer Reconciliation */}
              <Button
                variant="outline"
                size="md"
                onClick={() => setIsShiftCloseOpen(true)}
                className="bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-900 text-xs font-bold gap-1.5 shadow-xs"
                title="Day-End Cash Drawer & Shift Close"
              >
                <Calculator className="w-4 h-4 text-amber-700" />
                <span className="hidden sm:inline">Shift Close</span>
              </Button>

              {/* Voice "Speak-to-Bill" Button */}
              <Button
                variant="outline"
                size="md"
                onClick={() => setIsVoiceModalOpen(true)}
                className="bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-700 text-xs font-bold gap-1.5 shadow-xs"
                title="Speak to Bill in Hindi / English (Ctrl + M)"
              >
                <Mic className="w-4 h-4 text-rose-600" />
                <span className="hidden sm:inline">Voice Bill</span>
              </Button>

              {/* Agri-Doctor Compendium Button (Agri Sector Only) */}
              {tenant.sector === 'agri' && (
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setIsAgriDoctorOpen(true)}
                  className="bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800 text-xs font-bold gap-1.5 shadow-xs"
                  title="Look up apple diseases, chemical salts & 200L dosages (Ctrl + D)"
                >
                  <FlaskConical className="w-4 h-4 text-emerald-700" />
                  <span>Agri-Doctor</span>
                </Button>
              )}

              {/* Camera Scan Button */}
              <Button
                variant="primary"
                size="md"
                onClick={() => setIsCameraModalOpen(true)}
                className="bg-primary hover:bg-primary-dark text-white text-xs font-bold gap-1.5 shadow-sm"
              >
                <Camera className="w-4 h-4" />
                <span className="hidden sm:inline">Scan</span>
              </Button>
            </div>
          </div>

          {/* 1-Click Apple Spray Calendar Combos (Strictly for Agri Sector) */}
          {tenant.sector === 'agri' && (
            <SprayBundleSelector
              products={products}
              onBundleAdded={(title, count) =>
                setToast({
                  type: 'success',
                  message: `Added ${count} items from "${title}" to cart`,
                })
              }
            />
          )}

          {/* Category Pills Filter Ribbon */}
          <div className="w-full min-w-0 max-w-full">
            <div
              onWheel={(e) => {
                if (e.deltaY !== 0) {
                  e.currentTarget.scrollLeft += e.deltaY;
                }
              }}
              className="flex items-center gap-2 overflow-x-auto py-1 px-0.5 text-xs select-none no-scrollbar touch-pan-x scroll-smooth flex-nowrap"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {categories.map((cat) => {
                const isActive = selectedCategory.toUpperCase() === cat.toUpperCase();
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 h-9 px-4 rounded-full font-extrabold text-xs inline-flex items-center justify-center whitespace-nowrap transition-all border active:scale-95 shadow-2xs ${
                      isActive
                        ? 'bg-[#0e525b] text-white border-[#0e525b] shadow-xs ring-2 ring-[#0e525b]/20'
                        : 'bg-white text-slate-700 border-slate-200/90 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fast-Moving Catalog Banner & Toggle */}
          {selectedCategory === 'ALL' && (
            <div className="flex items-center justify-between bg-white rounded-2xl px-3.5 py-2 border border-slate-200/90 text-xs shadow-2xs">
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                <span className="font-extrabold text-slate-900 text-xs">
                  {isFastMovingOnly ? 'Popular / Daily Selling Items' : `All Products (${products.length} Items)`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsFastMovingOnly(!isFastMovingOnly)}
                className="font-bold text-[11px] text-[#0e525b] hover:text-[#093c43] bg-[#e8f3f4] hover:bg-[#d6ebee] px-2.5 py-1 rounded-xl transition-colors active:scale-95"
              >
                {isFastMovingOnly ? `View All (${products.length})` : 'Show Popular (24)'}
              </button>
            </div>
          )}

          {/* Product Cards Grid */}
          <div>
            {loading ? (
              <div className="py-20 text-center space-y-2">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0e525b] border-t-transparent mx-auto" />
                <p className="text-xs text-slate-400">Loading catalog from local IndexedDB...</p>
              </div>
            ) : displayedProducts.length === 0 ? (
              <div className="py-20 text-center space-y-2 bg-white rounded-3xl border border-slate-200">
                <Package className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="text-sm font-bold text-slate-800">No products found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  No items match category "{selectedCategory}". Synchronize or search via Ctrl+K.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3.5">
                {displayedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Checkout Cart Panel (Desktop only) */}
        <div className="hidden lg:block w-full lg:w-96 shrink-0 h-full">
          <CartPanel onCheckout={handleProceedToPayment} />
        </div>
      </div>

      {/* Mobile Floating Cart Pill Bar matching Screen 1 */}
      {cartItemCount > 0 && (
        <div className="lg:hidden fixed bottom-4 left-3 right-3 max-w-sm mx-auto bg-[#0e525b] text-white rounded-2xl shadow-xl px-4 py-3 flex items-center justify-between z-30 animate-in slide-in-from-bottom duration-200">
          <button
            type="button"
            onClick={() => setIsMobileCartOpen(true)}
            className="flex items-center gap-2 text-left"
          >
            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
              <ChevronUp className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-xs">
                {cartItemCount} {cartItemCount === 1 ? 'Item' : 'Items'}
              </span>
              <span className="mx-1.5 opacity-60">•</span>
              <span className="font-mono font-black text-sm">
                {formatINR(cartNetAmount)}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={handleProceedToPayment}
            className="bg-white text-[#0e525b] font-extrabold text-xs px-3.5 py-1.5 rounded-xl shadow-xs hover:bg-slate-50 active:scale-95 transition-all flex items-center gap-1"
          >
            <span>Next</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Mobile Expandable Cart Sheet matching Screen 2 */}
      <MobileCartSheet
        isOpen={isMobileCartOpen}
        onClose={() => setIsMobileCartOpen(false)}
        onProceedToCheckout={handleProceedToPayment}
      />

      {/* Modals & Drawers */}
      <BarcodeScannerModal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
      />

      <SearchPaletteModal
        isOpen={isSearchPaletteOpen}
        onClose={() => setIsSearchPaletteOpen(false)}
      />

      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => {
          setIsCheckoutModalOpen(false);
          setKhataAuthHash(undefined);
        }}
        onSaleCompleted={(sale) => {
          setKhataAuthHash(undefined);
          handleSaleCompleted(sale);
        }}
        khataAuthHash={khataAuthHash}
      />

      <ReceiptModal
        isOpen={isReceiptModalOpen}
        sale={completedSale}
        onClose={() => setIsReceiptModalOpen(false)}
        onNewSale={handleNewSale}
      />

      {/* Cashier Mistake Correction & Recent Sales Drawer (Ctrl + H) */}
      <RecentSalesDrawer
        isOpen={isRecentSalesOpen}
        onClose={() => setIsRecentSalesOpen(false)}
        onReprintOrder={(order) => {
          setIsRecentSalesOpen(false);
          const cust = order.customer_id ? customers.find((c) => c.id === order.customer_id) : undefined;
          setCompletedSale({
            order,
            items: (order.items || []).map((it) => ({
              id: it.id,
              order_id: it.order_id,
              product_id: it.product_id,
              batch_no: it.batch_no,
              quantity: it.quantity,
              unit_price: it.unit_price,
              tax_rate: it.tax_rate,
              total_amount: it.total_amount,
              product: {
                id: it.product_id,
                name: it.product_name || 'Agri Product',
                sku: 'SKU',
                barcode: '00000000',
                category: 'Fungicide',
                brand: 'Brand',
                pack_size: 1,
                unit_measure: 'LTR',
                purchase_price: it.unit_price * 0.8,
                retail_price: it.unit_price,
                gst_rate: it.tax_rate,
                current_stock: 10,
                min_stock_level: 2,
                batch_no: it.batch_no,
                expiry_date: '2026-12-31',
                is_active: true,
              },
            })),
            customer: cust,
          });
          setIsReceiptModalOpen(true);
        }}
      />

      {/* Day-End Shift Close & Cash Drawer Reconciliation */}
      <ShiftCloseModal
        isOpen={isShiftCloseOpen}
        onClose={() => setIsShiftCloseOpen(false)}
      />

      {/* Voice Assistant Modal */}
      <VoiceBillingModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        customers={customers}
        products={products}
      />

      {/* Agri-Doctor Research Drawer */}
      <AgriDoctorDrawer
        isOpen={isAgriDoctorOpen}
        onClose={() => setIsAgriDoctorOpen(false)}
        onAdvisoryPinned={(newAdv) => {
          setAdvisories((prev) => [newAdv, ...prev.filter((a) => a.id !== newAdv.id)]);
        }}
      />

      {/* In-POS Khata Settlement Modal */}
      <InPosSettlementModal
        isOpen={isSettlementModalOpen}
        onClose={() => setIsSettlementModalOpen(false)}
      />

      {/* In-POS Sales Return & Restock Modal */}
      <InPosReturnModal
        isOpen={isReturnModalOpen}
        onClose={() => setIsReturnModalOpen(false)}
        onReturnCompleted={() => {
          loadCatalog();
          setToast({ type: 'success', message: 'Return recorded and stock restored' });
        }}
      />

      {/* Inline New Customer Registration Modal */}
      <QuickCustomerModal
        isOpen={isQuickCustomerModalOpen}
        onClose={() => setIsQuickCustomerModalOpen(false)}
        onCustomerCreated={(newCust) => {
          setCustomers((prev) => [newCust, ...prev]);
          setSelectedCustomer(newCust);
          setToast({ type: 'success', message: `Customer ${newCust.name} created & selected` });
        }}
      />

      {/* Customer Search & Selection Modal */}
      <CustomerSelectModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        onSelectCustomer={(c) => {
          setSelectedCustomer(c);
          setToast({ type: 'success', message: `Customer ${c.name} selected for bill` });
        }}
      />

      {/* Estimates & Kaccha Bills Modal */}
      <EstimatesListModal
        isOpen={isEstimatesListOpen}
        onClose={() => setIsEstimatesListOpen(false)}
        onConvertedToCart={() => setToast({ type: 'success', message: 'Estimate converted to active cart!' })}
      />

      {/* Barcode Label / Sticker Generator Modal */}
      <BarcodeStickerModal
        isOpen={isBarcodeStickerOpen}
        onClose={() => setIsBarcodeStickerOpen(false)}
      />

      {/* Retail Fast-Finger Keyboard Shortcuts Sheet */}
      <KeyboardHelpModal
        isOpen={isKeyboardHelpOpen}
        onClose={() => setIsKeyboardHelpOpen(false)}
        onOpenCustomize={() => setIsCustomizeHotkeysOpen(true)}
      />

      {/* Customizable Hotkeys & Buttons Modal */}
      <CustomizeHotkeysModal
        isOpen={isCustomizeHotkeysOpen}
        onClose={() => setIsCustomizeHotkeysOpen(false)}
        onSaved={() => setPosCustomSettings(getPosCustomSettings())}
      />

      {/* Held / Parked Carts Modal */}
      <HeldCartsModal
        isOpen={isHeldCartsOpen}
        onClose={() => setIsHeldCartsOpen(false)}
        onCartRecalled={() => setToast({ type: 'success', message: 'Held cart restored to active counter!' })}
      />

      {/* Toast Notification */}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Fast-Finger POS Hotkey Status Ribbon (Desktop & Tablet) */}
      <div className="hidden md:flex items-center justify-between px-4 py-1.5 bg-slate-900 border-t border-slate-800 text-[11px] text-slate-300 fixed bottom-0 left-0 right-0 z-30 shadow-lg">
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1 shrink-0">
            <Keyboard className="w-3.5 h-3.5" />
            <span>POS Hotkeys:</span>
          </span>

          {posCustomSettings.buttons.showSearch && (
            <button
              type="button"
              onClick={() => setIsSearchPaletteOpen(true)}
              className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            >
              <kbd className="font-mono font-bold text-[10px] text-amber-400">{posCustomSettings.hotkeys.search}</kbd>
              <span>Search</span>
            </button>
          )}

          {posCustomSettings.buttons.showCash && (
            <button
              type="button"
              onClick={() => handleFastTender('CASH')}
              className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            >
              <kbd className="font-mono font-bold text-[10px] text-emerald-400">{posCustomSettings.hotkeys.tenderCash}</kbd>
              <span>Cash</span>
            </button>
          )}

          {posCustomSettings.buttons.showUpi && (
            <button
              type="button"
              onClick={() => handleFastTender('UPI')}
              className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            >
              <kbd className="font-mono font-bold text-[10px] text-sky-400">{posCustomSettings.hotkeys.tenderUpi}</kbd>
              <span>UPI / QR</span>
            </button>
          )}

          {posCustomSettings.buttons.showKhata && (
            <button
              type="button"
              onClick={() => handleFastTender('KHATA')}
              className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            >
              <kbd className="font-mono font-bold text-[10px] text-amber-400">{posCustomSettings.hotkeys.tenderKhata}</kbd>
              <span>Khata</span>
            </button>
          )}

          {posCustomSettings.buttons.showHoldCart && (
            <button
              type="button"
              onClick={handleParkCart}
              className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            >
              <kbd className="font-mono font-bold text-[10px] text-purple-400">{posCustomSettings.hotkeys.parkCart}</kbd>
              <span>Hold Cart</span>
            </button>
          )}

          {posCustomSettings.buttons.showRecallCart && (
            <button
              type="button"
              onClick={() => setIsHeldCartsOpen(true)}
              className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            >
              <kbd className="font-mono font-bold text-[10px] text-amber-400">{posCustomSettings.hotkeys.recallCart}</kbd>
              <span>Recall {heldCarts.length > 0 && `(${heldCarts.length})`}</span>
            </button>
          )}

          {posCustomSettings.buttons.showCustomer && (
            <button
              type="button"
              onClick={() => setIsCustomerModalOpen(true)}
              className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            >
              <kbd className="font-mono font-bold text-[10px] text-teal-400">{posCustomSettings.hotkeys.customerSelect}</kbd>
              <span>Customer</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-2">
          {/* Instant Counter Security Lock */}
          <button
            type="button"
            onClick={lockTerminalManually}
            className="px-2 py-0.5 rounded-md bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 flex items-center gap-1 cursor-pointer transition-colors shrink-0 text-[10px] font-bold"
            title="Lock Counter Terminal Immediately (Ctrl+L)"
          >
            <Lock className="w-3 h-3 text-rose-400" />
            <span>Lock</span>
          </button>

          {/* 1-Click Customize Hotkeys & Buttons */}
          <button
            type="button"
            onClick={() => setIsCustomizeHotkeysOpen(true)}
            className="px-2 py-0.5 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 flex items-center gap-1 cursor-pointer transition-colors shrink-0 text-[10px] font-bold"
            title="Customize POS Keyboard Shortcuts & Buttons"
          >
            <Sliders className="w-3 h-3 text-amber-400" />
            <span>Customize Keys</span>
          </button>

          <button
            type="button"
            onClick={() => setIsKeyboardHelpOpen(true)}
            className="text-[10px] text-slate-400 hover:text-amber-400 flex items-center gap-1 font-bold transition-colors cursor-pointer shrink-0"
          >
            <span>All Shortcuts ({posCustomSettings.hotkeys.helpSheet})</span>
          </button>
        </div>
      </div>

      {/* Terminal Hard-Lock Security Overlay (45s Inactivity / High-Value Credit Authorization) */}
      <TerminalLockModal
        isOpen={isTerminalLocked}
        onUnlock={(authHash) => {
          unlockTerminal(authHash);
        }}
        reason={terminalLockReason}
        amountRupees={terminalAuthAmount}
        cashierName="Counter Cashier (Mohit Sharma)"
      />

      {/* Electronics IMEI Prompt Modal */}
      <ImeiCaptureModal
        isOpen={isImeiModalOpen}
        onClose={() => setIsImeiModalOpen(false)}
        productName={pendingImeiProduct}
        onConfirm={(imei) => {
          setToast({
            type: 'success',
            message: `Linked IMEI: ${imei} to ${pendingImeiProduct}`,
          });
        }}
      />
    </div>
  );
};
