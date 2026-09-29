import { create } from 'zustand';
import { DiscountCode, LoyaltyPoint, Customer } from '../types/database';
import { marketingService, CampaignTemplate } from '../services/marketingService';

interface MarketingState {
  discountCodes: DiscountCode[];
  loyaltySummaries: Array<{ customer: Customer; totalPoints: number; lastActivity?: string }>;
  campaignTemplates: CampaignTemplate[];
  activeTab: 'coupons' | 'loyalty' | 'campaigns';
  searchQuery: string;
  selectedCustomer: Customer | null;
  customerLedger: LoyaltyPoint[];
  isLoading: boolean;

  // Actions
  setActiveTab: (tab: 'coupons' | 'loyalty' | 'campaigns') => void;
  setSearchQuery: (query: string) => void;
  setSelectedCustomer: (customer: Customer | null) => void;

  fetchDiscountCodes: () => Promise<void>;
  createDiscountCode: (data: Omit<DiscountCode, 'id' | 'times_used' | 'created_at'>) => Promise<DiscountCode>;
  toggleDiscountCode: (id: string, is_active: boolean) => Promise<void>;
  deleteDiscountCode: (id: string) => Promise<void>;

  fetchLoyaltySummaries: () => Promise<void>;
  fetchCustomerLedger: (customerId: string) => Promise<void>;
  adjustLoyaltyPoints: (data: Omit<LoyaltyPoint, 'id' | 'created_at'>) => Promise<void>;

  fetchCampaignTemplates: () => void;
  createCampaignTemplate: (data: Omit<CampaignTemplate, 'id' | 'created_at'>) => void;
}

export const useMarketingStore = create<MarketingState>((set, get) => ({
  discountCodes: [],
  loyaltySummaries: [],
  campaignTemplates: [],
  activeTab: 'coupons',
  searchQuery: '',
  selectedCustomer: null,
  customerLedger: [],
  isLoading: false,

  setActiveTab: (activeTab) => set({ activeTab }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCustomer: (selectedCustomer) => set({ selectedCustomer }),

  fetchDiscountCodes: async () => {
    set({ isLoading: true });
    try {
      const data = await marketingService.getDiscountCodes();
      set({ discountCodes: data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  createDiscountCode: async (data) => {
    const created = await marketingService.createDiscountCode(data);
    set((state) => ({
      discountCodes: [created, ...state.discountCodes],
    }));
    return created;
  },

  toggleDiscountCode: async (id, is_active) => {
    await marketingService.toggleDiscountCode(id, is_active);
    set((state) => ({
      discountCodes: state.discountCodes.map((c) => (c.id === id ? { ...c, is_active } : c)),
    }));
  },

  deleteDiscountCode: async (id) => {
    await marketingService.deleteDiscountCode(id);
    set((state) => ({
      discountCodes: state.discountCodes.filter((c) => c.id !== id),
    }));
  },

  fetchLoyaltySummaries: async () => {
    set({ isLoading: true });
    try {
      const list = await marketingService.getAllLoyaltySummaries();
      set({ loyaltySummaries: list, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchCustomerLedger: async (customerId: string) => {
    try {
      const ledger = await marketingService.getCustomerLoyaltyLedger(customerId);
      set({ customerLedger: ledger });
    } catch {
      set({ customerLedger: [] });
    }
  },

  adjustLoyaltyPoints: async (data) => {
    await marketingService.adjustLoyaltyPoints(data);
    await get().fetchLoyaltySummaries();
    if (get().selectedCustomer?.id === data.customer_id) {
      await get().fetchCustomerLedger(data.customer_id);
    }
  },

  fetchCampaignTemplates: () => {
    const list = marketingService.getCampaignTemplates();
    set({ campaignTemplates: list });
  },

  createCampaignTemplate: (data) => {
    const item = marketingService.saveCampaignTemplate(data);
    set((state) => ({
      campaignTemplates: [item, ...state.campaignTemplates],
    }));
  },
}));
