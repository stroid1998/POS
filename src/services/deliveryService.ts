import { DeliveryRun, Vehicle, StopStatus, DeliveryStatus } from '../types/delivery';

const STORAGE_KEY_RUNS = 'kanwar_delivery_runs_v1';
const STORAGE_KEY_VEHICLES = 'kanwar_delivery_vehicles_v1';

const DEFAULT_VEHICLES: Vehicle[] = [
  {
    id: 'veh-1',
    name: 'Mahindra Bolero Camper 4x4',
    registrationNumber: 'HP-09-A-1245',
    type: 'CAMPER',
    capacityKg: 1000,
    driverName: 'Karam Chand Verma',
    driverPhone: '+91-9816012345',
    isActive: true,
  },
  {
    id: 'veh-2',
    name: 'Mahindra Bolero Maxi Truck Plus',
    registrationNumber: 'HP-09-B-8721',
    type: 'PICKUP',
    capacityKg: 1500,
    driverName: 'Suresh Thakur',
    driverPhone: '+91-9816054321',
    isActive: true,
  },
  {
    id: 'veh-3',
    name: 'Tata Ace Gold HT',
    registrationNumber: 'HP-51-C-4412',
    type: 'MINI_TRUCK',
    capacityKg: 750,
    driverName: 'Praveen Sharma',
    driverPhone: '+91-9418067890',
    isActive: true,
  },
];

const INITIAL_RUNS: DeliveryRun[] = [
  {
    id: 'run-101',
    runNumber: 'RUN-2026-0042',
    date: new Date().toISOString().split('T')[0],
    vehicleId: 'veh-1',
    vehicleReg: 'HP-09-A-1245',
    vehicleModel: 'Mahindra Bolero Camper 4x4',
    driverName: 'Karam Chand Verma',
    driverPhone: '+91-9816012345',
    routeTitle: 'Theog - Matiana - Narkanda High-Ridge Route',
    departureTime: '08:30 AM',
    estimatedReturn: '03:30 PM',
    status: 'OUT_FOR_DELIVERY',
    totalDistanceKm: 65,
    notes: 'Prioritize fungicides for cold belt orchards above 8,500 ft.',
    totalCashToCollect: 28400,
    cashCollected: 14200,
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    stops: [
      {
        id: 'stop-1',
        runId: 'run-101',
        sequence: 1,
        customerName: 'Rajinder Singha',
        customerPhone: '+91-9816011111',
        village: 'Matiana',
        deliveryAddress: 'Lower Bazaar, Near Forest Rest House, Matiana',
        itemCount: 4,
        itemsSummary: '2x Bayer Nativo 500g, 2x Mancozeb 1kg',
        totalAmount: 14200,
        paymentMode: 'CASH',
        paymentStatus: 'COLLECTED',
        status: 'DELIVERED',
        deliveredAt: new Date(Date.now() - 3600000 * 3).toISOString(),
        recipientName: 'Rajinder Singha (Self)',
        altitudeMeters: 2450,
        signaturePlaceholder: true,
      },
      {
        id: 'stop-2',
        runId: 'run-101',
        sequence: 2,
        customerName: 'Mohan Lal Chauhan',
        customerPhone: '+91-9816022222',
        village: 'Narkanda',
        deliveryAddress: 'Hatu Peak Road junction, Village Hatu',
        itemCount: 3,
        itemsSummary: '1x Contaf Plus 1L, 2x Micronutrient Spray 5L',
        totalAmount: 14200,
        paymentMode: 'CASH',
        paymentStatus: 'COD_PENDING',
        status: 'PENDING',
        altitudeMeters: 2708,
      },
      {
        id: 'stop-3',
        runId: 'run-101',
        sequence: 3,
        customerName: 'Devinder Jhina',
        customerPhone: '+91-9816033333',
        village: 'Thanedhar',
        deliveryAddress: 'Stokes Memorial Orchard lane, Thanedhar',
        itemCount: 6,
        itemsSummary: '4x Tree Paste 5kg, 2x Pruning Saw ARS',
        totalAmount: 18500,
        paymentMode: 'KHATA',
        paymentStatus: 'PAID',
        status: 'PENDING',
        altitudeMeters: 2300,
      },
    ],
  },
  {
    id: 'run-102',
    runNumber: 'RUN-2026-0043',
    date: new Date().toISOString().split('T')[0],
    vehicleId: 'veh-2',
    vehicleReg: 'HP-09-B-8721',
    vehicleModel: 'Mahindra Bolero Maxi Truck Plus',
    driverName: 'Suresh Thakur',
    driverPhone: '+91-9816054321',
    routeTitle: 'Theog - Sandhu - Kotkhai Valley Route',
    departureTime: '10:00 AM',
    estimatedReturn: '05:00 PM',
    status: 'SCHEDULED',
    totalDistanceKm: 78,
    notes: 'Heavy cargo: Bags of Calcium Nitrate and Potassium Schoenite.',
    totalCashToCollect: 32000,
    cashCollected: 0,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    stops: [
      {
        id: 'stop-4',
        runId: 'run-102',
        sequence: 1,
        customerName: 'Anil Zinta',
        customerPhone: '+91-9816044444',
        village: 'Sandhu',
        deliveryAddress: 'Giri Ganga riverside orchard, Sandhu',
        itemCount: 5,
        itemsSummary: '5x YaraLiva CALCINIT 25kg',
        totalAmount: 16000,
        paymentMode: 'CASH',
        paymentStatus: 'COD_PENDING',
        status: 'PENDING',
        altitudeMeters: 2050,
      },
      {
        id: 'stop-5',
        runId: 'run-102',
        sequence: 2,
        customerName: 'Rameshwar Tegta',
        customerPhone: '+91-9816055555',
        village: 'Kotkhai',
        deliveryAddress: 'Main Bazar, Opposite PNB, Kotkhai',
        itemCount: 5,
        itemsSummary: '5x Mahadhan SOP 25kg',
        totalAmount: 16000,
        paymentMode: 'CASH',
        paymentStatus: 'COD_PENDING',
        status: 'PENDING',
        altitudeMeters: 1880,
      },
    ],
  },
];

export const deliveryService = {
  getVehicles(): Vehicle[] {
    const raw = localStorage.getItem(STORAGE_KEY_VEHICLES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_VEHICLES, JSON.stringify(DEFAULT_VEHICLES));
      return DEFAULT_VEHICLES;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return DEFAULT_VEHICLES;
    }
  },

  getRuns(): DeliveryRun[] {
    const raw = localStorage.getItem(STORAGE_KEY_RUNS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_RUNS, JSON.stringify(INITIAL_RUNS));
      return INITIAL_RUNS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_RUNS;
    }
  },

  saveRuns(runs: DeliveryRun[]): void {
    localStorage.setItem(STORAGE_KEY_RUNS, JSON.stringify(runs));
  },

  createRun(data: Omit<DeliveryRun, 'id' | 'createdAt' | 'updatedAt' | 'cashCollected'>): DeliveryRun {
    const runs = this.getRuns();
    const newRun: DeliveryRun = {
      ...data,
      id: `run-${Date.now()}`,
      cashCollected: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    runs.unshift(newRun);
    this.saveRuns(runs);
    return newRun;
  },

  updateRunStatus(runId: string, status: DeliveryStatus): DeliveryRun | null {
    const runs = this.getRuns();
    const run = runs.find((r) => r.id === runId);
    if (!run) return null;

    run.status = status;
    run.updatedAt = new Date().toISOString();
    this.saveRuns(runs);
    return run;
  },

  recordStopProofOfDelivery(
    runId: string,
    stopId: string,
    recipientName: string,
    notes?: string,
    codCollected?: number
  ): DeliveryRun | null {
    const runs = this.getRuns();
    const run = runs.find((r) => r.id === runId);
    if (!run) return null;

    const stop = run.stops.find((s) => s.id === stopId);
    if (!stop) return null;

    stop.status = 'DELIVERED';
    stop.deliveredAt = new Date().toISOString();
    stop.recipientName = recipientName;
    stop.signaturePlaceholder = true;
    if (notes) stop.notes = notes;

    if (stop.paymentMode === 'CASH') {
      stop.paymentStatus = 'COLLECTED';
      if (codCollected !== undefined) {
        run.cashCollected = (run.cashCollected || 0) + codCollected;
      } else {
        run.cashCollected = (run.cashCollected || 0) + stop.totalAmount;
      }
    }

    // Auto-update run status if all stops delivered
    const allDelivered = run.stops.every((s) => s.status === 'DELIVERED' || s.status === 'RETURNED');
    if (allDelivered) {
      run.status = 'COMPLETED';
    }

    run.updatedAt = new Date().toISOString();
    this.saveRuns(runs);
    return run;
  },

  updateStopStatus(runId: string, stopId: string, status: StopStatus, notes?: string): DeliveryRun | null {
    const runs = this.getRuns();
    const run = runs.find((r) => r.id === runId);
    if (!run) return null;

    const stop = run.stops.find((s) => s.id === stopId);
    if (!stop) return null;

    stop.status = status;
    if (notes) stop.notes = notes;
    run.updatedAt = new Date().toISOString();
    this.saveRuns(runs);
    return run;
  },
};
