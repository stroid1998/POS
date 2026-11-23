import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTenant } from '../../context/TenantContext';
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
  Shield,
  Calendar,
  Droplets,
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface NavItem {
  name: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

interface NavGroup {
  id: string;
  label: string;
  badge?: string;
  badgeColor?: string;
  items: NavItem[];
}

export const Sidebar: React.FC = () => {
  const { role } = useAuth();
  const { tenant } = useTenant();

  // Define Departmental Navigation Groups based on active Tenant Features & Labels
  const groups: NavGroup[] = [];

  // Group 1: Counter & Sales
  if (role !== 'field') {
    const counterItems: NavItem[] = [
      {
        name: 'Store Home',
        to: '/',
        icon: Store,
        description: 'Cockpit & Daily Pulse',
      },
    ];

    if (tenant.features.POS) {
      counterItems.push({
        name: tenant.labels.pos || 'Cashier POS',
        to: '/pos',
        icon: ShoppingCart,
        description: 'Fast Counter Billing',
      });
    }

    if (tenant.features.KHATA_LEDGER) {
      counterItems.push({
        name: tenant.labels.ledger || 'Credit Ledger',
        to: '/ledger',
        icon: BookOpen,
        description: `${tenant.labels.customer} Udhar & Passbook`,
      });
    }

    if (tenant.features.ONLINE_STORE) {
      counterItems.push({
        name: 'Online Storefront',
        to: '/store',
        icon: ShoppingBag,
        description: 'Web Orders & Pickup',
      });
    }

    if (tenant.features.CRM) {
      counterItems.push({
        name: `${tenant.labels.customer} CRM`,
        to: '/crm',
        icon: Users,
        description: 'Leads & Pipeline',
      });
    }

    if (tenant.features.MARKETING) {
      counterItems.push({
        name: 'Loyalty & Offers',
        to: '/marketing',
        icon: Tag,
        description: 'Discounts & Reward Points',
      });
    }

    if (tenant.sector === 'agri') {
      counterItems.push({
        name: 'Crop Calendar',
        to: '/crop-calendar',
        icon: Calendar,
        description: '12-Month Gantt & Weather',
      });
      counterItems.push({
        name: 'Spray Schedules',
        to: '/spray-schedule',
        icon: Droplets,
        description: 'Crop Spray Protocols & Doses',
      });
    }

    groups.push({
      id: 'counter',
      label: 'Counter & Sales',
      items: counterItems,
    });
  }

  // Group 2: Field & Logistics
  const fieldItems: NavItem[] = [];
  if (tenant.features.FIELD_SALES) {
    fieldItems.push({
      name: 'Mobile Field-Sales',
      to: '/field-sales',
      icon: Smartphone,
      description: 'Field Bookings & Orders',
    });
  }
  if (tenant.features.DELIVERY) {
    fieldItems.push({
      name: 'Delivery & Routes',
      to: '/delivery',
      icon: Truck,
      description: 'Runs & Dispatches',
    });
  }
  if (tenant.features.HELP_DESK && role !== 'field') {
    fieldItems.push({
      name: 'Help-Desk & Tickets',
      to: '/help-desk',
      icon: LifeBuoy,
      description: 'Support Queries',
    });
  }

  if (fieldItems.length > 0) {
    groups.push({
      id: 'field',
      label: 'Field & Logistics',
      badge: role === 'field' ? 'FIELD' : undefined,
      badgeColor: 'bg-emerald-500/20 text-emerald-300',
      items: fieldItems,
    });
  }

  // Group 3: Warehouse & Supply Chain
  const warehouseItems: NavItem[] = [];
  if (tenant.features.INVENTORY) {
    warehouseItems.push({
      name: tenant.labels.product || 'Products & Stock',
      to: '/products',
      icon: Package,
      description: 'Inventory & Catalog',
    });
  }

  if (role === 'owner' || role === 'manager' || role === 'super_admin') {
    if (tenant.features.PURCHASES) {
      warehouseItems.push({
        name: 'Inward Purchases',
        to: '/purchases',
        icon: FileText,
        description: 'Distributor Bills & AI OCR',
      });
      warehouseItems.push({
        name: 'Suppliers & Vendors',
        to: '/suppliers',
        icon: Building2,
        description: 'Vendors & Payables',
      });
    }

    if (tenant.features.PURCHASE_PLANNING) {
      warehouseItems.push({
        name: 'Purchase Planning',
        to: '/purchase-planning',
        icon: ClipboardList,
        description: 'Auto-Reorder & Indents',
      });
    }

    if (tenant.features.WAREHOUSE) {
      warehouseItems.push({
        name: 'Multi-Depot Warehouses',
        to: '/warehouse',
        icon: WarehouseIcon,
        description: 'Depots & Stock Transfers',
      });
    }
  }

  if (role !== 'field' && warehouseItems.length > 0) {
    groups.push({
      id: 'warehouse',
      label: 'Warehouse & Catalog',
      badge: role === 'staff' ? 'CATALOG' : 'STOCK',
      badgeColor: 'bg-sky-500/20 text-sky-300',
      items: warehouseItems,
    });
  }

  // Group 4: Finance & Executive
  if (role === 'owner' || role === 'manager' || role === 'super_admin') {
    const financeItems: NavItem[] = [];

    if (tenant.features.BI_DASHBOARD) {
      financeItems.push({
        name: 'BI & Analytics',
        to: '/bi-analytics',
        icon: BarChart3,
        description: 'Sales Curves & Trends',
      });
    }

    if (tenant.features.FINANCE) {
      financeItems.push({
        name: 'Finance & Accounts',
        to: '/finance',
        icon: Landmark,
        description: 'Chart of Accounts & GST',
      });
    }

    if (role === 'owner' || role === 'super_admin') {
      if (tenant.features.AUDIT) {
        financeItems.push({
          name: 'Owner Audit & Margins',
          to: '/audit',
          icon: TrendingUp,
          description: 'Cost Margins & Risk',
        });
      }
    }

    if (financeItems.length > 0) {
      groups.push({
        id: 'finance',
        label: 'Finance & Executive',
        badge: role === 'owner' ? 'OWNER' : 'MGMT',
        badgeColor: 'bg-amber-500/20 text-amber-300',
        items: financeItems,
      });
    }
  }

  return (
    <aside
      className="hidden md:flex flex-col w-64 text-slate-100 h-screen sticky top-0 border-r border-slate-800 transition-colors"
      style={{ backgroundColor: tenant.theme.sidebar_bg || '#0f172a' }}
    >
      {/* Brand logo top banner */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-white/10 bg-black/20">
        <div
          className="h-9 w-9 rounded-lg flex items-center justify-center font-black text-white text-base shadow-sm shrink-0"
          style={{ backgroundColor: tenant.theme.primary }}
        >
          {tenant.logo_url ? (
            <img src={tenant.logo_url} alt="" className="w-6 h-6 object-contain" />
          ) : (
            <Store className="w-5 h-5" />
          )}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-extrabold text-sm tracking-wide text-white truncate">
            {tenant.business_name}
          </span>
          <span
            className="text-[10px] font-semibold tracking-wider uppercase truncate"
            style={{ color: tenant.theme.primary_light }}
          >
            {tenant.sector.toUpperCase()} • {role === 'super_admin' ? 'Super Admin' : role === 'owner' ? 'Store Owner' : role === 'manager' ? 'Manager' : role === 'field' ? 'Field Agent' : 'Cashier'}
          </span>
        </div>
      </div>

      {/* Navigation items grouped by Department */}
      <div className="flex-1 py-4 px-3 space-y-6 overflow-y-auto">
        {groups.map((group) => (
          <div key={group.id}>
            <div className="flex items-center justify-between px-3 mb-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {group.label}
              </p>
              {group.badge && (
                <span className={cn('text-[10px] px-1.5 py-0.5 rounded font-mono font-bold', group.badgeColor || 'bg-slate-800 text-slate-400')}>
                  {group.badge}
                </span>
              )}
            </div>
            <nav className="space-y-1">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  style={({ isActive }) => (isActive ? { backgroundColor: tenant.theme.primary } : {})}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                      isActive
                        ? 'text-white shadow-md shadow-slate-950/40'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon
                        className={cn(
                          'w-5 h-5 transition-colors',
                          isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                        )}
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="truncate">{item.name}</span>
                        <span
                          className={cn(
                            'text-[10px] truncate',
                            isActive ? 'text-white/80' : 'text-slate-500'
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
        ))}

        {/* System & Configuration Section */}
        {role !== 'field' && (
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
              <NavLink
                to="/settings"
                style={({ isActive }) => (isActive ? { backgroundColor: tenant.theme.primary } : {})}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                    isActive
                      ? 'text-white shadow-md shadow-slate-950/40'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Settings
                      className={cn(
                        'w-5 h-5 transition-colors',
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                      )}
                    />
                    <div className="flex flex-col">
                      <span>Store Settings</span>
                      <span
                        className={cn(
                          'text-[10px]',
                          isActive ? 'text-white/80' : 'text-slate-500'
                        )}
                      >
                        Printers, Sound & Info
                      </span>
                    </div>
                  </>
                )}
              </NavLink>

              {/* Platform Super Admin Link (Strictly isolated to platform Super Admin) */}
              {role === 'super_admin' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-amber-400 hover:bg-amber-500/10 hover:text-amber-300',
                      isActive && 'bg-amber-500/20 text-amber-200'
                    )
                  }
                >
                  <Shield className="w-5 h-5 text-amber-400" />
                  <div className="flex flex-col">
                    <span className="font-bold">Super Admin HQ</span>
                    <span className="text-[10px] text-amber-400/70">
                      Platform Control Tower
                    </span>
                  </div>
                </NavLink>
              )}
            </nav>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/30 text-[11px] text-slate-500 text-center">
        <p className="font-semibold text-slate-400">{tenant.business_name}</p>
        <p className="text-[10px] text-slate-600">Multi-Tenant Cloud PWA</p>
      </div>
    </aside>
  );
};
