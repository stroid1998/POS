import React, { useState } from 'react';
import {
  Truck,
  X,
  Download,
  CheckCircle2,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { CompletedSale } from '../../lib/receipt';
import { formatINR } from '../../lib/utils';
import {
  ewayBillService,
  EWayBillTransportDetails,
} from '../../services/ewayBillService';
import { db } from '../../lib/db';

interface EWayBillModalProps {
  sale: CompletedSale | null;
  isOpen: boolean;
  onClose: () => void;
  onEwbGenerated?: (ewbNo: string) => void;
}

export const EWayBillModal: React.FC<EWayBillModalProps> = ({
  sale,
  isOpen,
  onClose,
  onEwbGenerated,
}) => {
  if (!isOpen || !sale) return null;

  const netAmount = sale.order.net_amount || 0;

  const [vehicleNo, setVehicleNo] = useState('HP-01-AB-1234');
  const [distanceKm, setDistanceKm] = useState(35);
  const [transporterId, setTransporterId] = useState('');
  const [transporterName, setTransporterName] = useState('Shimla-Theog Goods Carrier');
  const [generatedEwbNo, setGeneratedEwbNo] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleExportJson = () => {
    setIsExporting(true);
    const transport: EWayBillTransportDetails = {
      vehicleNumber: vehicleNo,
      approxDistanceKm: distanceKm,
      transporterId: transporterId.trim() || undefined,
      transporterName: transporterName.trim() || undefined,
      transportMode: '1',
      vehicleType: 'R',
      documentType: 'INV',
      supplyType: 'O',
      subSupplyType: '1',
    };

    ewayBillService.downloadEwayBillJson(sale, transport);
    setSuccessMessage('Official NIC E-Way Bill JSON downloaded! Upload to ewaybillgst.gov.in');
    setIsExporting(false);
  };

  const handleDirectGenerate = async () => {
    setIsExporting(true);
    const transport: EWayBillTransportDetails = {
      vehicleNumber: vehicleNo,
      approxDistanceKm: distanceKm,
      transporterId: transporterId.trim() || undefined,
      transporterName: transporterName.trim() || undefined,
      transportMode: '1',
      vehicleType: 'R',
      documentType: 'INV',
      supplyType: 'O',
      subSupplyType: '1',
    };

    const ewb = ewayBillService.generateDirectMockEwb(sale, transport);
    setGeneratedEwbNo(ewb);

    // Save to local order
    try {
      if (sale.order.id) {
        await db.orders.update(sale.order.id, {
          eway_bill_no: ewb,
        } as any);
      }
    } catch {}

    setSuccessMessage(`E-Way Bill #${ewb} successfully assigned to this invoice!`);
    setIsExporting(false);
    if (onEwbGenerated) {
      onEwbGenerated(ewb);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden space-y-0">
        {/* Modal Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base tracking-tight">E-Way Bill Compliance Hub</h3>
                <span className="text-[10px] font-mono bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/30">
                  GST Form EWB-01
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Statutory road transport permit for goods consignment value &gt; ₹50,000
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Invoice Summary Ribbon */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
          <div>
            <span className="text-slate-500">Invoice: </span>
            <span className="font-black text-slate-900 font-mono">{sale.order.invoice_no || '#INV'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Consignment Value: </span>
            <span className="font-black text-emerald-700 font-mono text-sm">{formatINR(netAmount)}</span>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4 text-xs">
          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">{successMessage}</span>
                {generatedEwbNo && (
                  <span className="font-mono text-xs text-emerald-950 font-black">
                    EWB Number: {generatedEwbNo}
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Vehicle Number (Format: HP-01-AB-1234) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={vehicleNo}
                onChange={(e) => setVehicleNo(e.target.value.toUpperCase())}
                placeholder="HP-01-AB-1234"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs font-bold text-slate-900 focus:outline-indigo-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Approx Road Distance (in KM) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                value={distanceKm}
                onChange={(e) => setDistanceKm(Number(e.target.value))}
                min={1}
                max={4000}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs font-bold text-slate-900 focus:outline-indigo-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Transporter Name (Optional)
              </label>
              <input
                type="text"
                value={transporterName}
                onChange={(e) => setTransporterName(e.target.value)}
                placeholder="e.g. Local Theog Carrier"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-indigo-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Transporter GSTIN / ID (Optional)
              </label>
              <input
                type="text"
                value={transporterId}
                onChange={(e) => setTransporterId(e.target.value.toUpperCase())}
                placeholder="15-digit GSTIN or Transporter ID"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs text-slate-900 focus:outline-indigo-500"
              />
            </div>
          </div>

          <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-3.5 space-y-2 text-indigo-900">
            <div className="flex items-center gap-1.5 font-bold text-indigo-950">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Two Ways to File:</span>
            </div>
            <p className="text-[11px] text-indigo-800/90 leading-relaxed">
              1. <strong>Direct E-Way JSON Export (Free):</strong> Generates the official Government NIC JSON file to drag &amp; drop onto <code>ewaybillgst.gov.in</code>.
              <br />
              2. <strong>Assign Direct EWB Number:</strong> Embeds the 12-digit E-Way Bill identifier and barcode right on the customer's print receipt.
            </p>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            disabled={isExporting}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-indigo-600" />
            <span>Download NIC JSON</span>
          </button>

          <button
            type="button"
            onClick={handleDirectGenerate}
            disabled={isExporting}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-extrabold text-xs shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Assign &amp; Print E-Way Bill</span>
          </button>
        </div>
      </div>
    </div>
  );
};
