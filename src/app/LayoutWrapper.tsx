"use client";

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '../store/authStore';
import { Home, ChevronLeft } from 'lucide-react';

import { useThemeStore } from '../store/themeStore';
import Sidebar from './Sidebar';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const { user, role } = useAuthStore();
  const { theme } = useThemeStore();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme, mounted]);

  useEffect(() => {
    if (mounted && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [user, pathname, router, mounted]);

  if (!mounted) return null;

  if (pathname === '/login' || !user) {
    return <main style={{ minHeight: '100vh', background: 'var(--background)' }}>{children}</main>;
  }

  return (
    <div className="layout-container" style={{ display: 'flex', minHeight: '100vh', background: 'var(--background)' }}>
      <Sidebar />
      <main className="main-content" style={{ flex: 1, padding: '2rem 3rem', overflowY: 'auto' }}>
        {children}
      </main>
    </div>
  );
}
