import React, { useState } from 'react';
import { Printer, MessageCircle, PlusCircle, CheckCircle2, X } from 'lucide-react';
import { CompletedSale, generateWhatsAppReceiptUrl } from '../../lib/receipt';
import { ThermalReceipt } from '../receipt/ThermalReceipt';
import { Button } from '../ui/Button';

interface ReceiptModalProps {
  sale: CompletedSale | null;
  isOpen: boolean;
  onClose: () => void;
  onNewSale: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  sale,
  isOpen,
  onClose,
  onNewSale,
}) => {
  const [paperWidth, setPaperWidth] = useState<'80mm' | '58mm'>('80mm');

  if (!isOpen || !sale) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsApp = () => {
    const url = generateWhatsAppReceiptUrl(sale);
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[95vh]">
        {/* Header (No-print) */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-emerald-50/80 no-print">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">Sale Completed Successfully</h3>
              <p className="text-[11px] text-emerald-800">
                Invoice #{sale.order.invoice_no || sale.order.client_order_id.slice(0, 8)} • Saved to Offline Dexie & Synced
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Paper Width Selector (No-print) */}
        <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between bg-slate-50 text-xs no-print">
          <span className="text-slate-500 font-medium">Printer Format:</span>
          <div className="flex bg-white rounded-lg border border-slate-200 p-0.5 shadow-xs font-mono font-semibold">
            <button
              onClick={() => setPaperWidth('80mm')}
              className={`px-2 py-0.5 rounded text-[11px] ${
                paperWidth === '80mm' ? 'bg-emerald-600 text-white' : 'text-slate-600'
              }`}
            >
              80mm Roll
            </button>
            <button
              onClick={() => setPaperWidth('58mm')}
              className={`px-2 py-0.5 rounded text-[11px] ${
                paperWidth === '58mm' ? 'bg-emerald-600 text-white' : 'text-slate-600'
              }`}
            >
              58mm Mobile
            </button>
          </div>
        </div>

        {/* Receipt Preview Scroll Container */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-100/70 flex justify-center">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 w-full max-w-[340px]">
            <ThermalReceipt sale={sale} paperWidth={paperWidth} />
          </div>
        </div>

        {/* Actions Footer (No-print) */}
        <div className="p-4 border-t border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-3 gap-2 no-print">
          <Button
            variant="outline"
            size="md"
            onClick={handlePrint}
            className="gap-1.5 text-xs font-bold"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>Print Receipt</span>
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={handleWhatsApp}
            className="bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 text-xs font-bold shadow-emerald-700/20"
          >
            <MessageCircle className="w-4 h-4 text-emerald-200" />
            <span>WhatsApp Bill</span>
          </Button>

          <Button
            variant="secondary"
            size="md"
            onClick={onNewSale}
            className="bg-slate-900 hover:bg-slate-800 text-white gap-1.5 text-xs font-bold"
          >
            <PlusCircle className="w-4 h-4 text-slate-300" />
            <span>New Sale</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
