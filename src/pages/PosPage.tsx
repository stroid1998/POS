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
import { Toast } from '../components/ui/Toast';
import {
  searchLocalProducts,
  searchLocalCustomers,
  getActiveAdvisories,
  dismissLocalAdvisory,
} from '../lib/db';
import { Product, Customer, UniversityAdvisory } from '../types/database';
import { CompletedSale } from '../lib/receipt';
import { useBarcodeScanner } from '../hooks/useBarcodeScanner';
import { useSync } from '../hooks/useSync';
import { useCartStore } from '../store/useCartStore';
import { formatINR } from '../lib/utils';

export const PosPage: React.FC = () => {
  const navigate = useNavigate();
  const cartItemCount = useCartStore((state) => state.getItemCount());
  const cartNetAmount = useCartStore((state) => state.getNetAmount());
  const [isMobileCartOpen, setIsMobileCartOpen] = useState<boolean>(false);
  const { isSyncing } = useSync();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [advisories, setAdvisories] = useState<UniversityAdvisory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [loading, setLoading] = useState<boolean>(true);

  // Modals state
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
  const [completedSale, setCompletedSale] = useState<CompletedSale | null>(null);

  // Live IST Clock
  const [currentTime, setCurrentTime] = useState<string>('');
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

  // Load products from local Dexie database
  const loadCatalog = async () => {
    try {
      const results = await searchLocalProducts('');
      if (selectedCategory === 'ALL') {
        setProducts(results);
      } else {
        setProducts(results.filter((p) => p.category.toUpperCase() === selectedCategory.toUpperCase()));
      }
    } catch (err) {
      console.error('Error loading POS catalog from Dexie:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load customers for voice entity recognition
  const loadCustomers = async () => {
    try {
      const results = await searchLocalCustomers('');
      setCustomers(results);
    } catch (err) {
      console.error('Error loading customers for POS:', err);
    }
  };

  // Load active university advisories
  const loadAdvisories = async () => {
    try {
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
  }, [selectedCategory, isSyncing]);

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

  const categories = [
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
    <div className="fixed inset-0 z-50 bg-[#f0f5f7] flex flex-col overflow-hidden select-none">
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
            <div className="w-6 h-6 rounded-lg bg-emerald-600 flex items-center justify-center font-black text-white text-xs">
              <Store className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-extrabold text-xs text-white tracking-wide">KANWAR POS TERMINAL</span>
              <span className="text-[10px] text-emerald-400 font-mono ml-2">Theog Hub</span>
            </div>
          </div>
        </div>

        {/* Center: In-POS Operations Action Toolbar (Recent Bills, Receive Khata, Sale Return, + Customer) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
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

          {/* Drawer / Shift Snapshot */}
          <button
            type="button"
            onClick={() => setIsShiftCloseOpen(true)}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
            title="Day-End Cash Drawer & Shift Close"
          >
            <Calculator className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden lg:inline">Shift</span>
          </button>
        </div>

        {/* Right: Tools & Live Clock */}
        <div className="flex items-center gap-2">
          {/* Agri-Doctor (Ctrl + D) */}
          <button
            type="button"
            onClick={() => setIsAgriDoctorOpen(true)}
            className="hidden xl:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-900/60 border border-emerald-700/50 text-emerald-300 text-xs font-bold hover:bg-emerald-800/60"
            title="Agri-Doctor Compendium (Ctrl + D)"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Doctor</span>
          </button>

          {/* Live IST Clock */}
          <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 font-mono text-[11px]">
            <Clock className="w-3 h-3 text-slate-400" />
            <span>{currentTime}</span>
          </div>
        </div>
      </header>

      {/* Main Terminal Workspace (Split Left Catalog + Right Cart) */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-3 sm:p-4 overflow-hidden">
        {/* Left Column: Product Catalog & Quick Search */}
        <div className="flex-1 flex flex-col min-w-0 space-y-3.5">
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

        {/* Mobile Top Search Bar matching Screen 1 */}
        <div className="md:hidden flex items-center gap-2">
          <div
            onClick={() => setIsSearchPaletteOpen(true)}
            className="flex-1 bg-white border border-slate-200/90 rounded-full px-4 py-2.5 flex items-center justify-between shadow-xs cursor-pointer active:scale-98 transition-all"
          >
            <div className="flex items-center gap-2.5 text-slate-400">
              <Search className="w-4 h-4 text-[#0e525b]" />
              <span className="text-xs text-slate-500 font-medium truncate">Search products, chemical salts...</span>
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

            {/* Agri-Doctor Compendium Button */}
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

            {/* Camera Scan Button */}
            <Button
              variant="primary"
              size="md"
              onClick={() => setIsCameraModalOpen(true)}
              className="bg-[#0e525b] hover:bg-[#093c43] text-xs font-bold gap-1.5 shadow-sm"
            >
              <Camera className="w-4 h-4" />
              <span className="hidden sm:inline">Scan</span>
            </Button>
          </div>
        </div>

        {/* 1-Click Apple Spray Calendar Combos */}
        <SprayBundleSelector
          products={products}
          onBundleAdded={(title, count) =>
            setToast({
              type: 'success',
              message: `Added ${count} items from "${title}" to cart`,
            })
          }
        />

        {/* Category Pills Filter matching Screen 1 */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs select-none no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full font-bold transition-all whitespace-nowrap text-xs ${
                selectedCategory.toUpperCase() === cat.toUpperCase()
                  ? 'bg-[#0e525b] text-white shadow-xs'
                  : 'bg-white border border-slate-200/90 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Cards Grid: 2-column on mobile, 3-column on desktop */}
        <div className="flex-1 overflow-y-auto pr-1 pb-28 md:pb-2">
          {loading ? (
            <div className="py-20 text-center space-y-2">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0e525b] border-t-transparent mx-auto" />
              <p className="text-xs text-slate-400">Loading catalog from local IndexedDB...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center space-y-2 bg-white rounded-3xl border border-slate-200">
              <Package className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No products found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No items match category "{selectedCategory}". Synchronize or search via Ctrl+K.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3.5">
              {products.map((product) => (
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
        <div className="lg:hidden fixed bottom-20 left-3 right-3 max-w-sm mx-auto bg-[#0e525b] text-white rounded-2xl shadow-xl px-4 py-3 flex items-center justify-between z-30 animate-in slide-in-from-bottom duration-200">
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
        onClose={() => setIsCheckoutModalOpen(false)}
        onSaleCompleted={handleSaleCompleted}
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
          setToast({ type: 'success', message: `Customer ${newCust.name} created & selected` });
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};
