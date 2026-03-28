'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Scale,
  Menu,
  X,
  LayoutDashboard,
  InboxIcon,
  DollarSign,
  BarChart3,
  User,
  LogOut,
  HelpCircle,
  ChevronDown,
  CheckCircle,
  Star,
  Zap,
  FileQuestion,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import type { User as SupabaseUser } from '@supabase/supabase-js';

interface ExpertStats {
  pendingVerdicts: number;
  weeklyEarnings: number;
  tier: 'community' | 'senior' | 'executive';
}

export function ExpertNavigation() {
  const pathname = usePathname();
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [stats, setStats] = useState<ExpertStats>({
    pendingVerdicts: 0,
    weeklyEarnings: 0,
    tier: 'community',
  });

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

  const isActive = (path: string) => pathname.startsWith(path);

  // Fetch expert stats
  useEffect(() => {
    if (!user) return;

    async function fetchStats() {
      // TODO: Implement actual stats fetching
      // For now, using placeholder data
      setStats({
        pendingVerdicts: 3,
        weeklyEarnings: 127.50,
        tier: 'community',
      });
    }

    fetchStats();
  }, [user]);

  const navItems = [
    { href: '/experts/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/experts/queue', label: 'Queue', icon: InboxIcon, badge: stats.pendingVerdicts > 0 ? stats.pendingVerdicts : undefined },
    { href: '/experts/earnings', label: 'Earnings', icon: DollarSign },
    { href: '/experts/performance', label: 'Performance', icon: BarChart3 },
  ];

  const tierConfig = {
    community: { label: 'Community', color: 'bg-gray-100 text-gray-700', icon: Star },
    senior: { label: 'Senior', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
    executive: { label: 'Executive', color: 'bg-purple-100 text-purple-700', icon: Zap },
  };

  const currentTier = tierConfig[stats.tier];

  return (
    <>
      {/* Desktop Navigation */}
      <header className="sticky top-0 z-50 bg-slate-900 text-white">
        <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/experts" className="flex items-center gap-2 font-bold text-xl">
              <Scale className="h-6 w-6 text-indigo-400" />
              <span>AskVerdict</span>
              <span className="text-xs font-normal bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full">
                Experts
              </span>
            </Link>

            {/* Desktop Nav Items */}
            <div className="hidden md:flex items-center gap-1">
              {user && navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-white/10 text-white"
                      : "text-gray-300 hover:text-white hover:bg-white/5"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                  {item.badge && (
                    <span className="bg-indigo-500 text-white text-xs px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}
            </div>

            {/* Right Side */}
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <>
                  {/* Earnings Summary */}
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 rounded-lg">
                    <DollarSign className="h-4 w-4 text-green-400" />
                    <span className="text-sm font-medium text-green-400">
                      ${stats.weeklyEarnings.toFixed(2)} this week
                    </span>
                  </div>

                  {/* Tier Badge */}
                  <div className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium", currentTier.color)}>
                    <currentTier.icon className="h-4 w-4" />
                    {currentTier.label}
                  </div>

                  {/* User Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      className="flex items-center gap-2 text-sm font-medium text-gray-300 hover:text-white"
                    >
                      <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center">
                        <User className="h-4 w-4 text-white" />
                      </div>
                      <ChevronDown className="h-4 w-4" />
                    </button>

                    <AnimatePresence>
                      {userMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 text-gray-900"
                        >
                          <div className="px-4 py-2 border-b border-gray-100">
                            <p className="text-sm font-medium truncate">{user.email}</p>
                            <p className="text-xs text-gray-500">{currentTier.label} Expert</p>
                          </div>
                          <Link
                            href="/experts/account"
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <User className="h-4 w-4" />
                            Account Settings
                          </Link>
                          <Link
                            href="/experts/help"
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <HelpCircle className="h-4 w-4" />
                            Expert Help Center
                          </Link>
                          <hr className="my-1 border-gray-100" />
                          <Link
                            href="/"
                            className="flex items-center gap-2 px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-50"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <FileQuestion className="h-4 w-4" />
                            Need advice yourself?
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
                <>
                  <Link
                    href="/auth/login?redirect=/experts"
                    className="text-sm font-medium text-gray-300 hover:text-white"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/experts/apply"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white text-sm font-semibold rounded-lg hover:bg-indigo-600 transition-colors"
                  >
                    Apply to Join
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-300 hover:text-white"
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
              className="md:hidden border-t border-slate-700 bg-slate-800"
            >
              <div className="px-4 py-4 space-y-2">
                {user ? (
                  <>
                    {/* Stats Summary */}
                    <div className="flex items-center justify-between py-3 px-3 bg-slate-700/50 rounded-lg mb-4">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-green-400" />
                        <span className="text-sm text-green-400">${stats.weeklyEarnings.toFixed(2)}/week</span>
                      </div>
                      <div className={cn("flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium", currentTier.color)}>
                        <currentTier.icon className="h-3 w-3" />
                        {currentTier.label}
                      </div>
                    </div>

                    {navItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center justify-between py-3 px-3 rounded-lg",
                          isActive(item.href)
                            ? "bg-indigo-500/20 text-white"
                            : "text-gray-300 hover:bg-slate-700"
                        )}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className="h-5 w-5" />
                          {item.label}
                        </div>
                        {item.badge && (
                          <span className="bg-indigo-500 text-white text-xs px-2 py-0.5 rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    ))}

                    <hr className="border-slate-700 my-2" />

                    <Link
                      href="/experts/account"
                      className="flex items-center gap-3 py-3 px-3 text-gray-300 hover:bg-slate-700 rounded-lg"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <User className="h-5 w-5" />
                      Account
                    </Link>

                    <Link
                      href="/"
                      className="flex items-center gap-3 py-3 px-3 text-indigo-400 hover:bg-slate-700 rounded-lg"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <FileQuestion className="h-5 w-5" />
                      Need advice yourself?
                    </Link>

                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-3 py-3 px-3 text-red-400 hover:bg-slate-700 rounded-lg w-full"
                    >
                      <LogOut className="h-5 w-5" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/auth/login?redirect=/experts"
                      className="block py-3 px-3 text-gray-300 hover:bg-slate-700 rounded-lg"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/experts/apply"
                      className="flex items-center justify-center gap-2 w-full py-3 bg-indigo-500 text-white font-semibold rounded-lg"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Apply to Join
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Bottom Navigation */}
      {user && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900 border-t border-slate-700 pb-safe">
          <div className="flex items-center justify-around h-16">
            <Link
              href="/experts/dashboard"
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2",
                isActive('/experts/dashboard') ? "text-indigo-400" : "text-gray-400"
              )}
            >
              <LayoutDashboard className="h-5 w-5" />
              <span className="text-xs">Dashboard</span>
            </Link>

            <Link
              href="/experts/queue"
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2 relative",
                isActive('/experts/queue') ? "text-indigo-400" : "text-gray-400"
              )}
            >
              <InboxIcon className="h-5 w-5" />
              {stats.pendingVerdicts > 0 && (
                <span className="absolute top-1 right-1 bg-indigo-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                  {stats.pendingVerdicts}
                </span>
              )}
              <span className="text-xs">Queue</span>
            </Link>

            <Link
              href="/experts/earnings"
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2",
                isActive('/experts/earnings') ? "text-indigo-400" : "text-gray-400"
              )}
            >
              <DollarSign className="h-5 w-5" />
              <span className="text-xs">Earnings</span>
            </Link>

            <Link
              href="/experts/performance"
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2",
                isActive('/experts/performance') ? "text-indigo-400" : "text-gray-400"
              )}
            >
              <BarChart3 className="h-5 w-5" />
              <span className="text-xs">Stats</span>
            </Link>

            <Link
              href="/experts/account"
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2",
                isActive('/experts/account') ? "text-indigo-400" : "text-gray-400"
              )}
            >
              <User className="h-5 w-5" />
              <span className="text-xs">Account</span>
            </Link>
          </div>
        </nav>
      )}
    </>
  );
}

export default ExpertNavigation;
