import React from 'react';
import { CompletedSale } from '../../lib/receipt';
import { formatINR, formatISTDate } from '../../lib/utils';
import { getStoreSettings, formatInvoiceNumber } from '../../lib/settings';

interface ThermalReceiptProps {
  sale: CompletedSale;
  paperWidth?: '58mm' | '80mm';
}

export const ThermalReceipt: React.FC<ThermalReceiptProps> = ({ sale, paperWidth = '80mm' }) => {
  const settings = getStoreSettings();
  const { order, items, customer, changeAmount, cashTendered, khataBalanceBefore, khataBalanceAfter } = sale;
  const is58mm = paperWidth === '58mm';
  const formattedInvoiceNo = formatInvoiceNumber(
    order.invoice_no || order.client_order_id.slice(0, 8),
    settings.invoice_prefix
  );

  return (
    <div
      className={`mx-auto bg-white text-black font-mono leading-tight ${
        is58mm ? 'receipt-58mm text-[11px]' : 'receipt-80mm text-xs'
      }`}
    >
      {/* Shop Header */}
      <div className="text-center pb-2 border-b border-dashed border-black">
        <h1 className="font-black text-sm uppercase tracking-wider">{settings.store_name}</h1>
        <p className="text-[10px]">{settings.tagline}</p>
        <p className="text-[10px]">{settings.address}</p>
        <p className="text-[10px]">Phone: {settings.phone}</p>
        <p className="text-[9px] mt-0.5">Lic: {settings.license_no} • GSTIN: {settings.gstin}</p>
      </div>

      {/* Bill Meta */}
      <div className="py-2 border-b border-dashed border-black text-[10px] space-y-0.5">
        <div className="flex justify-between">
          <span>INVOICE: #{formattedInvoiceNo}</span>
          <span>{order.payment_mode}</span>
        </div>
        <div className="flex justify-between">
          <span>DATE: {formatISTDate(order.created_at || new Date())}</span>
        </div>
        {customer && (
          <div className="pt-1 mt-1 border-t border-dotted border-black">
            <p className="font-bold">CUSTOMER: {customer.name}</p>
            <p>VILLAGE: {customer.village} {customer.phone ? `• ${customer.phone}` : ''}</p>
          </div>
        )}
      </div>

      {/* Line Items Table */}
      <div className="py-2 border-b border-dashed border-black">
        <div className="flex justify-between font-bold border-b border-black pb-1 mb-1 text-[10px]">
          <span className="w-1/2">ITEM / BATCH</span>
          <span className="w-1/4 text-center">QTY</span>
          <span className="w-1/4 text-right">TOTAL</span>
        </div>

        <div className="space-y-1.5">
          {items.map((item, idx) => (
            <div key={idx} className="text-[10px]">
              <div className="font-bold">{item.product.name}</div>
              <div className="text-[9px] text-gray-700">
                Batch: {item.batch_no} • Exp: {item.product.expiry_date}
              </div>
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-gray-600">
                  {item.quantity} {item.product.unit_measure} @ {formatINR(item.unit_price, false)}
                </span>
                <span className="font-bold">{formatINR(item.total_amount)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Totals Breakdown */}
      <div className="py-2 border-b border-dashed border-black space-y-1 text-[10px]">
        <div className="flex justify-between">
          <span>SUBTOTAL:</span>
          <span>{formatINR(order.subtotal)}</span>
        </div>

        {order.discount_amount > 0 && (
          <div className="flex justify-between font-bold">
            <span>DISCOUNT:</span>
            <span>-{formatINR(order.discount_amount)}</span>
          </div>
        )}

        <div className="flex justify-between text-[9px] text-gray-700">
          <span>CGST (Est.):</span>
          <span>{formatINR(order.tax_amount / 2)}</span>
        </div>
        <div className="flex justify-between text-[9px] text-gray-700">
          <span>SGST (Est.):</span>
          <span>{formatINR(order.tax_amount / 2)}</span>
        </div>

        {order.additional_charges && order.additional_charges > 0 ? (
          <div className="flex justify-between font-bold">
            <span>{(order.additional_charges_label || 'ADDITIONAL CHARGES').toUpperCase()}:</span>
            <span>+{formatINR(order.additional_charges)}</span>
          </div>
        ) : null}

        {order.round_off_amount && Math.abs(order.round_off_amount) > 0.001 ? (
          <div className="flex justify-between text-[9px] text-gray-700">
            <span>ROUND OFF:</span>
            <span>
              {order.round_off_amount > 0 ? `+${formatINR(order.round_off_amount)}` : `-${formatINR(Math.abs(order.round_off_amount))}`}
            </span>
          </div>
        ) : null}

        <div className="flex justify-between font-black text-sm pt-1 border-t border-black">
          <span>NET PAYABLE:</span>
          <span>{formatINR(order.net_amount)}</span>
        </div>

        {/* Tendered Cash breakdown if CASH mode */}
        {order.payment_mode === 'CASH' && cashTendered !== undefined && (
          <div className="pt-1 mt-1 border-t border-dotted border-black text-[10px] space-y-0.5">
            <div className="flex justify-between">
              <span>CASH TENDERED:</span>
              <span>{formatINR(cashTendered)}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>CHANGE RETURNED:</span>
              <span>{formatINR(changeAmount || 0)}</span>
            </div>
          </div>
        )}

        {/* Khata Ledger Summary if KHATA mode */}
        {order.payment_mode === 'KHATA' && khataBalanceAfter !== undefined && (
          <div className="pt-1 mt-1 border-t border-dotted border-black text-[10px] space-y-0.5 bg-gray-50 p-1">
            <div className="flex justify-between text-gray-700">
              <span>PREVIOUS BALANCE:</span>
              <span>{formatINR(khataBalanceBefore || 0)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>CURRENT BILL DEBIT:</span>
              <span>+{formatINR(order.net_amount)}</span>
            </div>
            <div className="flex justify-between font-bold text-[11px] pt-0.5 border-t border-gray-300">
              <span>NEW OUTSTANDING UDHAR:</span>
              <span>{formatINR(khataBalanceAfter)}</span>
            </div>
          </div>
        )}

        {/* Split Tender breakdown if SPLIT mode */}
        {order.payment_mode === 'SPLIT' && order.split_breakdown && (
          <div className="pt-1 mt-1 border-t border-dotted border-black text-[10px] space-y-0.5 bg-gray-50 p-1">
            <div className="font-bold text-[10px] text-black">SPLIT PAYMENT BREAKDOWN:</div>
            {order.split_breakdown.cash > 0 && (
              <div className="flex justify-between">
                <span>CASH:</span>
                <span>{formatINR(order.split_breakdown.cash)}</span>
              </div>
            )}
            {order.split_breakdown.upi > 0 && (
              <div className="flex justify-between">
                <span>UPI:</span>
                <span>{formatINR(order.split_breakdown.upi)}</span>
              </div>
            )}
            {order.split_breakdown.khata > 0 && (
              <div className="flex justify-between">
                <span>ON KHATA (UDHAR):</span>
                <span>{formatINR(order.split_breakdown.khata)}</span>
              </div>
            )}
            {khataBalanceAfter !== undefined && order.split_breakdown.khata > 0 && (
              <div className="flex justify-between font-bold text-[11px] pt-0.5 border-t border-gray-300">
                <span>NEW TOTAL KHATA:</span>
                <span>{formatINR(khataBalanceAfter)}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Regulatory Footer */}
      <div className="text-center pt-2 text-[9px] space-y-1 text-gray-600">
        <p className="font-bold text-black uppercase">Statutory Notice (Insecticides Act 1968)</p>
        <p>Keep chemicals in original sealed containers away from children & food grains.</p>
        <p>Pesticides once sold cannot be returned or exchanged.</p>
        <p className="font-bold text-black pt-1">Thank you for your visit!</p>
      </div>
    </div>
  );
};
