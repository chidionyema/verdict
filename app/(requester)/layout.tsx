import Link from 'next/link';
import { RequesterNavigation } from '@/components/navigation/RequesterNavigation';
import { LocaleSwitcher } from '@/components/locale-switcher';

export default function RequesterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RequesterNavigation />

      {/* Main content with padding for mobile bottom nav */}
      <div className="pb-20 md:pb-0">
        {children}
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white/80 backdrop-blur-sm mt-8 hidden md:block">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p className="text-center sm:text-start">
            © {new Date().getFullYear()} AskVerdict. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <LocaleSwitcher />
            <Link
              href="/legal/terms"
              className="hover:text-gray-900 underline-offset-4 hover:underline"
            >
              Terms
            </Link>
            <Link
              href="/legal/privacy"
              className="hover:text-gray-900 underline-offset-4 hover:underline"
            >
              Privacy
            </Link>
            <Link
              href="/experts"
              className="text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Become an Expert →
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
