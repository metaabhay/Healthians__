'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import { Menu, X, User, Heart, PackageSearch, Calendar, LogOut } from 'lucide-react';

const publicNavigation = [
  { name: 'Packages', href: '/packages', icon: PackageSearch },
  { name: "Women's Health", href: '/packages/womens-health', icon: Heart },
  { name: 'Cycle Calculator', href: '/booking/cycle-calculator', icon: Calendar },
  { name: 'Book a Test', href: '/booking', icon: Calendar },
];

interface PublicLayoutProps {
  children: ReactNode;
  showFooter?: boolean;
}

export function PublicLayout({ children, showFooter = true }: PublicLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const dashboardHref = user?.role === 'PROVIDER' || user?.role === 'ADMIN' ? '/provider' : '/dashboard';

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-background-primary flex flex-col">
      <header className="sticky top-0 z-50 border-b border-border-primary bg-background-primary/90 backdrop-blur-sm">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/" className="text-xl font-bold text-text-primary" aria-label="Healthians Home">
                Healthians
              </Link>

              <div className="hidden md:flex items-center gap-6">
                {publicNavigation.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        'text-sm font-medium transition-colors',
                        isActive ? 'text-primary' : 'text-text-secondary hover:text-text-primary',
                      )}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isAuthenticated && user ? (
                <>
                  <Link
                    href={dashboardHref}
                    className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-medium text-text-primary hover:text-primary transition-colors"
                  >
                    <User className="h-4 w-4" />
                    {user.name.split(' ')[0]}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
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
                </>
              )}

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
                        isActive ? 'bg-primary text-primary-foreground' : 'text-text-secondary hover:bg-surface-tertiary',
                      )}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.name}
                    </Link>
                  );
                })}
                <div className="flex gap-2 pt-2 border-t border-border-primary">
                  {isAuthenticated ? (
                    <>
                      <Link
                        href={dashboardHref}
                        className="flex-1 text-center px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-md"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Dashboard
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex-1 text-center px-4 py-2 text-sm font-medium text-text-primary border border-border-primary rounded-md"
                      >
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        className="flex-1 text-center px-4 py-2 text-sm font-medium text-text-primary hover:text-primary"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Login
                      </Link>
                      <Link
                        href="/register"
                        className="flex-1 text-center px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-md hover:bg-primary/90"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Sign Up
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      <main className="flex-1" role="main">
        {children}
      </main>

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
                  <li><Link href="/packages/womens-health" className="hover:text-primary">Women&apos;s Health</Link></li>
                  <li><Link href="/booking" className="hover:text-primary">Book a Test</Link></li>
                  <li><Link href="/booking/cycle-calculator" className="hover:text-primary">Cycle Calculator</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-text-primary mb-3">Portals</h4>
                <ul className="space-y-2 text-sm text-text-secondary">
                  <li><Link href="/onboarding/womens-health" className="hover:text-primary">Life Stage Wizard</Link></li>
                  <li><Link href="/dashboard" className="hover:text-primary">Patient Dashboard</Link></li>
                  <li><Link href="/provider" className="hover:text-primary">Provider Portal</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-text-primary mb-3">Privacy</h4>
                <p className="text-sm text-text-secondary">
                  Discreet packaging, private results, and cycle-aware biomarker timing built in.
                </p>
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
