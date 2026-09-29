import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ShoppingCart,
  BookOpen,
  Package,
  TrendingUp,
  Store,
  FileText,
  Building2,
  Settings,
  Users,
  ShoppingBag,
  Tag,
  Landmark,
  Warehouse as WarehouseIcon,
  ClipboardList,
  Smartphone,
  Truck,
  BarChart3,
  LifeBuoy,
  Code2,
} from 'lucide-react';
import { cn } from '../../lib/utils';

export const Sidebar: React.FC = () => {
  const { role } = useAuth();

  const navigation = [
    {
      name: 'Store Home',
      to: '/',
      icon: Store,
      description: 'Analytics & Launch POS',
    },
    {
      name: 'Cashier POS',
      to: '/pos',
      icon: ShoppingCart,
      description: 'Barcode & Fast Sale',
    },
    {
      name: 'Khata Ledger',
      to: '/ledger',
      icon: BookOpen,
      description: 'Customer Khata & Credit',
    },
    {
      name: 'Grower CRM',
      to: '/crm',
      icon: Users,
      description: 'Leads & Orchard Pipeline',
    },
    {
      name: 'Online Store',
      to: '/store',
      icon: ShoppingBag,
      description: 'Catalog & Web Orders',
    },
    {
      name: 'Marketing & Loyalty',
      to: '/marketing',
      icon: Tag,
      description: 'Coupons & Grower Points',
    },
    {
      name: 'Mobile Field-Sales',
      to: '/field-sales',
      icon: Smartphone,
      description: 'Orchard Orders & Scouting',
    },
    {
      name: 'Delivery & Routes',
      to: '/delivery',
      icon: Truck,
      description: 'Mountain Runs & Dispatches',
    },
    {
      name: 'Farmer Help-Desk',
      to: '/help-desk',
      icon: LifeBuoy,
      description: 'Scab Advisory & Outbreaks',
    },
    {
      name: 'Products & Stock',
      to: '/products',
      icon: Package,
      description: 'Pesticides, Seeds & Tools',
    },
  ];

  const inventoryNavigation = [
    {
      name: 'Inward Purchases',
      to: '/purchases',
      icon: FileText,
      description: 'Distributor Bills & AI OCR',
    },
    {
      name: 'Suppliers & Depots',
      to: '/suppliers',
      icon: Building2,
      description: 'Bayer, Syngenta & Payables',
    },
    {
      name: 'Purchase Planning',
      to: '/purchase-planning',
      icon: ClipboardList,
      description: 'Auto-Reorder & Supplier POs',
    },
    {
      name: 'Multi-Depot Warehouses',
      to: '/warehouse',
      icon: WarehouseIcon,
      description: 'Godowns & Stock Transfers',
    },
    {
      name: 'Finance & Ledger',
      to: '/finance',
      icon: Landmark,
      description: 'Chart of Accounts & GST',
    },
    {
      name: 'BI & Analytics',
      to: '/bi-analytics',
      icon: BarChart3,
      description: 'Seasonal Curves & Margins',
    },
    {
      name: 'Public API & Partners',
      to: '/integrations',
      icon: Code2,
      description: 'REST Keys & Webhooks',
    },
  ];

  const ownerNavigation = [
    {
      name: 'Owner Audit',
      to: '/audit',
      icon: TrendingUp,
      description: 'Margins, Landed Cost & Risk',
    },
  ];

  const systemNavigation = [
    {
      name: 'Store Settings',
      to: '/settings',
      icon: Settings,
      description: 'Printers, Sound & Store Profile',
    },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-100 h-screen sticky top-0 border-r border-slate-800">
      {/* Brand logo top banner */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-800 bg-slate-950/40">
        <div className="h-9 w-9 rounded-lg bg-emerald-600 flex items-center justify-center font-black text-white text-base shadow-sm">
          <Store className="w-5 h-5" />
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold text-sm tracking-wide text-white">KANWAR ERP</span>
          <span className="text-[10px] text-emerald-400 font-semibold tracking-wider uppercase">Theog Orchard Hub</span>
        </div>
      </div>

      {/* Navigation items */}
      <div className="flex-1 py-4 px-3 space-y-6 overflow-y-auto">
        <div>
          <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Operations
          </p>
          <nav className="space-y-1">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/30'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={cn(
                        'w-5 h-5 transition-colors',
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-emerald-400'
                      )}
                    />
                    <div className="flex flex-col">
                      <span>{item.name}</span>
                      <span
                        className={cn(
                          'text-[10px]',
                          isActive ? 'text-emerald-100' : 'text-slate-500'
                        )}
                      >
                        {item.description}
                      </span>
                    </div>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Inventory & Purchases Section (Manager & Owner) */}
        {(role === 'owner' || role === 'manager') && (
          <div>
            <div className="flex items-center justify-between px-3 mb-2">
              <p className="text-[11px] font-bold text-sky-400 uppercase tracking-wider">
                Supply Chain & Stock
              </p>
              <span className="text-[10px] bg-sky-500/20 text-sky-300 px-1.5 py-0.5 rounded font-mono font-bold">
                DISTRIBUTORS
              </span>
            </div>
            <nav className="space-y-1">
              {inventoryNavigation.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                      isActive
                        ? 'bg-sky-600 text-white shadow-md shadow-sky-950/30'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon
                        className={cn(
                          'w-5 h-5 transition-colors',
                          isActive ? 'text-white' : 'text-sky-400 group-hover:text-sky-300'
                        )}
                      />
                      <div className="flex flex-col">
                        <span>{item.name}</span>
                        <span
                          className={cn(
                            'text-[10px]',
                            isActive ? 'text-sky-100' : 'text-slate-500'
                          )}
                        >
                          {item.description}
                        </span>
                      </div>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        )}

        {/* Owner Only Section */}
        {role === 'owner' && (
          <div>
            <div className="flex items-center justify-between px-3 mb-2">
              <p className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                Management
              </p>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-mono font-bold">
                OWNER
              </span>
            </div>
            <nav className="space-y-1">
              {ownerNavigation.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                      isActive
                        ? 'bg-amber-600 text-white shadow-md shadow-amber-950/30'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon
                        className={cn(
                          'w-5 h-5 transition-colors',
                          isActive ? 'text-white' : 'text-amber-400 group-hover:text-amber-300'
                        )}
                      />
                      <div className="flex flex-col">
                        <span>{item.name}</span>
                        <span
                          className={cn(
                            'text-[10px]',
                            isActive ? 'text-amber-100' : 'text-slate-500'
                          )}
                        >
                          {item.description}
                        </span>
                      </div>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        )}

        {/* System & Configuration Section */}
        <div>
          <div className="flex items-center justify-between px-3 mb-2">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              System
            </p>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono font-bold">
              CONFIG
            </span>
          </div>
          <nav className="space-y-1">
            {systemNavigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                    isActive
                      ? 'bg-emerald-700 text-white shadow-md shadow-emerald-950/30'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={cn(
                        'w-5 h-5 transition-colors',
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-emerald-400'
                      )}
                    />
                    <div className="flex flex-col">
                      <span>{item.name}</span>
                      <span
                        className={cn(
                          'text-[10px]',
                          isActive ? 'text-emerald-100' : 'text-slate-500'
                        )}
                      >
                        {item.description}
                      </span>
                    </div>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      {/* Footer / Location & Regulatory stamp */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/30 text-[11px] text-slate-500 text-center">
        <p className="font-semibold text-slate-400">The Insecticides Act Compliant</p>
        <p className="text-[10px] text-slate-600">v1.0 • Offline Ready PWA</p>
      </div>
    </aside>
  );
};
