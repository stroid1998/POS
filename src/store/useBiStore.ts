import { create } from 'zustand';
import { BiExecutiveSummary } from '../types/bi';
import { biService } from '../services/biService';

interface BiState {
  seasonFilter: 'FULL_2026' | 'PRE_BLOOM' | 'SUMMER_COVER' | 'HARVEST';
  depotFilter: string;
  summary: BiExecutiveSummary;
  loading: boolean;

  setSeasonFilter: (season: 'FULL_2026' | 'PRE_BLOOM' | 'SUMMER_COVER' | 'HARVEST') => void;
  setDepotFilter: (depot: string) => void;
  refreshMetrics: () => void;
  exportCsv: () => void;
}

export const useBiStore = create<BiState>((set, get) => ({
  seasonFilter: 'FULL_2026',
  depotFilter: 'ALL',
  summary: biService.getExecutiveSummary('FULL_2026'),
  loading: false,

  setSeasonFilter: (seasonFilter) => {
    set({ loading: true, seasonFilter });
    const summary = biService.getExecutiveSummary(seasonFilter);
    set({ summary, loading: false });
  },

  setDepotFilter: (depotFilter) => {
    set({ depotFilter });
  },

  refreshMetrics: () => {
    const { seasonFilter } = get();
    set({ loading: true });
    const summary = biService.getExecutiveSummary(seasonFilter);
    set({ summary, loading: false });
  },

  exportCsv: () => {
    const { summary } = get();
    biService.exportCsv(summary);
  },
}));
