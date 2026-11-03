import { create } from 'zustand';
import { Lead, LeadStage, CrmInteraction, Customer } from '../types/database';
import { crmService } from '../services/crmService';

interface CrmState {
  leads: Lead[];
  interactions: Record<string, CrmInteraction[]>;
  isLoading: boolean;
  searchQuery: string;
  selectedStage: LeadStage | 'ALL';
  selectedVillage: string | 'ALL';
  selectedLead: Lead | null;
  activeTab: 'kanban' | 'list' | 'followups' | 'analytics';

  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedStage: (stage: LeadStage | 'ALL') => void;
  setSelectedVillage: (village: string | 'ALL') => void;
  setActiveTab: (tab: 'kanban' | 'list' | 'followups' | 'analytics') => void;
  setSelectedLead: (lead: Lead | null) => void;

  fetchLeads: () => Promise<void>;
  createLead: (leadData: Omit<Lead, 'id' | 'created_at' | 'updated_at'>) => Promise<Lead>;
  updateLeadStage: (id: string, stage: LeadStage) => Promise<void>;
  updateLead: (id: string, updates: Partial<Lead>) => Promise<void>;
  fetchInteractions: (leadId: string) => Promise<void>;
  addInteraction: (data: Omit<CrmInteraction, 'id' | 'created_at'>) => Promise<void>;
  convertLeadToCustomer: (
    lead: Lead,
    overrides?: { credit_limit?: number; credit_markup_percent?: number; mandi_name?: string }
  ) => Promise<Customer>;
  importLeads: (leads: Array<Omit<Lead, 'id' | 'created_at' | 'updated_at'>>) => Promise<number>;
}

export const useCrmStore = create<CrmState>((set, get) => ({
  leads: [],
  interactions: {},
  isLoading: false,
  searchQuery: '',
  selectedStage: 'ALL',
  selectedVillage: 'ALL',
  selectedLead: null,
  activeTab: 'kanban',

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedStage: (selectedStage) => set({ selectedStage }),
  setSelectedVillage: (selectedVillage) => set({ selectedVillage }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setSelectedLead: (selectedLead) => set({ selectedLead }),

  fetchLeads: async () => {
    set({ isLoading: true });
    try {
      const data = await crmService.getLeads();
      set({ leads: data, isLoading: false });
    } catch (err) {
      console.error('Failed to load leads:', err);
      set({ isLoading: false });
    }
  },

  createLead: async (leadData) => {
    const newLead = await crmService.createLead(leadData);
    set((state) => ({
      leads: [newLead, ...state.leads],
    }));
    return newLead;
  },

  updateLeadStage: async (id, stage) => {
    await crmService.updateLead(id, { stage });
    set((state) => ({
      leads: state.leads.map((l) => (l.id === id ? { ...l, stage } : l)),
      selectedLead:
        state.selectedLead?.id === id
          ? { ...state.selectedLead, stage }
          : state.selectedLead,
    }));
  },

  updateLead: async (id, updates) => {
    await crmService.updateLead(id, updates);
    set((state) => ({
      leads: state.leads.map((l) => (l.id === id ? { ...l, ...updates } : l)),
      selectedLead:
        state.selectedLead?.id === id
          ? { ...state.selectedLead, ...updates }
          : state.selectedLead,
    }));
  },

  fetchInteractions: async (leadId: string) => {
    try {
      const list = await crmService.getLeadInteractions(leadId);
      set((state) => ({
        interactions: {
          ...state.interactions,
          [leadId]: list,
        },
      }));
    } catch (err) {
      console.error('Failed to load interactions:', err);
    }
  },

  addInteraction: async (data) => {
    const item = await crmService.logInteraction(data);
    if (data.lead_id) {
      set((state) => ({
        interactions: {
          ...state.interactions,
          [data.lead_id!]: [item, ...(state.interactions[data.lead_id!] || [])],
        },
      }));
    }
  },

  convertLeadToCustomer: async (lead, overrides) => {
    const customer = await crmService.convertLeadToCustomer(lead, overrides);
    set((state) => ({
      leads: state.leads.map((l) =>
        l.id === lead.id ? { ...l, stage: 'WON' as LeadStage } : l
      ),
      selectedLead:
        state.selectedLead?.id === lead.id
          ? { ...state.selectedLead, stage: 'WON' as LeadStage }
          : state.selectedLead,
    }));
    return customer;
  },

  importLeads: async (leads) => {
    const count = await crmService.importLeads(leads);
    await get().fetchLeads();
    return count;
  },
}));
