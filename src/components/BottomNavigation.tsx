
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, ShoppingBag, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/contexts/UserContext';

const studentNavItems = [
  { to: '/', icon: Home, label: 'Home', exact: true },
  { to: '/search', icon: Search, label: 'Explore' },
  { to: '/orders', icon: ShoppingBag, label: 'Orders' },
  { to: '/profile', icon: User, label: 'Me' },
];

const BottomNavigation = () => {
  const { role } = useUser();

  // Vendors have their own dashboard layout
  if (role === 'vendor') {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-paper border-t-2 border-ink z-50 md:border-x-2">
      <div className="flex items-center justify-around px-3 py-2">
        {studentNavItems.map(({ to, icon: Icon, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center gap-0.5 rounded-2xl px-4 py-1.5 min-w-[64px] text-xs font-semibold transition-colors",
                isActive
                  ? "bg-butter text-ink border-2 border-ink"
                  : "border-2 border-transparent text-ink/55 hover:text-ink"
              )
            }
          >
            <Icon className="w-5 h-5" strokeWidth={2.25} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNavigation;
