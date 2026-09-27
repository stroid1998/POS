import React, { useState } from 'react';
import { Printer, MessageCircle, PlusCircle, CheckCircle2, X, FileText, Receipt, Share2 } from 'lucide-react';
import { CompletedSale, generateWhatsAppReceiptUrl } from '../../lib/receipt';
import { ThermalReceipt } from '../receipt/ThermalReceipt';
import { BillOfSupplyReceipt } from '../receipt/BillOfSupplyReceipt';
import { Button } from '../ui/Button';
import { getStoreSettings, formatInvoiceNumber } from '../../lib/settings';
import html2canvas from 'html2canvas';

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
  const storeSettings = getStoreSettings();
  const [billFormat, setBillFormat] = useState<'bill_of_supply' | 'thermal'>(
    storeSettings.default_invoice_format || 'bill_of_supply'
  );
  const [paperWidth, setPaperWidth] = useState<'80mm' | '58mm'>(
    storeSettings.default_paper_width || '80mm'
  );

  const [isCapturing, setIsCapturing] = useState(false);

  if (!isOpen || !sale) return null;

  const handlePrint = () => {
    window.print();
  };

  const formattedInvoiceNo = formatInvoiceNumber(
    sale.order.invoice_no || sale.order.client_order_id.slice(0, 8),
    storeSettings.invoice_prefix
  );

  const fallbackWhatsApp = () => {
    const url = generateWhatsAppReceiptUrl(sale);
    window.open(url, '_blank');
  };

  const handleWhatsApp = async () => {
    const receiptElement = document.getElementById('receipt-capture-area');
    
    // Try to share as an image on mobile devices
    if (navigator.share && navigator.canShare && receiptElement) {
      setIsCapturing(true);
      try {
        const canvas = await html2canvas(receiptElement, { scale: 2, backgroundColor: '#ffffff' });
        canvas.toBlob(async (blob) => {
          if (blob) {
            const file = new File([blob], `kanwar-invoice-${formattedInvoiceNo}.png`, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
              try {
                await navigator.share({
                  files: [file],
                  title: `Kanwar Enterprises Invoice #${formattedInvoiceNo}`,
                });
                setIsCapturing(false);
                return;
              } catch (shareErr) {
                console.log('Share canceled or failed', shareErr);
              }
            }
          }
          setIsCapturing(false);
          fallbackWhatsApp();
        });
      } catch (e) {
        console.error('Canvas capture failed', e);
        setIsCapturing(false);
        fallbackWhatsApp();
      }
    } else {
      fallbackWhatsApp();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[96vh]">
        {/* Header (No-print) */}
        <div className="p-3.5 sm:p-4 border-b border-slate-200 flex items-center justify-between bg-emerald-50/90 no-print">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 leading-tight">Sale Completed Successfully</h3>
              <p className="text-[11px] text-emerald-800 font-medium">
                Invoice <strong className="font-mono text-emerald-950">#{formattedInvoiceNo}</strong> • Saved to Offline Dexie & Synced
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-emerald-200 text-slate-500 hover:text-slate-800 flex items-center justify-center shadow-2xs hover:bg-slate-50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Format Selector Bar (No-print) */}
        <div className="px-3.5 py-2 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50 text-xs no-print">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-semibold text-[11px]">Bill Format:</span>
            <div className="flex bg-white rounded-xl border border-slate-200 p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setBillFormat('bill_of_supply')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  billFormat === 'bill_of_supply'
                    ? 'bg-[#1b4332] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Bill of Supply (Standard)</span>
              </button>
              <button
                type="button"
                onClick={() => setBillFormat('thermal')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  billFormat === 'thermal'
                    ? 'bg-[#1b4332] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Thermal Roll</span>
              </button>
            </div>
          </div>

          {billFormat === 'thermal' && (
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-medium text-[11px]">Roll:</span>
              <div className="flex bg-white rounded-lg border border-slate-200 p-0.5 font-mono text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setPaperWidth('80mm')}
                  className={`px-2 py-0.5 rounded ${
                    paperWidth === '80mm' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                  }`}
                >
                  80mm
                </button>
                <button
                  type="button"
                  onClick={() => setPaperWidth('58mm')}
                  className={`px-2 py-0.5 rounded ${
                    paperWidth === '58mm' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                  }`}
                >
                  58mm
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Invoice / Receipt Preview Scroll Container */}
        <div className="flex-1 overflow-y-auto p-2 sm:p-4 bg-slate-100/70 flex justify-center">
          <div id="receipt-capture-area" className={billFormat === 'bill_of_supply' ? 'w-full' : 'bg-white p-4 rounded-xl shadow-sm border border-slate-200 w-full max-w-[340px]'}>
            {billFormat === 'bill_of_supply' ? (
              <BillOfSupplyReceipt sale={sale} settings={storeSettings} />
            ) : (
              <ThermalReceipt sale={sale} paperWidth={paperWidth} />
            )}
          </div>
        </div>

        {/* Actions Footer (No-print) */}
        <div className="p-3.5 sm:p-4 border-t border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-3 gap-2.5 no-print">
          <Button
            variant="outline"
            size="md"
            onClick={handlePrint}
            className="gap-2 text-xs font-bold border-slate-300 hover:bg-slate-50"
          >
            <Printer className="w-4 h-4 text-slate-700" />
            <span>Print {billFormat === 'bill_of_supply' ? 'Invoice (A4 / Bill)' : 'Receipt'}</span>
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={handleWhatsApp}
            isLoading={isCapturing}
            className="bg-[#25D366] hover:bg-[#20ba5a] text-white gap-2 text-xs font-bold shadow-sm"
          >
            <Share2 className="w-4 h-4 fill-white" />
            <span>Share Image</span>
          </Button>

          <Button
            variant="secondary"
            size="md"
            onClick={onNewSale}
            className="bg-slate-900 hover:bg-slate-800 text-white gap-2 text-xs font-bold"
          >
            <PlusCircle className="w-4 h-4 text-slate-300" />
            <span>New Sale</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
