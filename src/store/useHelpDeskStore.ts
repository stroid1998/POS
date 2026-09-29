import { create } from 'zustand';
import { SupportTicket, TicketStatus, TicketPriority, TicketCategory } from '../types/helpDesk';
import { helpDeskService } from '../services/helpDeskService';

interface HelpDeskState {
  tickets: SupportTicket[];
  selectedTicketId: string | null;
  filterStatus: TicketStatus | 'ALL';
  filterPriority: TicketPriority | 'ALL';
  filterCategory: TicketCategory | 'ALL';
  searchQuery: string;
  isCreateModalOpen: boolean;
  isResolveModalOpen: boolean;
  loading: boolean;

  loadTickets: () => Promise<void>;
  selectTicket: (id: string | null) => void;
  setFilterStatus: (status: TicketStatus | 'ALL') => void;
  setFilterPriority: (priority: TicketPriority | 'ALL') => void;
  setFilterCategory: (category: TicketCategory | 'ALL') => void;
  setSearchQuery: (query: string) => void;
  openCreateModal: () => void;
  closeCreateModal: () => void;
  openResolveModal: () => void;
  closeResolveModal: () => void;
  createTicket: (data: {
    subject: string;
    description: string;
    priority: TicketPriority;
    category: TicketCategory;
    customer_id?: string;
    customer_name?: string;
    customer_phone?: string;
    village?: string;
  }) => Promise<void>;
  updateTicketStatus: (id: string, status: TicketStatus) => Promise<void>;
  resolveTicket: (id: string, notes: string, prescription?: string) => Promise<void>;
}

export const useHelpDeskStore = create<HelpDeskState>((set) => ({
  tickets: [],
  selectedTicketId: null,
  filterStatus: 'ALL',
  filterPriority: 'ALL',
  filterCategory: 'ALL',
  searchQuery: '',
  isCreateModalOpen: false,
  isResolveModalOpen: false,
  loading: false,

  loadTickets: async () => {
    set({ loading: true });
    try {
      const tickets = await helpDeskService.getTickets();
      set({
        tickets,
        selectedTicketId: tickets.length > 0 ? tickets[0].id : null,
        loading: false,
      });
    } catch (err) {
      console.error('Failed to load support tickets:', err);
      set({ loading: false });
    }
  },

  selectTicket: (id) => set({ selectedTicketId: id }),
  setFilterStatus: (filterStatus) => set({ filterStatus }),
  setFilterPriority: (filterPriority) => set({ filterPriority }),
  setFilterCategory: (filterCategory) => set({ filterCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  openCreateModal: () => set({ isCreateModalOpen: true }),
  closeCreateModal: () => set({ isCreateModalOpen: false }),

  openResolveModal: () => set({ isResolveModalOpen: true }),
  closeResolveModal: () => set({ isResolveModalOpen: false }),

  createTicket: async (data) => {
    const newTicket = await helpDeskService.createTicket(data);
    set((state) => ({
      tickets: [newTicket, ...state.tickets],
      selectedTicketId: newTicket.id,
      isCreateModalOpen: false,
    }));
  },

  updateTicketStatus: async (id, status) => {
    const updated = await helpDeskService.updateTicketStatus(id, status);
    if (updated) {
      set((state) => ({
        tickets: state.tickets.map((t) => (t.id === id ? updated : t)),
      }));
    }
  },

  resolveTicket: async (id, notes, prescription) => {
    const updated = await helpDeskService.resolveTicket(id, notes, prescription);
    if (updated) {
      set((state) => ({
        tickets: state.tickets.map((t) => (t.id === id ? updated : t)),
        isResolveModalOpen: false,
      }));
    }
  },
}));
