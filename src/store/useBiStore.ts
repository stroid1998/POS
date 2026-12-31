import { create } from 'zustand';
import { BiExecutiveSummary } from '../types/bi';
import { biService } from '../services/biService';

interface BiState {
  seasonFilter: 'FULL_2026' | 'PRE_BLOOM' | 'SUMMER_COVER' | 'HARVEST';
  depotFilter: string;
  summary: BiExecutiveSummary;
  loading: boolean;

  setSeasonFilter: (season: 'FULL_2026' | 'PRE_BLOOM' | 'SUMMER_COVER' | 'HARVEST') => Promise<void>;
  setDepotFilter: (depot: string) => void;
  refreshMetrics: () => Promise<void>;
  exportCsv: () => void;
}

export const useBiStore = create<BiState>((set, get) => ({
  seasonFilter: 'FULL_2026',
  depotFilter: 'ALL',
  summary: biService.getExecutiveSummary('FULL_2026'),
  loading: false,

  setSeasonFilter: async (seasonFilter) => {
    set({ loading: true, seasonFilter });
    const summary = await biService.getLiveExecutiveSummary(seasonFilter);
    set({ summary, loading: false });
  },

  setDepotFilter: (depotFilter) => {
    set({ depotFilter });
  },

  refreshMetrics: async () => {
    const { seasonFilter } = get();
    set({ loading: true });
    const summary = await biService.getLiveExecutiveSummary(seasonFilter);
    set({ summary, loading: false });
  },

  exportCsv: () => {
    const { summary } = get();
    biService.exportCsv(summary);
  },
}));
