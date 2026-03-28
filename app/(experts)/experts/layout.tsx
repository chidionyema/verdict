import Link from 'next/link';
import { ExpertNavigation } from '@/components/navigation/ExpertNavigation';

export default function ExpertLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <ExpertNavigation />

      {/* Main content with padding for mobile bottom nav */}
      <div className="pb-20 md:pb-0">
        {children}
      </div>

      {/* Expert Footer - Different styling */}
      <footer className="border-t border-slate-200 bg-slate-900 text-gray-400 mt-8 hidden md:block">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="text-center sm:text-start">
            © {new Date().getFullYear()} AskVerdict Expert Network
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/experts/help"
              className="hover:text-white transition-colors"
            >
              Expert Help Center
            </Link>
            <Link
              href="/experts/guidelines"
              className="hover:text-white transition-colors"
            >
              Guidelines
            </Link>
            <Link
              href="/legal/expert-terms"
              className="hover:text-white transition-colors"
            >
              Expert Terms
            </Link>
            <span className="text-slate-600">|</span>
            <Link
              href="/"
              className="text-indigo-400 hover:text-indigo-300"
            >
              Need advice? →
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
