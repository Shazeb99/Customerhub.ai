'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FiHome, FiPackage, FiShoppingBag, FiTrendingUp, FiUsers, FiGift, FiBell, FiSettings, FiLogOut } from 'react-icons/fi';

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user !== undefined) {
      if (!user) {
        router.push('/login');
      } else if (user.role !== 'vendor') {
        router.push('/merchant-console');
      } else {
        setLoading(false);
      }
    }
  }, [user, router]);

  if (loading || !user || user.role !== 'vendor') {
    return (
       <div className="min-h-[50vh] flex items-center justify-center">
         <div className="animate-pulse flex gap-2">
            <div className="w-2 h-2 bg-indigo-600 rounded-full" />
            <div className="w-2 h-2 bg-indigo-600 rounded-full delay-100" />
            <div className="w-2 h-2 bg-indigo-600 rounded-full delay-200" />
         </div>
       </div>
    );
  }

  const navItems = [
    { name: 'Dashboard', href: '/vendor/dashboard', icon: FiHome },
    { name: 'Products', href: '/vendor/products', icon: FiPackage },
    { name: 'Orders', href: '/vendor/orders', icon: FiShoppingBag },
    { name: 'Sales Overview', href: '/vendor/analytics', icon: FiTrendingUp },
    { name: 'Customers', href: '/vendor/customers', icon: FiUsers },
    { name: 'Hub Rewards', href: '/vendor/rewards', icon: FiGift },
    { name: 'Alerts', href: '/vendor/notifications', icon: FiBell },
    { name: 'Store Settings', href: '/vendor/settings', icon: FiSettings },
  ];

  return (
    <div className="min-h-[calc(100vh-100px)] flex bg-[#f8fafc]">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 shrink-0 hidden md:flex flex-col">
        <div className="p-4 flex-1">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/vendor/dashboard' && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive 
                      ? 'bg-indigo-50 text-indigo-700 font-bold' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
                  }`}
                >
                  <Icon size={18} className={isActive ? 'text-indigo-700' : 'text-slate-400'} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="p-4 border-t border-slate-200">
          <button onClick={() => { logout(); router.push('/'); }} className="flex w-full items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all font-medium">
            <FiLogOut size={18} />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
