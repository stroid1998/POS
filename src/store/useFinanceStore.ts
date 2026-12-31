import { create } from 'zustand';
import { Account, JournalEntry, AccountType } from '../types/database';
import { financeService, ArApSummary, GstTaxSummary } from '../services/financeService';

interface FinanceState {
  accounts: Account[];
  journalEntries: JournalEntry[];
  arapSummary: ArApSummary | null;
  gstSummary: GstTaxSummary | null;
  activeTab: 'accounts' | 'journal' | 'arap' | 'gst';
  selectedAccountType: AccountType | 'ALL';
  searchQuery: string;
  isLoading: boolean;

  // Actions
  setActiveTab: (tab: 'accounts' | 'journal' | 'arap' | 'gst') => void;
  setSelectedAccountType: (type: AccountType | 'ALL') => void;
  setSearchQuery: (query: string) => void;

  fetchAccounts: () => Promise<void>;
  createAccount: (data: Omit<Account, 'id' | 'created_at'>) => Promise<Account>;
  fetchJournalEntries: () => Promise<void>;
  postJournalVoucher: (data: {
    date: string;
    debitAccountId: string;
    creditAccountId: string;
    amount: number;
    description: string;
    referenceType?: string;
    referenceId?: string;
  }) => Promise<void>;
  fetchArApSummary: () => Promise<void>;
  fetchGstSummary: () => Promise<void>;
  resetOpeningBalances: () => Promise<void>;
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
  accounts: [],
  journalEntries: [],
  arapSummary: null,
  gstSummary: null,
  activeTab: 'accounts',
  selectedAccountType: 'ALL',
  searchQuery: '',
  isLoading: false,

  setActiveTab: (activeTab) => set({ activeTab }),
  setSelectedAccountType: (selectedAccountType) => set({ selectedAccountType }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  fetchAccounts: async () => {
    set({ isLoading: true });
    try {
      const list = await financeService.getAccounts();
      set({ accounts: list, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  createAccount: async (data) => {
    const created = await financeService.createAccount(data);
    set((state) => ({
      accounts: [...state.accounts, created].sort((a, b) => a.code.localeCompare(b.code)),
    }));
    return created;
  },

  fetchJournalEntries: async () => {
    set({ isLoading: true });
    try {
      const entries = await financeService.getJournalEntries();
      set({ journalEntries: entries, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  postJournalVoucher: async (data) => {
    await financeService.postJournalVoucher(data);
    await get().fetchAccounts();
    await get().fetchJournalEntries();
  },

  fetchArApSummary: async () => {
    set({ isLoading: true });
    try {
      const summary = await financeService.getArApSummary();
      set({ arapSummary: summary, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchGstSummary: async () => {
    set({ isLoading: true });
    try {
      const summary = await financeService.getGstTaxSummary();
      set({ gstSummary: summary, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  resetOpeningBalances: async () => {
    set({ isLoading: true });
    try {
      await financeService.resetOpeningBalances();
      await get().fetchAccounts();
      await get().fetchArApSummary();
      await get().fetchGstSummary();
    } finally {
      set({ isLoading: false });
    }
  },
}));
