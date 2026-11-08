import React, { useState, useEffect, useCallback } from 'react';
import {
  Printer,
  PlusCircle,
  CheckCircle2,
  X,
  FileText,
  Receipt,
  Share2,
  Zap,
  Usb,
  Check,
  Download,
} from 'lucide-react';
import { CompletedSale, generateWhatsAppReceiptUrl } from '../../lib/receipt';
import { ThermalReceipt } from '../receipt/ThermalReceipt';
import { BillOfSupplyReceipt } from '../receipt/BillOfSupplyReceipt';
import { Button } from '../ui/Button';
import { getStoreSettings, formatInvoiceNumber } from '../../lib/settings';
import { printerService } from '../../services/printerService';
import { useTenant } from '../../context/TenantContext';
import { INVOICE_THEMES, InvoiceThemeId } from '../../config/invoiceThemes';
import { EWayBillModal } from '../pos/EWayBillModal';
import { Truck } from 'lucide-react';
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
  const { tenant } = useTenant();
  const [billFormat, setBillFormat] = useState<'bill_of_supply' | 'thermal'>(
    storeSettings.default_invoice_format || 'bill_of_supply'
  );
  const [paperWidth, setPaperWidth] = useState<'80mm' | '58mm'>(
    storeSettings.default_paper_width || '80mm'
  );
  const selectedInvoiceTheme: InvoiceThemeId =
    storeSettings.invoice_theme_id ||
    (tenant.sector === 'pharmacy' ? 'minimal_compact' : tenant.sector === 'agri' ? 'modern_emerald' : 'classic_gst');

  const [isCapturing, setIsCapturing] = useState(false);
  const [printerStatus, setPrinterStatus] = useState(() => printerService.getStatus());
  const [isDirectPrinting, setIsDirectPrinting] = useState(false);
  const [directPrintMessage, setDirectPrintMessage] = useState<string | null>(null);
  const [isEwayModalOpen, setIsEwayModalOpen] = useState(false);

  useEffect(() => {
    const currentStatus = printerService.getStatus();
    setPrinterStatus(currentStatus);
    // Auto-adjust bill format based on connected hardware:
    // If a physical USB/Bluetooth thermal printer is paired, default to 'thermal' roll format automatically
    if (currentStatus.connected) {
      setBillFormat('thermal');
    } else {
      setBillFormat(storeSettings.default_invoice_format || 'bill_of_supply');
    }
  }, [isOpen, storeSettings.default_invoice_format]);

  const handlePairUsb = async () => {
    const result = await printerService.requestUsbPrinter();
    setPrinterStatus(printerService.getStatus());
    setDirectPrintMessage(result.message);
    setTimeout(() => setDirectPrintMessage(null), 3500);
  };

  const handleDirectEscPosPrint = async () => {
    if (!sale) return;
    setIsDirectPrinting(true);

    const result = await printerService.printSale(sale, {
      paperWidth,
      cutPaper: true,
      openCashDrawer: true,
      storeName: tenant.business_name || storeSettings.store_name || 'DukaanHQ Store',
      storeAddress: tenant.store_settings.address || storeSettings.address,
      storePhone: tenant.store_settings.phone || storeSettings.phone,
      storeGstin: tenant.store_settings.gstin || storeSettings.gstin,
      pesticideLicense: tenant.store_settings.pesticide_license || tenant.store_settings.drug_license || storeSettings.license_no,
      receiptHeader: tenant.store_settings.custom_receipt_header,
      receiptFooter: tenant.store_settings.custom_receipt_footer,
      upiVpa: tenant.store_settings.upi_vpa || storeSettings.upi_vpa,
    });

    setIsDirectPrinting(false);
    setDirectPrintMessage(result.message);

    // If no hardware is paired, fall back to browser print
    if (!result.silent) {
      window.print();
    }

    setTimeout(() => setDirectPrintMessage(null), 4000);
  };

  const handleStandardPrint = () => {
    window.print();
  };

  const formattedInvoiceNo = formatInvoiceNumber(
    sale?.order.invoice_no || sale?.order.client_order_id.slice(0, 8) || '',
    storeSettings.invoice_prefix
  );

  const fallbackWhatsApp = useCallback(() => {
    if (!sale) return;
    const url = generateWhatsAppReceiptUrl(sale);
    window.open(url, '_blank');
  }, [sale]);

  const handleWhatsApp = async () => {
    const receiptElement = document.getElementById('receipt-capture-area');
    
    // Try to share as an image on mobile devices
    if (navigator.share && navigator.canShare && receiptElement) {
      setIsCapturing(true);
      try {
        const canvas = await html2canvas(receiptElement, { scale: 2, backgroundColor: '#ffffff' });
        canvas.toBlob(async (blob) => {
          if (blob) {
            const file = new File([blob], `invoice-${formattedInvoiceNo}.png`, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
              try {
                await navigator.share({
                  files: [file],
                  title: `${tenant.business_name} Invoice #${formattedInvoiceNo}`,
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

  const handleDownloadPdf = async () => {
    const receiptElement = document.getElementById('receipt-capture-area');
    if (!receiptElement) return;
    setIsCapturing(true);
    try {
      const canvas = await html2canvas(receiptElement, { scale: 2, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const downloadAnchor = document.createElement('a');
      downloadAnchor.href = imgData;
      downloadAnchor.download = `Invoice-${formattedInvoiceNo}.png`;
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      document.body.removeChild(downloadAnchor);
    } catch (err) {
      console.error('Failed to download invoice image/PDF:', err);
    } finally {
      setIsCapturing(false);
    }
  };

  // Keyboard navigation inside Receipt screen
  useEffect(() => {
    if (!isOpen) return;
    const handleReceiptKeys = (e: KeyboardEvent) => {
      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        handleDirectEscPosPrint();
      } else if (e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        handleWhatsApp();
      } else if (e.key === 'Escape' || e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        onNewSale();
      }
    };
    window.addEventListener('keydown', handleReceiptKeys);
    return () => window.removeEventListener('keydown', handleReceiptKeys);
  }, [isOpen, onNewSale, handleDirectEscPosPrint]);

  if (!isOpen || !sale) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[96vh]">
        {/* Header (No-print) */}
        <div className="p-3.5 sm:p-4 border-b border-slate-200 flex items-center justify-between bg-emerald-50/90 no-print">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 leading-tight">Sale Completed Successfully</h3>
              <p className="text-[11px] text-emerald-800 font-medium">
                Invoice <strong className="font-mono text-emerald-950">#{formattedInvoiceNo}</strong> • Saved to Offline Dexie & Synced
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Hardware USB Status Pill */}
            {printerStatus.connected ? (
              <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                <span>{printerStatus.deviceName}</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handlePairUsb}
                className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 px-2.5 py-1 rounded-xl font-bold flex items-center gap-1 cursor-pointer transition-colors"
                title="Pair USB Thermal Printer for silent raw printing"
              >
                <Usb className="w-3 h-3 text-amber-600" />
                <span>Connect USB Printer</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {directPrintMessage && (
          <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-between no-print animate-in fade-in">
            <span>⚡ {directPrintMessage}</span>
          </div>
        )}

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
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Bill of Supply (A4 / Tablet)</span>
              </button>
              <button
                type="button"
                onClick={() => setBillFormat('thermal')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  billFormat === 'thermal'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Thermal Roll (58mm/80mm)</span>
              </button>
            </div>
          </div>

          {/* Invoice Template (Clean Professional Badge) */}
          {billFormat === 'bill_of_supply' && (
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-medium text-[10px] uppercase tracking-wider">Template:</span>
              <span className="bg-white border border-slate-200 px-2 py-0.5 rounded-lg text-xs font-bold text-slate-700 shadow-2xs flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>{INVOICE_THEMES[selectedInvoiceTheme]?.name || 'Classic GST'}</span>
              </span>
            </div>
          )}

          {billFormat === 'thermal' && (
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-medium text-[11px]">Roll Size:</span>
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
              <BillOfSupplyReceipt sale={sale} settings={storeSettings} themeId={selectedInvoiceTheme} />
            ) : (
              <ThermalReceipt sale={sale} paperWidth={paperWidth} />
            )}
          </div>
        </div>

        {/* Actions Footer (No-print) */}
        <div className="p-3 sm:p-4 border-t border-slate-200 bg-white grid grid-cols-2 sm:grid-cols-6 gap-2 no-print">
          {/* Silent Direct Raw Print Button */}
          <Button
            variant="primary"
            size="md"
            onClick={handleDirectEscPosPrint}
            isLoading={isDirectPrinting}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 gap-1.5 text-xs font-black shadow-md border-transparent cursor-pointer"
            title="Prints directly in 200ms using raw ESC/POS commands without browser preview"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>Silent (P)</span>
          </Button>

          {/* Standard Browser Print Button */}
          <Button
            variant="outline"
            size="md"
            onClick={handleStandardPrint}
            className="gap-1.5 text-xs font-bold border-slate-300 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-700" />
            <span>Print (A4)</span>
          </Button>

          {/* E-Way Bill Button for consignments */}
          <Button
            variant="outline"
            size="md"
            onClick={() => setIsEwayModalOpen(true)}
            className={`gap-1.5 text-xs font-bold border-indigo-200 hover:bg-indigo-50 cursor-pointer ${
              (sale?.order.net_amount || 0) >= 50000
                ? 'bg-indigo-50 text-indigo-700 border-indigo-300 animate-pulse'
                : 'text-slate-700'
            }`}
            title="Generate E-Way Bill Permitted for High-Value Consignments"
          >
            <Truck className="w-4 h-4 text-indigo-600" />
            <span>E-Way Bill</span>
          </Button>

          {/* Download PNG/PDF Button */}
          <Button
            variant="outline"
            size="md"
            onClick={handleDownloadPdf}
            isLoading={isCapturing}
            className="gap-1.5 text-xs font-bold border-slate-300 hover:bg-slate-50 cursor-pointer text-slate-800"
            title="Download HD Invoice image file to device"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Save / PDF</span>
          </Button>

          {/* WhatsApp Share Button */}
          <Button
            variant="primary"
            size="md"
            onClick={handleWhatsApp}
            isLoading={isCapturing}
            className="bg-[#25D366] hover:bg-[#20ba5a] text-white gap-1.5 text-xs font-bold shadow-xs cursor-pointer"
          >
            <Share2 className="w-4 h-4 fill-white" />
            <span>WhatsApp (W)</span>
          </Button>

          {/* New Sale Button */}
          <Button
            variant="secondary"
            size="md"
            onClick={onNewSale}
            className="bg-slate-900 hover:bg-slate-800 text-white gap-1.5 text-xs font-bold cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-slate-300" />
            <span>New (Esc)</span>
          </Button>
        </div>
      </div>

      {/* E-Way Bill Modal */}
      <EWayBillModal
        isOpen={isEwayModalOpen}
        onClose={() => setIsEwayModalOpen(false)}
        sale={sale}
      />
    </div>
  );
};
