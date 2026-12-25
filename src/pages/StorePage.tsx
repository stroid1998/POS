import React, { useEffect, useState, useMemo } from 'react';
import { Product } from '../types/database';
import { storeService } from '../services/storeService';
import { useStoreCartStore } from '../store/useStoreCartStore';
import { ProductCard } from '../components/store/ProductCard';
import { StoreCartDrawer } from '../components/store/StoreCartDrawer';
import { StoreCheckoutModal } from '../components/store/StoreCheckoutModal';
import { OrderConfirmationModal } from '../components/store/OrderConfirmationModal';
import { EmptyState } from '../components/ui/EmptyState';
import { CardSkeleton } from '../components/ui/Skeleton';
import { useTenant } from '../context/TenantContext';
import {
  Search,
  ShoppingBag,
  RefreshCw,
  Leaf,
  Package,
} from 'lucide-react';

export const StorePage: React.FC = () => {
  const { tenant } = useTenant();
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedBrand, setSelectedBrand] = useState('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'price_low' | 'price_high'>('name');

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [verifyPhone, setVerifyPhone] = useState('');
  const [verifiedTier, setVerifiedTier] = useState<{
    matched: boolean;
    isCreditCustomer: boolean;
    customerName?: string;
  } | null>(null);
  const [isVerifyingPhone, setIsVerifyingPhone] = useState(false);

  const { items, addItem, updateQuantity, getItemCount, setLastOrder, lastOrder, clearCart } =
    useStoreCartStore();

  useEffect(() => {
    loadCatalog();
  }, []);

  const handleVerifyPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyPhone.trim()) return;
    setIsVerifyingPhone(true);
    try {
      const res = await storeService.verifyCustomerTierByPhone(verifyPhone);
      setVerifiedTier(res);
    } finally {
      setIsVerifyingPhone(false);
    }
  };

  const loadCatalog = async () => {
    setIsLoading(true);
    try {
      const [products, cats, brandList] = await Promise.all([
        storeService.getCatalog(),
        storeService.getCategories(),
        storeService.getBrands(),
      ]);
      setCatalog(products);
      setCategories(cats);
      setBrands(brandList);
    } catch (err) {
      console.error('Failed to load store catalog:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    let result = catalog;

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          (p.technical_name && p.technical_name.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (selectedCategory !== 'ALL') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Brand filter
    if (selectedBrand !== 'ALL') {
      result = result.filter((p) => p.brand === selectedBrand);
    }

    // Sort
    switch (sortBy) {
      case 'price_low':
        result = [...result].sort((a, b) => a.retail_price - b.retail_price);
        break;
      case 'price_high':
        result = [...result].sort((a, b) => b.retail_price - a.retail_price);
        break;
      default:
        result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [catalog, searchQuery, selectedCategory, selectedBrand, sortBy]);

  // Get cart quantity for a specific product
  const getCartQty = (productId: string) => {
    const item = items.find((i) => i.product.id === productId);
    return item?.quantity || 0;
  };

  const itemCount = getItemCount();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Announcement Bar */}
      <div className="bg-emerald-950 text-emerald-100 text-[11px] font-semibold py-2 px-4 text-center">
        <span>100% Genuine Agri Inputs • Same-Day Dispatch in Theog &amp; Shimla • Store Pickup Available</span>
      </div>

      {/* Sticky E-Commerce Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Leaf className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-black text-slate-900 text-sm sm:text-base truncate">
                {tenant.business_name}
              </div>
              <div className="text-[11px] font-semibold text-emerald-700 truncate">
                {tenant.store_settings.address || 'Shali Bazar, Theog, Shimla'}
              </div>
            </div>
          </div>

          {/* Inline Header Search (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search seeds, pesticides, fertilizers, brands..."
              className="w-full pl-10 pr-4 py-2 text-xs rounded-full bg-slate-100 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-all"
            />
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative px-3.5 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 shadow-sm cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart</span>
              {itemCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black leading-none">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Always-visible Mobile Search Bar */}
        <div className="md:hidden px-4 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search seeds, pesticides, fertilizers..."
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-full bg-slate-100 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 pb-16 space-y-8">
        {/* Modern Split Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 text-white p-7 sm:p-10 shadow-xl">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-bold border border-white/15">
                <Leaf className="w-3.5 h-3.5" />
                <span>Trusted by Apple &amp; Vegetable Growers in Himachal</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.1]">
                Your Complete Agri-Input Store, Now Online.
              </h1>
              <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed max-w-xl">
                Browse genuine crop protection, foliar nutrients, fertilizers, and orchard equipment from {tenant.business_name}. Order online for fast village delivery or counter pickup.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#catalog-section"
                  className="px-6 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm transition-all shadow-md"
                >
                  Shop All Products
                </a>
                <a
                  href="#credit-verify"
                  className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 transition-all"
                >
                  Registered Customer Login
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                <div className="text-2xl font-black">{catalog.length}+</div>
                <div className="text-xs font-semibold text-emerald-200 mt-0.5">Genuine Products</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                <div className="text-2xl font-black">{brands.length}+</div>
                <div className="text-xs font-semibold text-emerald-200 mt-0.5">Top Agri Brands</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                <div className="text-2xl font-black">Same Day</div>
                <div className="text-xs font-semibold text-emerald-200 mt-0.5">Counter Pickup</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                <div className="text-2xl font-black">100%</div>
                <div className="text-xs font-semibold text-emerald-200 mt-0.5">GST Billed</div>
              </div>
            </div>
          </div>
          <div className="absolute -right-16 -bottom-16 w-80 h-80 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />
        </section>

        {/* Shop by Category Pills */}
        {categories.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-black text-slate-900">Shop by Category</h2>
              {selectedCategory !== 'ALL' && (
                <button
                  onClick={() => setSelectedCategory('ALL')}
                  className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  View All
                </button>
              )}
            </div>
            <div className="flex items-center gap-2.5 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedCategory('ALL')}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === 'ALL'
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-400'
                }`}
              >
                All Products
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </section>
        )}

      {/* Credit Customer Mobile Verification Bar */}
      <form
        onSubmit={handleVerifyPhone}
        className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
      >
        <div className="text-xs font-semibold text-slate-700">
          {verifiedTier?.matched ? (
            verifiedTier.isCreditCustomer ? (
              <span className="text-emerald-700 font-bold">
                Verified Member: {verifiedTier.customerName} (Member rates active)
              </span>
            ) : (
              <span className="text-slate-700">
                Verified Customer: {verifiedTier.customerName} (Standard rates active)
              </span>
            )
          ) : verifiedTier && !verifiedTier.matched ? (
            <span className="text-amber-700">
              Number not found — showing Standard rates. Your order will be reviewed at the counter.
            </span>
          ) : (
            <span>Registered customer? Verify your 10-digit mobile for your account rate.</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="tel"
            value={verifyPhone}
            onChange={(e) => setVerifyPhone(e.target.value)}
            placeholder="10-digit mobile"
            maxLength={10}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 w-36"
          />
          <button
            type="submit"
            disabled={isVerifyingPhone}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold disabled:opacity-50"
          >
            {isVerifyingPhone ? 'Checking...' : 'Verify'}
          </button>
        </div>
      </form>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs text-center">
          <div className="text-xl sm:text-2xl font-black text-slate-900">{catalog.length}</div>
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">Products</div>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs text-center">
          <div className="text-xl sm:text-2xl font-black text-slate-900">{categories.length}</div>
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">Categories</div>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs text-center">
          <div className="text-xl sm:text-2xl font-black text-slate-900">{brands.length}</div>
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">Brands</div>
        </div>
      </div>

      {/* Search, Filters & Sort */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search pesticides, fungicides, seeds, tools..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium"
          />
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium bg-white w-full md:w-36"
        >
          <option value="ALL">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        {/* Brand Filter */}
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium bg-white w-full md:w-36"
        >
          <option value="ALL">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium bg-white w-full md:w-36"
        >
          <option value="name">Sort: Name A–Z</option>
          <option value="price_low">Sort: Price Low → High</option>
          <option value="price_high">Sort: Price High → Low</option>
        </select>

        {/* Refresh */}
        <button
          onClick={loadCatalog}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shadow-2xs shrink-0"
          title="Refresh Catalog"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
        </button>
      </div>

      {/* Active Filter Badges */}
      {(selectedCategory !== 'ALL' || selectedBrand !== 'ALL' || searchQuery.trim()) && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500">Active Filters:</span>
          {searchQuery.trim() && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center gap-1.5">
              🔍 "{searchQuery}"
              <button onClick={() => setSearchQuery('')} className="text-emerald-600 hover:text-emerald-900 font-black">×</button>
            </span>
          )}
          {selectedCategory !== 'ALL' && (
            <span className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-bold flex items-center gap-1.5">
              📦 {selectedCategory}
              <button onClick={() => setSelectedCategory('ALL')} className="text-blue-600 hover:text-blue-900 font-black">×</button>
            </span>
          )}
          {selectedBrand !== 'ALL' && (
            <span className="px-2.5 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-800 text-[11px] font-bold flex items-center gap-1.5">
              🏷️ {selectedBrand}
              <button onClick={() => setSelectedBrand('ALL')} className="text-purple-600 hover:text-purple-900 font-black">×</button>
            </span>
          )}
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('ALL');
              setSelectedBrand('ALL');
            }}
            className="text-[11px] font-bold text-slate-500 hover:text-slate-900 underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Product Grid */}
      {isLoading ? (
        <div className="py-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
            <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Loading store products &amp; inventory balances...</span>
          </div>
          <CardSkeleton count={8} />
        </div>
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No Products Found"
          description={
            searchQuery || selectedCategory !== 'ALL' || selectedBrand !== 'ALL'
              ? 'No items matched your current filter criteria. Reset your filters to browse the full catalog.'
              : 'Our store inventory is currently being updated. Please check back shortly.'
          }
          actionLabel={
            searchQuery || selectedCategory !== 'ALL' || selectedBrand !== 'ALL'
              ? 'Reset All Filters'
              : undefined
          }
          onAction={() => {
            setSearchQuery('');
            setSelectedCategory('ALL');
            setSelectedBrand('ALL');
          }}
        />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500">
              Showing {filteredProducts.length} of {catalog.length} products
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={addItem}
                cartQuantity={getCartQty(product.id)}
                onUpdateQuantity={updateQuantity}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>
        </>
      )}

      {/* Floating Cart Button (Mobile) */}
      {itemCount > 0 && (
        <div className="fixed bottom-4 left-3 right-3 md:hidden z-40">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full px-5 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-between shadow-xl shadow-emerald-600/30 transition-all active:scale-[0.98]"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              <span>{itemCount} item{itemCount > 1 ? 's' : ''} in cart</span>
            </div>
            <span className="font-black">
              ₹{useStoreCartStore.getState().getNetAmount().toLocaleString('en-IN')}
            </span>
          </button>
        </div>
      )}

      {/* Modals & Drawers */}
      <StoreCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <StoreCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderPlaced={(order) => {
          setIsCheckoutOpen(false);
          setLastOrder(order);
          setIsConfirmationOpen(true);
          clearCart();
          loadCatalog(); // Refresh stock
        }}
      />

      <OrderConfirmationModal
        isOpen={isConfirmationOpen}
        onClose={() => {
          setIsConfirmationOpen(false);
          setLastOrder(null);
        }}
        order={lastOrder}
      />

      {/* Mobile-Friendly Product Detail Modal / Bottom Sheet */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-4 max-h-[88vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                  {selectedProduct.category?.replace(/_/g, ' ') || 'Agri Input'}
                </span>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-1.5">
                  {selectedProduct.name}
                </h3>
                {selectedProduct.brand && (
                  <p className="text-xs font-semibold text-slate-500">{selectedProduct.brand}</p>
                )}
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold"
              >
                Close
              </button>
            </div>

            {(selectedProduct as any).image_url ? (
              <img
                src={(selectedProduct as any).image_url}
                alt={selectedProduct.name}
                className="w-full h-48 object-contain rounded-2xl bg-slate-50 border border-slate-100"
              />
            ) : (
              <div className="w-full h-36 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
                <Package className="w-12 h-12 opacity-60" />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="text-slate-400 font-semibold">Pack / Unit</div>
                <div className="font-bold text-slate-800 mt-0.5">
                  {(selectedProduct as any).unit || (selectedProduct as any).unit_type || 'UNIT'}
                </div>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="text-slate-400 font-semibold">Availability</div>
                <div className="font-bold text-emerald-700 mt-0.5">
                  {(selectedProduct.current_stock ?? 0) > 0 ? 'In Stock' : 'Out of Stock'}
                </div>
              </div>
            </div>

            {(selectedProduct.technical_name || selectedProduct.description) && (
              <div className="space-y-1.5 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                {selectedProduct.technical_name && (
                  <div>
                    <span className="font-bold text-slate-700">Composition: </span>
                    <span className="text-slate-600">{selectedProduct.technical_name}</span>
                  </div>
                )}
                {selectedProduct.description && (
                  <div>
                    <span className="font-bold text-slate-700">Details &amp; Usage: </span>
                    <span className="text-slate-600">{selectedProduct.description}</span>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div>
                <div className="text-[11px] text-slate-400 font-semibold">Price</div>
                <div className="text-xl font-black text-slate-900">
                  ₹{(selectedProduct.retail_price ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <button
                onClick={() => {
                  addItem(selectedProduct);
                  setSelectedProduct(null);
                }}
                disabled={(selectedProduct.current_stock ?? 0) <= 0}
                className="px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm disabled:opacity-40"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
      </main>

      {/* Sticky Mobile Bottom Cart Bar */}
      {itemCount > 0 && (
        <div className="fixed bottom-3 left-3 right-3 z-40 md:hidden">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full py-3.5 px-5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm shadow-xl flex items-center justify-between active:scale-[0.98] transition-all"
          >
            <span>{itemCount} {itemCount === 1 ? 'item' : 'items'} in Cart</span>
            <span className="inline-flex items-center gap-1.5 bg-amber-400 text-slate-950 px-3 py-1 rounded-full text-xs font-black">
              View Cart <ShoppingBag className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      )}

      {/* Professional E-Commerce Footer */}
      <footer id="about-store" className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-white font-black text-sm">
              <Leaf className="w-4 h-4 text-emerald-400" />
              <span>{tenant.business_name}</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              {tenant.store_settings.address || 'Shali Bazar, Theog, Shimla, Himachal Pradesh'}
            </p>
            <p className="text-slate-400">
              Authorized dealer for genuine crop protection, seeds, fertilizers, and orchard care.
            </p>
          </div>
          <div className="space-y-2">
            <div className="text-white font-bold text-sm">Quick Links</div>
            <ul className="space-y-1.5 text-slate-400">
              <li><a href="#catalog-section" className="hover:text-white">Browse Catalog</a></li>
              <li><a href="#credit-verify" className="hover:text-white">Registered Customer Verification</a></li>
            </ul>
          </div>
          <div className="space-y-2">
            <div className="text-white font-bold text-sm">Store Hours &amp; Support</div>
            <p className="text-slate-400">Monday – Saturday: 9:00 AM – 7:00 PM</p>
            <p className="text-slate-400">Orders placed online are confirmed by our counter team.</p>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} {tenant.business_name}. All rights reserved.
        </div>
      </footer>
    </div>
  );
};
