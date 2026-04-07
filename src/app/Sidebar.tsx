"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { 
  LayoutDashboard, 
  Fuel, 
  Truck, 
  Users, 
  UserSquare2, 
  Scale, 
  Receipt, 
  FileText, 
  BookOpen, 
  Settings2,
  LogOut,
  ChevronRight,
  Sun,
  Moon
} from 'lucide-react';

export default function Sidebar() {
  const { user, role, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navItems = [
    { 
      category: 'Operations', 
      items: [
        { name: 'Overview', href: '/', icon: LayoutDashboard, show: true },
        { name: 'Dispatch Board', href: '/dispatch', icon: LayoutDashboard, show: role === 'Admin' || role === 'Dispatcher' },
        { name: 'Fuel Tracking', href: '/fuel', icon: Fuel, show: role === 'Admin' || role === 'Dispatcher' },
        { name: 'Vehicles', href: '/vehicles', icon: Truck, show: role === 'Admin' || role === 'Dispatcher' },
        { name: 'Personnel', href: '/drivers', icon: UserSquare2, show: role === 'Admin' || role === 'Dispatcher' },
        { name: 'Customers', href: '/customers', icon: Users, show: role === 'Admin' || role === 'Dispatcher' },
      ]
    },
    {
      category: 'Accounting',
      items: [
        { name: 'Trial Balance', href: '/trial-balance', icon: Scale, show: role === 'Admin' || role === 'Accountant' },
        { name: 'Invoicing', href: '/billing', icon: Receipt, show: role === 'Admin' || role === 'Accountant' },
        { name: 'Sales Journal', href: '/sales-journal', icon: FileText, show: role === 'Admin' || role === 'Accountant' },
        { name: 'Manual Ledger', href: '/journal-entries', icon: BookOpen, show: role === 'Admin' || role === 'Accountant' },
      ]
    },
    {
      category: 'Admin',
      items: [
        { name: 'Pricing', href: '/pricing', icon: Settings2, show: role === 'Admin' },
      ]
    }
  ];

  return (
    <aside className="sidebar">
      <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <img src="/mht-logo.png" alt="Logo" style={{ height: '50px', marginBottom: '1rem' }} />
        <div style={{ fontSize: '0.9rem', fontWeight: 900, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          M.H. Tan
        </div>
      </div>

      <nav style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
        {navItems.map((section, idx) => (
          <div key={idx} style={{ marginBottom: '2rem' }}>
            {section.items.some(i => i.show) && (
              <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '1rem', paddingLeft: '1rem' }}>
                {section.category}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {section.items.map((item, itemIdx) => (
                item.show && (
                  <Link 
                    key={itemIdx}
                    href={item.href}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '1rem', 
                      padding: '0.75rem 1.25rem', 
                      borderRadius: 'var(--radius-md)',
                      color: pathname === item.href ? 'var(--primary)' : 'var(--foreground)',
                      background: pathname === item.href ? 'rgba(245, 158, 11, 0.08)' : 'transparent',
                      fontWeight: pathname === item.href ? 800 : 600,
                      transition: 'all 0.2s ease',
                      fontSize: '0.9rem'
                    }}
                    className="nav-link"
                  >
                    <item.icon size={18} />
                    <span style={{ flex: 1 }}>{item.name}</span>
                    {pathname === item.href && <ChevronRight size={14} />}
                  </Link>
                )
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div style={{ marginTop: 'auto', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
        <button 
          onClick={toggleTheme}
          style={{ 
            width: '100%', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '1rem', 
            padding: '0.75rem 1.25rem', 
            borderRadius: 'var(--radius-md)',
            color: 'var(--foreground)',
            background: 'var(--surface-hover)',
            border: '1px solid var(--glass-border)',
            fontSize: '0.9rem',
            fontWeight: 700,
            cursor: 'pointer',
            marginBottom: '1rem'
          }}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', padding: '0.5rem 1rem' }}>
          <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.9rem' }}>
            {user?.email?.[0].toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email?.split('@')[0]}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontWeight: 600 }}>{role}</div>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          style={{ 
            width: '100%', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '1rem', 
            padding: '0.75rem 1.25rem', 
            borderRadius: 'var(--radius-md)',
            color: '#ef4444',
            background: 'rgba(239, 68, 68, 0.05)',
            border: 'none',
            fontSize: '0.9rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>

      <style jsx>{`
        .nav-link:hover {
          background: rgba(245, 158, 11, 0.04) !important;
          color: var(--primary) !important;
          transform: translateX(4px);
        }
      `}</style>
    </aside>
  );
}
