export type DeliveryStatus = 'SCHEDULED' | 'DISPATCHED' | 'OUT_FOR_DELIVERY' | 'COMPLETED' | 'CANCELLED';
export type StopStatus = 'PENDING' | 'DELIVERED' | 'FAILED' | 'RETURNED';

export interface Vehicle {
  id: string;
  name: string;
  registrationNumber: string;
  type: 'CAMPER' | 'PICKUP' | 'MINI_TRUCK' | 'MOTORBIKE';
  capacityKg: number;
  driverName: string;
  driverPhone: string;
  isActive: boolean;
}

export interface DeliveryStop {
  id: string;
  runId: string;
  orderId?: string;
  sequence: number;
  customerName: string;
  customerPhone: string;
  village: string;
  deliveryAddress: string;
  itemCount: number;
  itemsSummary: string;
  totalAmount: number;
  paymentMode: 'CASH' | 'UPI' | 'KHATA';
  paymentStatus: 'PAID' | 'COD_PENDING' | 'COLLECTED';
  status: StopStatus;
  deliveredAt?: string;
  recipientName?: string;
  signaturePlaceholder?: boolean;
  notes?: string;
  altitudeMeters?: number;
}

export interface DeliveryRun {
  id: string;
  runNumber: string;
  date: string;
  vehicleId: string;
  vehicleReg: string;
  vehicleModel: string;
  driverName: string;
  driverPhone: string;
  routeTitle: string; // e.g., "Theog - Sandhu - Narkanda - Kumarsain Route"
  departureTime?: string;
  estimatedReturn?: string;
  status: DeliveryStatus;
  stops: DeliveryStop[];
  totalCashToCollect: number;
  cashCollected: number;
  totalDistanceKm?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
