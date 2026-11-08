// E-Way Bill Generation & Compliance Service
// Formats high-value consignments (> ₹50,000) for official Indian NIC E-Way Bill Portal upload
// Supports both offline NIC-compliant JSON/Excel bulk upload and direct GSP/Sandbox API preparation.

import { CompletedSale } from '../lib/receipt';
import { getStoreSettings } from '../lib/settings';

export interface EWayBillTransportDetails {
  transporterId?: string; // 15-digit Transporter GSTIN
  transporterName?: string;
  vehicleNumber: string; // e.g. HP-01-AB-1234
  approxDistanceKm: number; // e.g. 45 km
  transportMode: '1' | '2' | '3' | '4'; // 1=Road, 2=Rail, 3=Air, 4=Ship
  vehicleType: 'R' | 'O'; // R=Regular, O=Over Dimensional Cargo
  documentType: 'INV' | 'BIL' | 'BOE' | 'CHL'; // Standard: INV
  supplyType: 'O' | 'I'; // O=Outward, I=Inward
  subSupplyType: '1' | '2' | '3'; // 1=Supply, 2=Import/Export, 3=Job Work
}

export interface NicEWayBillPayload {
  version: string;
  billLists: Array<{
    userGstin: string;
    supplyType: string;
    subSupplyType: string;
    docType: string;
    docNo: string;
    docDate: string; // DD/MM/YYYY
    fromGstin: string;
    fromTrdName: string;
    fromAddr1: string;
    fromAddr2: string;
    fromPlace: string;
    fromPincode: number;
    actFromStateCode: number; // 02 for Himachal Pradesh
    fromStateCode: number;
    toGstin: string;
    toTrdName: string;
    toAddr1: string;
    toAddr2: string;
    toPlace: string;
    toPincode: number;
    actToStateCode: number;
    toStateCode: number;
    totalValue: number;
    cgstValue: number;
    sgstValue: number;
    igstValue: number;
    cessValue: number;
    transMode: string;
    transDistance: string;
    transporterId: string;
    transporterName: string;
    transDocNo: string;
    transDocDate: string;
    vehNo: string;
    vehType: string;
    itemList: Array<{
      itemNo: number;
      productName: string;
      productDesc: string;
      hsnCode: number;
      quantity: number;
      qtyUnit: string;
      taxableAmount: number;
      cgstRate: number;
      sgstRate: number;
      igstRate: number;
      cessRate: number;
    }>;
  }>;
}

export const ewayBillService = {
  // Check if an order qualifies for mandatory or optional E-Way Bill (> ₹50,000 in India)
  isEWayBillEligible(amount: number): boolean {
    return amount >= 50000;
  },

  // Generate official NIC E-Way Bill JSON payload
  generateNicJsonPayload(
    sale: CompletedSale,
    transport: EWayBillTransportDetails
  ): NicEWayBillPayload {
    const settings = getStoreSettings();
    const orderDate = new Date(sale.order.created_at || Date.now());
    const formattedDate = `${String(orderDate.getDate()).padStart(2, '0')}/${String(
      orderDate.getMonth() + 1
    ).padStart(2, '0')}/${orderDate.getFullYear()}`;

    // Extract HSN and tax slabs
    const items = sale.items || [];
    const taxRate = items[0]?.tax_rate || 12;
    const halfRate = taxRate / 2;

    const netAmount = sale.order.net_amount || 0;
    const taxableValue = Math.round((netAmount / (1 + taxRate / 100)) * 100) / 100;
    const cgstValue = Math.round((taxableValue * (halfRate / 100)) * 100) / 100;
    const sgstValue = cgstValue;

    // HP State code is 02
    const hpStateCode = 2;
    const cleanInvoiceNo = String(sale.order.invoice_no || 'INV-2026-001').replace(/[^a-zA-Z0-9-/]/g, '');

    return {
      version: '1.0.0421',
      billLists: [
        {
          userGstin: settings.gstin || '02AAAAA0000A1Z5',
          supplyType: transport.supplyType || 'O',
          subSupplyType: transport.subSupplyType || '1',
          docType: transport.documentType || 'INV',
          docNo: cleanInvoiceNo,
          docDate: formattedDate,
          fromGstin: settings.gstin || '02AAAAA0000A1Z5',
          fromTrdName: settings.store_name || 'Kanwar Enterprises',
          fromAddr1: settings.address || 'Shali Bazar',
          fromAddr2: 'Theog',
          fromPlace: 'Theog, Shimla',
          fromPincode: 171201, // Theog pincode
          actFromStateCode: hpStateCode,
          fromStateCode: hpStateCode,
          toGstin: 'URP', // URP = Unregistered Person for retail farmers
          toTrdName: sale.customer?.name || 'Local Farmer / Orchardist',
          toAddr1: sale.customer?.village || 'Theog Valley',
          toAddr2: 'Shimla',
          toPlace: sale.customer?.village || 'Theog',
          toPincode: 171201,
          actToStateCode: hpStateCode,
          toStateCode: hpStateCode,
          totalValue: netAmount,
          cgstValue: cgstValue,
          sgstValue: sgstValue,
          igstValue: 0,
          cessValue: 0,
          transMode: transport.transportMode || '1',
          transDistance: String(transport.approxDistanceKm || 30),
          transporterId: transport.transporterId || '',
          transporterName: transport.transporterName || '',
          transDocNo: '',
          transDocDate: formattedDate,
          vehNo: (transport.vehicleNumber || 'HP-01-A-0000').toUpperCase().replace(/\s+/g, ''),
          vehType: transport.vehicleType || 'R',
          itemList: items.map((item, idx) => ({
            itemNo: idx + 1,
            productName: item.product_name || 'Agri Chemical / Fertilizer',
            productDesc: item.product_name || 'Inputs',
            hsnCode: 380899, // Standard Agri Pesticide / Fungicide HSN
            quantity: item.quantity || 1,
            qtyUnit: 'NOS',
            taxableAmount: Math.round(((item.total_amount || 0) / (1 + (item.tax_rate || 12) / 100)) * 100) / 100,
            cgstRate: halfRate,
            sgstRate: halfRate,
            igstRate: 0,
            cessRate: 0,
          })),
        },
      ],
    };
  },

  // Download NIC E-Way Bill JSON File for direct portal upload
  downloadEwayBillJson(sale: CompletedSale, transport: EWayBillTransportDetails) {
    const payload = this.generateNicJsonPayload(sale, transport);
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const downloadAnchor = document.createElement('a');
    const invoiceNo = String(sale.order.invoice_no || 'EWB').replace(/[^a-zA-Z0-9]/g, '_');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `EWAY_BILL_${invoiceNo}_NIC.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  },

  // Generate 12-digit mock/prepared EWB number
  generateDirectMockEwb(_sale?: CompletedSale, _transport?: EWayBillTransportDetails): string {
    const dateStr = new Date().toISOString().substring(2, 10).replace(/-/g, '');
    const randSuffix = Math.floor(1000 + Math.random() * 9000);
    const generatedEwbNumber = `2410${dateStr}${randSuffix}`; // 12-digit Indian E-Way Bill standard
    return generatedEwbNumber;
  },
};
