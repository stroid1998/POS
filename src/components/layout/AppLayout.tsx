import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { NavDrawer } from './NavDrawer';
import { TransactionHubModal } from '../pos/TransactionHubModal';
import { RecentSalesDrawer } from '../pos/RecentSalesDrawer';
import { ShiftCloseModal } from '../pos/ShiftCloseModal';
import { InPosSettlementModal } from '../pos/InPosSettlementModal';
import { InPosReturnModal } from '../pos/InPosReturnModal';
import { ExpenseModal } from '../pos/ExpenseModal';
import { GstReportModal } from '../reports/GstReportModal';
import { ReceiptModal } from '../checkout/ReceiptModal';
import { useAuth } from '../../context/AuthContext';
import { CompletedSale } from '../../lib/receipt';
import { WifiOff } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const { isOnline } = useAuth();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isTransactionHubOpen, setIsTransactionHubOpen] = useState(false);

  // Quick Action Modals
  const [isRecentSalesOpen, setIsRecentSalesOpen] = useState(false);
  const [isShiftCloseOpen, setIsShiftCloseOpen] = useState(false);
  const [isPaymentInOpen, setIsPaymentInOpen] = useState(false);
  const [isSaleReturnOpen, setIsSaleReturnOpen] = useState(false);
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [isGstReportOpen, setIsGstReportOpen] = useState(false);
  const [reprintOrder, setReprintOrder] = useState<CompletedSale | null>(null);

  return (
    <div className="min-h-screen bg-[#f0f5f7] flex flex-col md:flex-row font-sans">
      {/* Desktop Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <Header
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onOpenTransactionHub={() => setIsTransactionHubOpen(true)}
        />

        {/* Offline Warning Banner (Non-intrusive notification) */}
        {!isOnline && (
          <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-inner">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-slate-950" />
              <span>
                Network disconnected. Kanwar POS is operating in local Dexie mode. Transactions will be queued and synced automatically once connection returns.
              </span>
            </div>
            <span className="bg-amber-600 text-white text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
              Offline Queue Active
            </span>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 p-3 sm:p-4 md:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Slide-Over Navigation Drawer */}
      <NavDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />

      {/* Mobile Transaction Quick Action Hub Modal */}
      <TransactionHubModal
        isOpen={isTransactionHubOpen}
        onClose={() => setIsTransactionHubOpen(false)}
        onOpenRecentSales={() => setIsRecentSalesOpen(true)}
        onOpenShiftClose={() => setIsShiftCloseOpen(true)}
        onOpenPaymentIn={() => setIsPaymentInOpen(true)}
        onOpenSaleReturn={() => setIsSaleReturnOpen(true)}
        onOpenExpense={() => setIsExpenseOpen(true)}
        onOpenGstReport={() => setIsGstReportOpen(true)}
      />

      {/* Today's Bills & Corrections Drawer */}
      {isRecentSalesOpen && (
        <RecentSalesDrawer
          isOpen={isRecentSalesOpen}
          onClose={() => setIsRecentSalesOpen(false)}
          onReprintOrder={(order) => {
            const saleRecord: CompletedSale = {
              order,
              items: (order.items || []).map((it) => ({
                id: it.id || String(Math.random()),
                order_id: order.id,
                product_id: it.product_id,
                batch_no: it.batch_no || '',
                quantity: it.quantity,
                unit_price: it.unit_price,
                tax_rate: it.tax_rate,
                total_amount: it.total_amount,
                product: (it as any).product || {
                  id: it.product_id,
                  sku: it.product_id,
                  name: it.product_name || 'Product',
                  brand: '',
                  category: 'OTHER',
                  batch_no: it.batch_no || '',
                  expiry_date: '',
                  retail_price: it.unit_price,
                  unit_measure: 'UNIT',
                  current_stock: 0,
                  gst_rate: it.tax_rate,
                  is_active: true,
                  created_at: order.created_at,
                  updated_at: order.created_at,
                },
              })),
              customer: null,
            };
            setReprintOrder(saleRecord);
          }}
        />
      )}

      {/* Shift Close / Cash Reconciliation Modal */}
      {isShiftCloseOpen && (
        <ShiftCloseModal
          isOpen={isShiftCloseOpen}
          onClose={() => setIsShiftCloseOpen(false)}
        />
      )}

      {/* In-POS Customer Khata Settlement Modal (Payment In) */}
      {isPaymentInOpen && (
        <InPosSettlementModal
          isOpen={isPaymentInOpen}
          onClose={() => setIsPaymentInOpen(false)}
        />
      )}

      {/* In-POS Sale Return Modal */}
      {isSaleReturnOpen && (
        <InPosReturnModal
          isOpen={isSaleReturnOpen}
          onClose={() => setIsSaleReturnOpen(false)}
        />
      )}

      {/* Petty Cash / Out of Drawer Expense Modal */}
      {isExpenseOpen && (
        <ExpenseModal
          isOpen={isExpenseOpen}
          onClose={() => setIsExpenseOpen(false)}
        />
      )}

      {/* GST Tax Report & CA Filing Export Modal */}
      {isGstReportOpen && (
        <GstReportModal
          isOpen={isGstReportOpen}
          onClose={() => setIsGstReportOpen(false)}
        />
      )}

      {/* Thermal Receipt Reprint Modal */}
      {reprintOrder && (
        <ReceiptModal
          isOpen={!!reprintOrder}
          onClose={() => setReprintOrder(null)}
          onNewSale={() => setReprintOrder(null)}
          sale={reprintOrder}
        />
      )}
    </div>
  );
};
