'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sun, Moon, Menu, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { UserMenu } from '@/components/auth/UserMenu';

export const PAGE_NAV_LINKS = [
  { href: '/templates', label: 'Templates' },
  { href: '/ats-checker', label: 'ATS Checker' },
  { href: '/examples', label: 'Examples' },
  { href: '/create', label: 'AI Builder' },
  { href: '/blog', label: 'Guides' },
];

interface RxNavbarProps {
  fixed?: boolean;
}

export function RxNavbar({ fixed = true }: RxNavbarProps) {
  const { user, openAuthModal } = useAuth();
  const pathname = usePathname();
  const { setMode, resolvedMode } = useTheme();
  const [mounted, setMounted] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isDark = mounted ? resolvedMode === 'dark' : false;
  const toggleTheme = () => setMode(isDark ? 'light' : 'dark');

  return (
    <header className={`site-header top ${fixed ? 'is-fixed' : ''}`}>
      <div className="w">
        <nav aria-label="Main">
          <Link className="logo" href="/">
            <i>R</i>esumeBabu
          </Link>

          <div className="nl">
            {PAGE_NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={isActive ? 'active' : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="auth">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {!user ? (
              <>
                <button
                  type="button"
                  className="si"
                  onClick={() => openAuthModal('signin')}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => openAuthModal('signup')}
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                <Link className="si" href="/dashboard">
                  Dashboard
                </Link>
                <UserMenu />
              </>
            )}

            <button
              type="button"
              className="mob-btn"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        {mobileMenuOpen && (
          <div className="mob-nav" role="navigation" aria-label="Mobile navigation">
            {PAGE_NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={isActive ? 'active' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/about"
              className={pathname === '/about' ? 'active' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              About
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
