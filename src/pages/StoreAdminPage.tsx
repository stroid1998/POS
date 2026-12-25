import React, { useEffect, useState, useMemo } from 'react';
import {
  ShoppingBag,
  Copy,
  Check,
  ExternalLink,
  Clock,
  CheckCircle2,
  TrendingUp,
  Users,
  Search,
  RefreshCw,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useTenant } from '../context/TenantContext';
import { formatINR } from '../lib/utils';

interface OnlineOrderSummary {
  id: string;
  invoice_no: string | null;
  client_order_id: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  net_amount: number;
  payment_mode: string;
  status: string;
  notes?: string | null;
  created_at: string;
}

export const StoreAdminPage: React.FC = () => {
  const { tenant } = useTenant();
  const [orders, setOrders] = useState<OnlineOrderSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [fulfillmentFilter, setFulfillmentFilter] = useState<'ALL' | 'PICKUP' | 'DELIVERY'>('ALL');

  const publicStoreUrl = `${window.location.origin}/shop${tenant?.slug ? `/${tenant.slug}` : ''}`;

  const loadOnlineOrders = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('id, invoice_no, client_order_id, customer_name, customer_phone, net_amount, payment_mode, status, notes, created_at')
        .order('created_at', { ascending: false })
        .limit(100);

      if (!error && data) {
        setOrders(data as OnlineOrderSummary[]);
      }
    } catch (err) {
      console.error('[StoreAdminPage] Failed to load orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOnlineOrders();
  }, []);

  const handleMarkPaid = async (orderId: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'COMPLETED' })
        .eq('id', orderId);
      if (!error) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: 'COMPLETED' } : o))
        );
      }
    } catch (err) {
      console.error('[StoreAdminPage] Mark paid failed:', err);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicStoreUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pendingCount = orders.filter((o) => o.status === 'PENDING_CONFIRMATION' || o.status === 'PENDING').length;
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.net_amount) || 0), 0);
    const uniqueCustomers = new Set(orders.map((o) => o.customer_phone || o.customer_name).filter(Boolean)).size;
    return { totalOrders, pendingCount, totalRevenue, uniqueCustomers };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    let list = orders;
    if (fulfillmentFilter === 'PICKUP') {
      list = list.filter((o) => o.notes?.includes('[PICKUP]'));
    } else if (fulfillmentFilter === 'DELIVERY') {
      list = list.filter((o) => o.notes?.includes('[DELIVERY]'));
    }
    if (!searchTerm.trim()) return list;
    const q = searchTerm.toLowerCase();
    return list.filter(
      (o) =>
        (o.invoice_no && o.invoice_no.toLowerCase().includes(q)) ||
        (o.customer_name && o.customer_name.toLowerCase().includes(q)) ||
        (o.customer_phone && o.customer_phone.toLowerCase().includes(q))
    );
  }, [orders, searchTerm, fulfillmentFilter]);

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header + Public Link Share */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
            <ShoppingBag className="w-4 h-4" />
            <span>Online Storefront Analytics</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Storefront Orders &amp; Insights
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Share your public link with customers. Incoming orders appear here for review.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Link Copied!' : 'Copy Store Link'}</span>
          </button>
          <a
            href="/shop"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Preview /shop</span>
          </a>
          <button
            type="button"
            onClick={loadOnlineOrders}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{stats.totalOrders}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>Pending Review</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 mt-2">{stats.pendingCount}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>Order Value</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{formatINR(stats.totalRevenue)}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>Unique Customers</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{stats.uniqueCustomers}</div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-black text-slate-900 mr-2">Orders</h2>
            {(['ALL', 'PICKUP', 'DELIVERY'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFulfillmentFilter(tab)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  fulfillmentFilter === tab
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab === 'ALL' ? 'All' : tab === 'PICKUP' ? 'Store Pickup' : 'Delivery'}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search order ID, name, phone..."
              className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full sm:w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4 font-bold">Order ID</th>
                <th className="py-3 px-4 font-bold">Customer</th>
                <th className="py-3 px-4 font-bold">Phone</th>
                <th className="py-3 px-4 font-bold">Amount</th>
                <th className="py-3 px-4 font-bold">Fulfillment</th>
                <th className="py-3 px-4 font-bold">Payment</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Date</th>
                <th className="py-3 px-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    {isLoading ? 'Loading orders...' : 'No orders found.'}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const isPickup = order.notes?.includes('[PICKUP]');
                  const isDelivery = order.notes?.includes('[DELIVERY]');
                  const isPaid = order.status === 'COMPLETED' || order.status === 'PAID';
                  return (
                  <tr key={order.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">
                      {order.invoice_no || order.client_order_id || order.id.slice(0, 8)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {order.customer_name || 'Walk-in'}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{order.customer_phone || '—'}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {formatINR(Number(order.net_amount) || 0)}
                    </td>
                    <td className="py-3 px-4">
                      {isPickup ? (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700">
                          Store Pickup
                        </span>
                      ) : isDelivery ? (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700">
                          Delivery
                        </span>
                      ) : (
                        <span className="text-slate-400">Counter</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          isPaid ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {order.payment_mode} • {isPaid ? 'Paid' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700">
                        <CheckCircle2 className="w-3 h-3" />
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(order.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      {!isPaid ? (
                        <button
                          type="button"
                          onClick={() => handleMarkPaid(order.id)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
