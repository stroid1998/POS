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
    <div className="space-y-5 pb-12">
      {/* Store Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-emerald-950 text-white p-6 sm:p-8 shadow-2xl border border-emerald-600/30">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-emerald-200 text-xs font-bold border border-white/10">
              <Leaf className="w-3.5 h-3.5" />
              <span>{tenant.business_name} {tenant.store_settings.address ? `— ${tenant.store_settings.address}` : ''}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
              Online Store & Product Catalog
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed max-w-lg">
              Browse our complete range of pesticides, fungicides, fertilizers, seeds, and orchard tools.
              Place orders online — pick up in store or get delivery to your village.
            </p>
          </div>

          {/* Cart Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="self-start md:self-center relative px-5 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white font-bold text-sm flex items-center gap-2.5 transition-all active:scale-95 shadow-lg"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>View Cart</span>
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-amber-500 text-slate-950 text-xs font-black flex items-center justify-center shadow-md animate-in zoom-in duration-150">
                {itemCount}
              </span>
            )}
          </button>
        </div>

        {/* Decorative elements */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />
        <div className="absolute -left-20 -top-20 w-48 h-48 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />
      </div>

      {/* Credit Customer Mobile Verification Bar */}
      <form
        onSubmit={handleVerifyPhone}
        className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
      >
        <div className="text-xs font-semibold text-slate-700">
          {verifiedTier?.matched ? (
            verifiedTier.isCreditCustomer ? (
              <span className="text-emerald-700 font-bold">
                Verified Credit Customer: {verifiedTier.customerName} (Credit rates active)
              </span>
            ) : (
              <span className="text-slate-700">
                Verified Customer: {verifiedTier.customerName} (General rates active)
              </span>
            )
          ) : verifiedTier && !verifiedTier.matched ? (
            <span className="text-amber-700">
              Number not found — showing General rates. Your order will be reviewed at the counter.
            </span>
          ) : (
            <span>Existing Khata / Credit customer? Verify your 10-digit mobile for your rate.</span>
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
    </div>
  );
};
