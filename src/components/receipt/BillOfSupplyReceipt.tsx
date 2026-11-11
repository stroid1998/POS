import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { CompletedSale } from '../../lib/receipt';
import { StoreSettings } from '../../types/database';
import { getStoreSettings, formatInvoiceNumber } from '../../lib/settings';
import { amountToIndianWords } from '../../lib/numberToWords';
import { INVOICE_THEMES, InvoiceThemeId } from '../../config/invoiceThemes';

interface BillOfSupplyReceiptProps {
  sale: CompletedSale;
  settings?: StoreSettings;
  themeId?: InvoiceThemeId;
}

export const BillOfSupplyReceipt: React.FC<BillOfSupplyReceiptProps> = ({
  sale,
  settings: propSettings,
  themeId = 'classic_gst',
}) => {
  const settings = propSettings || getStoreSettings();
  const theme = INVOICE_THEMES[themeId] || INVOICE_THEMES.classic_gst;
  const { order, items, customer } = sale;
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Format date as DD/MM/YYYY matching the real invoice
  const formatDateDDMMYYYY = (dateStr?: string | Date): string => {
    const d = dateStr ? new Date(dateStr) : new Date();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const invoiceDate = formatDateDDMMYYYY(order.created_at);
  const formattedInvoiceNo = formatInvoiceNumber(
    order.invoice_no || order.client_order_id.slice(0, 8),
    settings.invoice_prefix
  );

  const totalQuantity = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const isKhata = order.payment_mode === 'KHATA';
  const receivedAmount = isKhata ? 0 : order.net_amount;
  const balanceDue = isKhata ? order.net_amount : 0;

  // Generate UPI QR Code URL
  const upiId = settings.upi_vpa?.trim() || '';
  const merchantName = settings.bank_account_holder || settings.store_name || 'Kanwar Enterprises';
  const upiString = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
    merchantName
  )}&am=${order.net_amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(formattedInvoiceNo)}`;

  useEffect(() => {
    if (qrCanvasRef.current) {
      QRCode.toCanvas(
        qrCanvasRef.current,
        upiString,
        {
          width: 90,
          margin: 1,
          color: {
            dark: '#000000',
            light: '#ffffff',
          },
        },
        (error) => {
          if (error) console.warn('QR Code generation notice:', error);
        }
      );
    }
  }, [upiString]);

  return (
    <div className={`bill-of-supply-print bg-white text-slate-900 ${theme.fontFamily} p-6 max-w-3xl mx-auto border ${theme.accentBorder} shadow-sm print:shadow-none print:border-none print:p-2 print:max-w-none text-xs leading-normal select-text`}>
      {/* Dynamic Theme Banner Pill (No-print) */}
      <div className="flex items-center justify-between no-print pb-2 mb-2 border-b border-slate-100 text-[10px] text-slate-400">
        <span>Template Style: <strong className="text-slate-700 font-semibold">{theme.name}</strong></span>
        <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-mono font-bold uppercase">{theme.badge}</span>
      </div>

      {/* ======================================================== */}
      {/* 1. TOP HEADER & INVOICE META                             */}
      {/* ======================================================== */}
      <div className={`flex flex-col sm:flex-row justify-between items-start gap-4 p-4 rounded-2xl ${theme.headerBg} ${theme.headerText} mb-4`}>
        {/* Left: Brand / Shop Details */}
        <div className="flex items-start gap-3.5">
          {/* Logo Badge */}
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-xs text-white flex flex-col items-center justify-center font-black shadow-xs shrink-0 border border-white/20">
            <span className="text-lg tracking-wider leading-none">
              {(settings.store_name || 'KE').slice(0, 2).toUpperCase()}
            </span>
            <span className="text-[8px] uppercase tracking-widest text-white/80 mt-0.5">STORE</span>
          </div>

          <div>
            <h1 className="font-extrabold text-lg text-inherit tracking-wide uppercase">
              {settings.store_name || 'RETAIL STORE'}
            </h1>
            {settings.address ? (
              <p className="text-[11px] text-white/80 font-medium">
                {settings.address}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-white/90 font-semibold mt-1">
              {settings.gstin ? (
                <span>
                  GSTIN : <strong className="font-mono">{settings.gstin}</strong>
                </span>
              ) : null}
              {settings.gstin && settings.phone ? <span>•</span> : null}
              {settings.phone ? (
                <span>Mobile : <strong className="font-mono">{settings.phone}</strong></span>
              ) : null}
            </div>
          </div>
        </div>

        {/* Right: Bill of Supply & Document Meta */}
        <div className="text-right sm:min-w-[200px] shrink-0 text-inherit">
          <h2 className="text-base font-black uppercase tracking-tight">
            BILL OF SUPPLY
          </h2>
          <p className="text-[10px] font-bold text-white/70 uppercase tracking-wider mb-2">
            [ ORIGINAL FOR RECIPIENT ]
          </p>

          <div className="bg-slate-50 rounded-lg p-2 border border-slate-200 text-[11px] space-y-0.5 inline-block text-left w-full sm:w-auto">
            <div className="flex justify-between gap-3">
              <span className="text-slate-500 font-semibold">Invoice No. :</span>
              <strong className="font-mono text-slate-900">{formattedInvoiceNo}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500 font-semibold">Date :</span>
              <span className="font-mono text-slate-800">{invoiceDate}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500 font-semibold">Due Date :</span>
              <span className="font-mono text-slate-800">{invoiceDate}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. BILL TO SECTION (Green Pill Banner)                   */}
      {/* ======================================================== */}
      <div className="mt-3.5 border border-slate-300 rounded-lg overflow-hidden">
        {/* Banner Pill Header */}
        <div className="bg-[#e2eed4] text-[#1b4332] font-black text-xs px-3 py-1 uppercase tracking-wide border-b border-slate-300">
          BILL TO
        </div>

        {/* Customer Details Content */}
        <div className="p-2.5 bg-white grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
          <div>
            <span className="text-slate-500 block text-[10px] font-semibold uppercase">Customer Name</span>
            <span className="font-extrabold text-slate-900 text-xs">
              {customer?.name || 'Walk-in Cash Customer'}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-[10px] font-semibold uppercase">Mobile Number</span>
            <span className="font-mono font-bold text-slate-800">
              {customer?.phone || '—'}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-[10px] font-semibold uppercase">Place of Supply</span>
            <span className="font-semibold text-slate-800">
              {customer?.village
                ? `${customer.village}, Himachal Pradesh`
                : settings.state || 'Himachal Pradesh'}
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. ITEMS TABLE (With Light Sage Green Header & Subtotal) */}
      {/* ======================================================== */}
      <div className="mt-3.5 border border-slate-300 rounded-lg overflow-hidden">
        <table className="w-full text-[11px] border-collapse">
          <thead>
            <tr className="bg-[#e2eed4] text-[#1b4332] font-black text-[10px] uppercase border-b border-slate-300">
              <th className="py-2 px-2 text-center w-10 border-r border-slate-300">S.NO.</th>
              <th className="py-2 px-3 text-left border-r border-slate-300">ITEMS</th>
              <th className="py-2 px-2 text-center w-16 border-r border-slate-300">HSN</th>
              <th className="py-2 px-2 text-center w-20 border-r border-slate-300">QTY.</th>
              <th className="py-2 px-2 text-right w-20 border-r border-slate-300">RATE</th>
              <th className="py-2 px-3 text-right w-24">AMOUNT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {items.map((item, idx) => {
              // Standard HSN code fallback for agrochemicals/fertilizers
              const defaultHsn =
                item.product?.category === 'Pesticides' || item.product?.category === 'Insecticides'
                  ? '3808'
                  : item.product?.category === 'Fertilizers'
                  ? '3105'
                  : '3402';

              return (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-2 px-2 text-center font-bold text-slate-700 border-r border-slate-300">
                    {idx + 1}
                  </td>
                  <td className="py-2 px-3 font-semibold text-slate-900 border-r border-slate-300">
                    <div className="font-bold">{item.product?.name || item.product_name}</div>
                    {item.batch_no && (
                      <div className="text-[9px] text-slate-500 font-mono">
                        Batch: {item.batch_no}
                      </div>
                    )}
                  </td>
                  <td className="py-2 px-2 text-center font-mono text-slate-600 border-r border-slate-300">
                    {defaultHsn}
                  </td>
                  <td className="py-2 px-2 text-center font-bold font-mono text-slate-800 border-r border-slate-300">
                    {item.quantity} {item.product?.unit_measure || 'UNIT'}
                  </td>
                  <td className="py-2 px-2 text-right font-mono font-medium text-slate-800 border-r border-slate-300">
                    {item.unit_price.toFixed(2)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                    {item.total_amount.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>

          {/* SUBTOTAL ROW */}
          <tfoot>
            <tr className="bg-[#e2eed4] text-[#1b4332] font-black text-xs border-t border-slate-300">
              <td colSpan={3} className="py-2 px-3 text-left uppercase tracking-wider border-r border-slate-300">
                SUBTOTAL
              </td>
              <td className="py-2 px-2 text-center font-mono border-r border-slate-300">
                {totalQuantity}
              </td>
              <td className="py-2 px-2 border-r border-slate-300"></td>
              <td className="py-2 px-3 text-right font-mono font-extrabold text-slate-900">
                ₹ {order.subtotal.toFixed(2)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* ======================================================== */}
      {/* 4. BOTTOM SECTION: BANK & UPI QR (LEFT) + TOTALS (RIGHT) */}
      {/* ======================================================== */}
      <div className="mt-3.5 grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
        {/* Left Column: Bank Details & Scan & Pay QR */}
        <div className="space-y-3">
          {/* Bank Details */}
          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[11px] space-y-1">
            <h4 className="font-extrabold text-slate-900 uppercase text-[10px] tracking-wider border-b border-slate-200 pb-1">
              Bank Details
            </h4>
            <div className="grid grid-cols-3 gap-1">
              <span className="text-slate-500 font-medium">Name:</span>
              <span className="col-span-2 font-bold text-slate-800">
                {settings.bank_account_holder || settings.store_name || '-'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="text-slate-500 font-medium">IFSC:</span>
              <span className="col-span-2 font-mono font-bold text-slate-800">
                {settings.bank_ifsc || '-'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="text-slate-500 font-medium">Account No:</span>
              <span className="col-span-2 font-mono font-bold text-slate-800">
                {settings.bank_account_no || '-'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <span className="text-slate-500 font-medium">Bank:</span>
              <span className="col-span-2 font-semibold text-slate-800">
                {settings.bank_name || '-'}
              </span>
            </div>
          </div>

          {/* Scan & Pay Using Any UPI App */}
          <div className="border border-emerald-700/40 rounded-lg overflow-hidden bg-white shadow-xs">
            <div className="bg-[#1b4332] text-white text-center font-bold text-[10px] py-1 uppercase tracking-wide">
              Scan & Pay Using Any UPI App
            </div>

            {/* UPI Brand Badges */}
            <div className="px-3 pt-2 pb-1 flex items-center justify-center gap-2 border-b border-slate-100 text-[10px] font-bold">
              <span className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                PhonePe
              </span>
              <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                GPay
              </span>
              <span className="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
                Paytm
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                BHIM UPI
              </span>
            </div>

            {/* QR Code and UPI ID */}
            <div className="p-2.5 flex items-center justify-center gap-4">
              <div className="border border-slate-200 p-1 rounded-md bg-white shadow-xs shrink-0 flex items-center justify-center">
                {settings.static_qr_image_url ? (
                  <img
                    src={settings.static_qr_image_url}
                    alt="Merchant UPI QR"
                    className="w-[84px] h-[84px] object-contain block rounded"
                  />
                ) : (
                  <canvas ref={qrCanvasRef} className="w-[84px] h-[84px] block" />
                )}
              </div>
              <div className="text-left text-[10px]">
                <p className="text-slate-500">Scan QR Code or pay to</p>
                <p className="font-mono font-bold text-slate-900 text-xs break-all">
                  {upiId}
                </p>
                <p className="text-[9px] text-emerald-700 font-semibold mt-1">
                  Instant Payment Confirmation
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Breakdown, Words & Authorized Signatory */}
        <div className="flex flex-col justify-between space-y-3">
          {/* Financial Totals */}
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1.5 text-xs">
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount</span>
                <span className="font-mono">-₹ {order.discount_amount.toFixed(2)}</span>
              </div>
            )}

            {order.additional_charges && order.additional_charges > 0 ? (
              <div className="flex justify-between text-slate-700 font-medium">
                <span>{order.additional_charges_label || 'Additional Charges'}</span>
                <span className="font-mono">+₹ {order.additional_charges.toFixed(2)}</span>
              </div>
            ) : null}

            <div className="flex justify-between font-extrabold text-sm text-slate-900 pt-1 border-t border-slate-300">
              <span>Total Amount</span>
              <span className="font-mono">₹ {order.net_amount.toFixed(2)}</span>
            </div>

            <div className="flex justify-between font-bold text-slate-800">
              <span>Received Amount</span>
              <span className="font-mono">₹ {receivedAmount.toFixed(2)}</span>
            </div>

            {isKhata && (
              <div className="flex justify-between font-bold text-amber-800 bg-amber-50 p-1 rounded border border-amber-200 text-[11px]">
                <span>Balance Due (Udhar)</span>
                <span className="font-mono">₹ {balanceDue.toFixed(2)}</span>
              </div>
            )}

            {order.payment_mode === 'SPLIT' && order.split_breakdown && (
              <div className="bg-emerald-50 p-1.5 rounded border border-emerald-200 text-[11px] space-y-0.5">
                <span className="font-extrabold text-emerald-950 uppercase block text-[10px]">Split Payment Breakdown</span>
                {order.split_breakdown.cash > 0 && (
                  <div className="flex justify-between text-slate-800">
                    <span>Cash</span>
                    <span className="font-mono font-semibold">₹ {order.split_breakdown.cash.toFixed(2)}</span>
                  </div>
                )}
                {order.split_breakdown.upi > 0 && (
                  <div className="flex justify-between text-slate-800">
                    <span>UPI</span>
                    <span className="font-mono font-semibold">₹ {order.split_breakdown.upi.toFixed(2)}</span>
                  </div>
                )}
                {order.split_breakdown.khata > 0 && (
                  <div className="flex justify-between text-amber-900 font-bold">
                    <span>Khata (Udhar)</span>
                    <span className="font-mono">₹ {order.split_breakdown.khata.toFixed(2)}</span>
                  </div>
                )}
              </div>
            )}

            {/* Total Amount in words */}
            <div className="pt-2 border-t border-slate-200">
              <span className="text-[10px] text-slate-500 font-semibold uppercase block">
                Total Amount (in words)
              </span>
              <span className="font-extrabold text-slate-900 text-xs italic">
                {amountToIndianWords(order.net_amount)}
              </span>
            </div>
          </div>

          {/* Terms and Conditions & Signature */}
          <div className="pt-2 flex flex-col justify-between gap-4">
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase">Terms and Conditions</p>
              <p className="text-[11px] text-slate-700 font-medium">
                {settings.terms_and_conditions || 'Thanks for doing business with us!'}
              </p>
            </div>

            {/* Signatory Box */}
            <div className="text-right pt-6">
              <p className="text-xs font-bold text-slate-900">
                For {settings.store_name || 'Kanwar Enterprises'}
              </p>
              <div className="h-10"></div>
              <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wide border-t border-slate-400 pt-1 inline-block min-w-[160px] text-center">
                Authorized Signatory
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
