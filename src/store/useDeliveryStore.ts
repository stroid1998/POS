import { create } from 'zustand';
import { DeliveryRun, DeliveryStop, Vehicle, DeliveryStatus, StopStatus } from '../types/delivery';
import { deliveryService } from '../services/deliveryService';

interface DeliveryState {
  runs: DeliveryRun[];
  vehicles: Vehicle[];
  selectedRunId: string | null;
  filterStatus: DeliveryStatus | 'ALL';
  isCreateRunOpen: boolean;
  activeStopForPOD: { runId: string; stop: DeliveryStop } | null;
  loading: boolean;

  // Actions
  loadData: () => void;
  selectRun: (id: string | null) => void;
  setFilterStatus: (status: DeliveryStatus | 'ALL') => void;
  openCreateRun: () => void;
  closeCreateRun: () => void;
  openPODModal: (runId: string, stop: DeliveryStop) => void;
  closePODModal: () => void;
  createRun: (data: Omit<DeliveryRun, 'id' | 'createdAt' | 'updatedAt' | 'cashCollected'>) => DeliveryRun;
  updateRunStatus: (runId: string, status: DeliveryStatus) => void;
  updateStopStatus: (runId: string, stopId: string, status: StopStatus, notes?: string) => void;
  recordProofOfDelivery: (
    runId: string,
    stopId: string,
    recipientName: string,
    notes?: string,
    codCollected?: number
  ) => void;
}

export const useDeliveryStore = create<DeliveryState>((set) => ({
  runs: [],
  vehicles: [],
  selectedRunId: null,
  filterStatus: 'ALL',
  isCreateRunOpen: false,
  activeStopForPOD: null,
  loading: false,

  loadData: () => {
    set({ loading: true });
    try {
      const vehicles = deliveryService.getVehicles();
      const runs = deliveryService.getRuns();
      set({
        vehicles,
        runs,
        selectedRunId: runs.length > 0 ? runs[0].id : null,
        loading: false,
      });
    } catch (err) {
      console.error('Failed to load delivery data:', err);
      set({ loading: false });
    }
  },

  selectRun: (id) => set({ selectedRunId: id }),
  setFilterStatus: (filterStatus) => set({ filterStatus }),
  openCreateRun: () => set({ isCreateRunOpen: true }),
  closeCreateRun: () => set({ isCreateRunOpen: false }),

  openPODModal: (runId, stop) => set({ activeStopForPOD: { runId, stop } }),
  closePODModal: () => set({ activeStopForPOD: null }),

  createRun: (data) => {
    const newRun = deliveryService.createRun(data);
    set((state) => ({
      runs: [newRun, ...state.runs],
      selectedRunId: newRun.id,
      isCreateRunOpen: false,
    }));
    return newRun;
  },

  updateRunStatus: (runId, status) => {
    const updated = deliveryService.updateRunStatus(runId, status);
    if (updated) {
      set((state) => ({
        runs: state.runs.map((r) => (r.id === runId ? updated : r)),
      }));
    }
  },

  updateStopStatus: (runId, stopId, status, notes) => {
    const updated = deliveryService.updateStopStatus(runId, stopId, status, notes);
    if (updated) {
      set((state) => ({
        runs: state.runs.map((r) => (r.id === runId ? updated : r)),
      }));
    }
  },

  recordProofOfDelivery: (runId, stopId, recipientName, notes, codCollected) => {
    const updated = deliveryService.recordStopProofOfDelivery(runId, stopId, recipientName, notes, codCollected);
    if (updated) {
      set((state) => ({
        runs: state.runs.map((r) => (r.id === runId ? updated : r)),
        activeStopForPOD: null,
      }));
    }
  },
}));
