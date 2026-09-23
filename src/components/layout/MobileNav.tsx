import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShoppingCart, BookOpen, Package, TrendingUp, FileText, Settings } from 'lucide-react';
import { cn } from '../../lib/utils';

export const MobileNav: React.FC = () => {
  const { role } = useAuth();

  const items = [
    { name: 'POS', to: '/pos', icon: ShoppingCart },
    { name: 'Khata', to: '/ledger', icon: BookOpen },
    { name: 'Stock', to: '/products', icon: Package },
  ];

  if (role === 'owner' || role === 'manager') {
    items.push({ name: 'Inward', to: '/purchases', icon: FileText });
  }

  if (role === 'owner') {
    items.push({ name: 'Audit', to: '/audit', icon: TrendingUp });
    items.push({ name: 'Settings', to: '/settings', icon: Settings });
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-slate-900 border-t border-slate-800 flex items-center justify-around z-40 px-2">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center justify-center flex-1 py-1 px-2 rounded-lg transition-colors',
              isActive
                ? 'text-emerald-400 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            )
          }
        >
          {({ isActive }) => (
            <>
              <item.icon className={cn('w-5 h-5 mb-0.5', isActive && 'text-emerald-400')} />
              <span className="text-[10px] tracking-wide">{item.name}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};
