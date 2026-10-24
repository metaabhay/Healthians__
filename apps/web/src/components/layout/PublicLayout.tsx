'use client';

import React from 'react';
import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@healthians/ui';
import { Menu, X, ShoppingCart, User, Heart, PackageSearch } from 'lucide-react';

const publicNavigation = [
  { name: 'Packages', href: '/packages', icon: PackageSearch },
  { name: 'Women\'s Health', href: '/packages/womens-health', icon: Heart },
  { name: 'Book a Test', href: '/booking', icon: Calendar },
];

interface PublicLayoutProps {
  children: ReactNode;
  cartCount?: number;
  showFooter?: boolean;
}

export function PublicLayout({ children, cartCount = 0, showFooter = true }: PublicLayoutProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-background-primary flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border-primary bg-background-primary/90 backdrop-blur-sm">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-8">
              <Link href="/" className="text-xl font-bold text-text-primary" aria-label="Healthians Home">
                Healthians
              </Link>

              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center gap-6">
                {publicNavigation.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        'text-sm font-medium transition-colors',
                        isActive ? 'text-primary' : 'text-text-secondary hover:text-text-primary'
                      )}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <Link
                href="/packages"
                className="hidden sm:flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-text-primary"
              >
                <Heart className="h-5 w-5" />
                Women\'s Health
              </Link>

              <Link
                href="/cart"
                className="relative p-2 rounded-full hover:bg-surface-tertiary transition-colors"
                aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} items` : ''}`}
              >
                <ShoppingCart className="h-5 w-5 text-text-secondary" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-[10px] font-medium text-primary-foreground flex items-center justify-center">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>

              <Link
                href="/login"
                className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-medium text-text-primary hover:text-primary transition-colors"
              >
                <User className="h-4 w-4" />
                Login
              </Link>

              <Link
                href="/register"
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-md hover:bg-primary/90 transition-colors"
              >
                Sign Up
              </Link>

              {/* Mobile menu button */}
              <button
                className="md:hidden p-2 rounded-md hover:bg-surface-tertiary"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-border-primary animate-slide-down">
              <div className="flex flex-col gap-2">
                {publicNavigation.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        'px-3 py-2 rounded-lg text-sm font-medium',
                        isActive ? 'bg-primary text-primary-foreground' : 'text-text-secondary hover:bg-surface-tertiary'
                      )}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.name}
                    </Link>
                  );
                })}
                <div className="flex gap-2 pt-2 border-t border-border-primary">
                  <Link href="/login" className="flex-1 text-center px-4 py-2 text-sm font-medium text-text-primary hover:text-primary">Login</Link>
                  <Link href="/register" className="flex-1 text-center px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-md hover:bg-primary/90">Sign Up</Link>
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Main content */}
      <main className="flex-1" role="main">
        {children}
      </main>

      {/* Footer */}
      {showFooter !== false && (
        <footer className="border-t border-border-primary bg-surface-primary">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid gap-8 md:grid-cols-4">
              <div>
                <h3 className="text-lg font-semibold text-text-primary mb-4">Healthians</h3>
                <p className="text-sm text-text-secondary">
                  Making preventive healthcare accessible, personalized, and discreet for every woman.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-text-primary mb-3">Quick Links</h4>
                <ul className="space-y-2 text-sm text-text-secondary">
                  <li><Link href="/packages" className="hover:text-primary">All Packages</Link></li>
                  <li><Link href="/packages/womens-health" className="hover:text-primary">Women\'s Health</Link></li>
                  <li><Link href="/booking" className="hover:text-primary">Book a Test</Link></li>
                  <li><Link href="/faq" className="hover:text-primary">FAQ</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-text-primary mb-3">Support</h4>
                <ul className="space-y-2 text-sm text-text-secondary">
                  <li><Link href="/help" className="hover:text-primary">Help Center</Link></li>
                  <li><Link href="/contact" className="hover:text-primary">Contact Us</Link></li>
                  <li><Link href="/privacy" className="hover:text-primary">Privacy Policy</Link></li>
                  <li><Link href="/terms" className="hover:text-primary">Terms of Service</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-text-primary mb-3">Connect</h4>
                <div className="flex gap-4">
                  <a href="#" className="text-text-secondary hover:text-primary" aria-label="Twitter"><svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg></a>
                  <a href="#" className="text-text-secondary hover:text-primary" aria-label="LinkedIn"><svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg></a>
                  <a href="#" className="text-text-secondary hover:text-primary" aria-label="Instagram"><svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></a>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-border-primary text-center text-sm text-text-tertiary">
              © {new Date().getFullYear()} Healthians. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

import { Calendar } from 'lucide-react';