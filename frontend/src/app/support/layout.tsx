'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { FiHelpCircle, FiMail, FiShield } from 'react-icons/fi';

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { name: 'FAQ & Help', href: '/support/faq', icon: FiHelpCircle },
    { name: 'Contact AI Support', href: '/support/ai-support', icon: FiMail },
    { name: 'Privacy & Security', href: '/support/privacy-security', icon: FiShield },
  ];

  return (
    <div className="flex flex-1">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 shrink-0 hidden md:flex flex-col">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-xl font-black text-slate-800 tracking-tight">Support Hub</h2>
          </div>
          <div className="p-4 flex-1">
            <nav className="space-y-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                      isActive 
                        ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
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
        </aside>

        {/* Mobile Navigation (Responsive UI) */}
        <div className="md:hidden w-full bg-white border-b border-slate-200 overflow-x-auto sticky top-0 left-0 z-10 shadow-sm">
          <nav className="flex px-4 py-3 min-w-max gap-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all whitespace-nowrap ${
                    isActive 
                      ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-100' 
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon size={16} className={isActive ? 'text-indigo-700' : 'text-slate-400'} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <main className="flex-1 min-w-0 md:pt-0 pt-16">
          <div className="p-6 md:p-10 max-w-5xl mx-auto">
            {children}
          </div>
        </main>
      </div>
  );
}
