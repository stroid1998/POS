import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  X,
  ChevronRight,
  ShoppingCart,
  BookOpen,
  Package,
  FileText,
  Building2,
  TrendingUp,
  Settings,
  Shield,
  Store,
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
  Calendar,
  Droplets,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTenant } from '../../context/TenantContext';

interface NavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface DrawerItem {
  name: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
}

interface DrawerGroup {
  id: string;
  label: string;
  items: DrawerItem[];
}

export const NavDrawer: React.FC<NavDrawerProps> = ({ isOpen, onClose }) => {
  const { role } = useAuth();
  const { tenant } = useTenant();

  if (!isOpen) return null;

  const groups: DrawerGroup[] = [];

  // Group 1: Counter & Sales (Only if not purely field agent)
  if (role !== 'field') {
    const counterItems: DrawerItem[] = [
      {
        name: 'Store Dashboard (Home)',
        to: '/',
        icon: Store,
        badge: 'Home',
      },
    ];

    if (tenant.features.POS !== false) {
      counterItems.push({
        name: tenant.labels.pos || 'Invoice / POS Terminal',
        to: '/pos',
        icon: ShoppingCart,
        badge: 'Fast Bill',
      });
    }

    if (tenant.features.KHATA_LEDGER !== false) {
      counterItems.push({
        name: `${tenant.labels.customer || 'Party'} (Ledger)`,
        to: '/ledger',
        icon: BookOpen,
        badge: 'Ledger',
      });
    }

    if (tenant.features.ONLINE_STORE) {
      counterItems.push({
        name: 'Online Storefront',
        to: '/store',
        icon: ShoppingBag,
        badge: 'Store',
      });
    }

    if (tenant.features.CRM) {
      counterItems.push({
        name: `${tenant.labels.customer || 'Customer'} CRM`,
        to: '/crm',
        icon: Users,
        badge: 'Pipeline',
      });
    }

    if (tenant.features.MARKETING) {
      counterItems.push({
        name: 'Marketing & Loyalty',
        to: '/marketing',
        icon: Tag,
        badge: 'Offers',
      });
    }

    if (tenant.sector === 'agri') {
      counterItems.push({
        name: 'Crop Calendar & Weather',
        to: '/crop-calendar',
        icon: Calendar,
        badge: 'Agronomy',
      });
      counterItems.push({
        name: 'Spray Schedules & Rx',
        to: '/spray-schedule',
        icon: Droplets,
        badge: 'Protocols',
      });
    }

    groups.push({
      id: 'counter',
      label: 'Counter & Sales',
      items: counterItems,
    });
  }

  // Group 2: Field & Logistics
  const fieldItems: DrawerItem[] = [];
  if (tenant.features.FIELD_SALES) {
    fieldItems.push({
      name: 'Mobile Field-Sales',
      to: '/field-sales',
      icon: Smartphone,
      badge: 'Field',
    });
  }
  if (tenant.features.DELIVERY) {
    fieldItems.push({
      name: 'Delivery & Routes',
      to: '/delivery',
      icon: Truck,
      badge: 'Runs',
    });
  }

  if (tenant.features.HELP_DESK && role !== 'field') {
    fieldItems.push({
      name: 'Help-Desk & Tickets',
      to: '/help-desk',
      icon: LifeBuoy,
      badge: 'Support',
    });
  }

  if (fieldItems.length > 0) {
    groups.push({
      id: 'field',
      label: 'Field & Logistics',
      items: fieldItems,
    });
  }

  // Group 3: Warehouse & Supply Chain
  if (role !== 'field') {
    const warehouseItems: DrawerItem[] = [
      {
        name: 'Inventory & Catalog',
        to: '/products',
        icon: Package,
        badge: 'Catalog',
      },
    ];

    if (role === 'owner' || role === 'manager') {
      warehouseItems.push(
        {
          name: 'Inward Purchases',
          to: '/purchases',
          icon: FileText,
          badge: 'OCR Bills',
        },
        {
          name: 'Suppliers & Depots',
          to: '/suppliers',
          icon: Building2,
          badge: 'Depots',
        },
        {
          name: 'Purchase Planning',
          to: '/purchase-planning',
          icon: ClipboardList,
          badge: 'Reorder',
        },
        {
          name: 'Multi-Depot Warehouses',
          to: '/warehouse',
          icon: WarehouseIcon,
          badge: 'Godowns',
        }
      );
    }

    groups.push({
      id: 'warehouse',
      label: 'Warehouse & Supply Chain',
      items: warehouseItems,
    });
  }

  // Group 4: Finance & Executive (Manager & Owner)
  if (role === 'owner' || role === 'manager') {
    const execItems: DrawerItem[] = [
      {
        name: 'BI & Analytics',
        to: '/bi-analytics',
        icon: BarChart3,
        badge: 'Insights',
      },
      {
        name: 'Finance & Accounts',
        to: '/finance',
        icon: Landmark,
        badge: 'GST & PL',
      },
    ];

    if (role === 'owner') {
      execItems.push({
        name: 'Owner Audit & Margins',
        to: '/audit',
        icon: TrendingUp,
        badge: 'Audit',
      });
    }

    execItems.push({
      name: 'Public API & Partners',
      to: '/integrations',
      icon: Code2,
      badge: 'APIs',
    });

    groups.push({
      id: 'finance',
      label: 'Finance & Executive',
      items: execItems,
    });
  }

  // System link
  const systemItem: DrawerItem = {
    name: 'App Settings & Hardware',
    to: '/settings',
    icon: Settings,
    badge: 'Config',
  };

  return (
    <div className="fixed inset-0 z-50 flex md:hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Drawer content */}
      <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-left duration-200">
        {/* Header */}
        <div>
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-2xl text-white flex items-center justify-center font-black text-sm shadow-sm"
                style={{ backgroundColor: tenant.theme.primary }}
              >
                {tenant.business_name.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 leading-tight">
                  {tenant.business_name}
                </h3>
                {role && (
                  <p className="text-[11px] font-medium capitalize mt-0.5 flex items-center gap-1" style={{ color: tenant.theme.primary }}>
                    <Shield className="w-3 h-3" /> {role} Profile
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links grouped by Department */}
          <div className="p-3 space-y-4 overflow-y-auto max-h-[calc(100vh-160px)]">
            {groups.map((group) => (
              <div key={group.id} className="space-y-1">
                <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {group.label}
                </p>
                {group.items.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={onClose}
                    style={({ isActive }) => (isActive ? { backgroundColor: tenant.theme.primary_light, color: tenant.theme.primary_dark } : {})}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                        isActive
                          ? 'font-bold shadow-xs'
                          : 'text-slate-700 hover:bg-slate-50 font-medium'
                      }`
                    }
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                        <link.icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs">{link.name}</span>
                    </div>
                    <span className="text-[10px] font-mono font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                      {link.badge}
                    </span>
                  </NavLink>
                ))}
              </div>
            ))}

            {/* System */}
            {role !== 'field' && (
              <div className="pt-2 border-t border-slate-100 space-y-1">
                <NavLink
                  to={systemItem.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                      isActive
                        ? 'bg-[#e8f3f4] text-[#0e525b] font-bold shadow-xs'
                        : 'text-slate-700 hover:bg-slate-50 font-medium'
                    }`
                  }
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                      <systemItem.icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs">{systemItem.name}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </NavLink>

                {/* Pinned Super Admin Module Link (Only visible if authenticated platform super admin) */}
                {role === 'super_admin' && (
                  <NavLink
                    to="/admin/analytics"
                    onClick={onClose}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl transition-all bg-amber-500/15 text-amber-950 font-bold border border-amber-500/30 hover:bg-amber-500/25 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/25 flex items-center justify-center text-amber-700">
                        <Shield className="w-4 h-4 fill-amber-500/30" />
                      </div>
                      <span className="text-xs font-black">Super Admin HQ</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-500/20 px-2 py-0.5 rounded-md">
                      PLATFORM
                    </span>
                  </NavLink>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1 font-semibold text-slate-700">
              <Shield className="w-3.5 h-3.5 text-[#0e525b]" />
              Role: {(role || 'STAFF').toUpperCase()}
            </span>
            <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-slate-200 font-bold">
              v1.0 PWA
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
