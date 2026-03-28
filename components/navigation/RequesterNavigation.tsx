'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Scale,
  Menu,
  X,
  Home,
  FileText,
  CreditCard,
  User,
  LogOut,
  HelpCircle,
  PlusCircle,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { usePricing } from '@/lib/pricing';
import type { User as SupabaseUser } from '@supabase/supabase-js';

export function RequesterNavigation() {
  const pathname = usePathname();
  const { startingPrice } = usePricing();
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Load user on mount
  useEffect(() => {
    const supabase = createClient();

    async function loadUser() {
      // Check session first to avoid AuthSessionMissingError
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
      }
    }
    loadUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  const isActive = (path: string) => pathname === path;

  const navItems = [
    { href: '/#how-it-works', label: 'How It Works' },
    { href: '/pricing', label: 'Pricing' },
  ];

  const authNavItems = [
    { href: '/dashboard', label: 'My Requests', icon: FileText },
    { href: '/credits', label: 'Credits', icon: CreditCard },
  ];

  return (
    <>
      {/* Desktop Navigation */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-gray-900">
              <Scale className="h-6 w-6 text-indigo-600" />
              <span>AskVerdict</span>
            </Link>

            {/* Desktop Nav Items */}
            <div className="hidden md:flex items-center gap-6">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "text-sm font-medium transition-colors",
                    isActive(item.href)
                      ? "text-indigo-600"
                      : "text-gray-600 hover:text-gray-900"
                  )}
                >
                  {item.label}
                </Link>
              ))}

              {user ? (
                <>
                  {authNavItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "text-sm font-medium transition-colors",
                        isActive(item.href)
                          ? "text-indigo-600"
                          : "text-gray-600 hover:text-gray-900"
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}

                  {/* User Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
                    >
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                        <User className="h-4 w-4 text-indigo-600" />
                      </div>
                      <ChevronDown className="h-4 w-4" />
                    </button>

                    <AnimatePresence>
                      {userMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1"
                        >
                          <Link
                            href="/account"
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <User className="h-4 w-4" />
                            Account
                          </Link>
                          <Link
                            href="/help"
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <HelpCircle className="h-4 w-4" />
                            Help
                          </Link>
                          <hr className="my-1 border-gray-100" />
                          <Link
                            href="/experts"
                            className="flex items-center gap-2 px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-50"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <Sparkles className="h-4 w-4" />
                            Become an Expert
                          </Link>
                          <hr className="my-1 border-gray-100" />
                          <button
                            onClick={handleSignOut}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                          >
                            <LogOut className="h-4 w-4" />
                            Sign Out
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <Link
                  href="/auth/login"
                  className="text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                  Sign In
                </Link>
              )}

              {/* Primary CTA */}
              <Link
                href="/submit"
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <PlusCircle className="h-4 w-4" />
                Get Verdict — {startingPrice}
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-gray-900"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-gray-100 bg-white"
            >
              <div className="px-4 py-4 space-y-3">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block py-2 text-gray-600 hover:text-gray-900"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}

                {user ? (
                  <>
                    {authNavItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center gap-2 py-2 text-gray-600 hover:text-gray-900"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    ))}
                    <Link
                      href="/account"
                      className="flex items-center gap-2 py-2 text-gray-600 hover:text-gray-900"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <User className="h-4 w-4" />
                      Account
                    </Link>
                    <hr className="border-gray-100" />
                    <Link
                      href="/experts"
                      className="flex items-center gap-2 py-2 text-indigo-600"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Sparkles className="h-4 w-4" />
                      Become an Expert
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-2 py-2 text-red-600"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    href="/auth/login"
                    className="block py-2 text-gray-600 hover:text-gray-900"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                )}

                <Link
                  href="/submit"
                  className="flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <PlusCircle className="h-4 w-4" />
                  Get Verdict — {startingPrice}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 pb-safe">
        <div className="flex items-center justify-around h-16">
          <Link
            href="/"
            className={cn(
              "flex flex-col items-center gap-1 px-3 py-2",
              isActive('/') ? "text-indigo-600" : "text-gray-500"
            )}
          >
            <Home className="h-5 w-5" />
            <span className="text-xs">Home</span>
          </Link>

          <Link
            href="/submit"
            className="flex flex-col items-center gap-1 px-3 py-2 text-indigo-600"
          >
            <div className="w-10 h-10 -mt-4 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg">
              <PlusCircle className="h-5 w-5 text-white" />
            </div>
            <span className="text-xs">Submit</span>
          </Link>

          {user ? (
            <>
              <Link
                href="/dashboard"
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-2",
                  isActive('/dashboard') ? "text-indigo-600" : "text-gray-500"
                )}
              >
                <FileText className="h-5 w-5" />
                <span className="text-xs">Requests</span>
              </Link>

              <Link
                href="/account"
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-2",
                  isActive('/account') ? "text-indigo-600" : "text-gray-500"
                )}
              >
                <User className="h-5 w-5" />
                <span className="text-xs">Account</span>
              </Link>
            </>
          ) : (
            <Link
              href="/auth/login"
              className="flex flex-col items-center gap-1 px-3 py-2 text-gray-500"
            >
              <User className="h-5 w-5" />
              <span className="text-xs">Sign In</span>
            </Link>
          )}
        </div>
      </nav>
    </>
  );
}

export default RequesterNavigation;
