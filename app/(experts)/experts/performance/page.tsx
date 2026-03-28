'use client';

import {
  BarChart3,
  Star,
  TrendingUp,
  Award,
  Clock,
  CheckCircle,
  Target,
  Zap,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { REQUEST_TIER_PAYOUTS } from '@/lib/pricing/config';
import { usePricing } from '@/lib/pricing';
import { formatPrice } from '@/lib/pricing/utils';

// TODO: Migrate from /judge/performance

export default function ExpertPerformancePage() {
  const t = useTranslations('Experts');
  const { currency } = usePricing();

  // Get formatted payout from config (use starter/standard rate as base)
  const expertPayout = formatPrice(REQUEST_TIER_PAYOUTS.starter[currency].perVerdict, currency);

  // Placeholder data
  const stats = {
    rating: 4.8,
    totalVerdicts: 127,
    responseRate: 94,
    avgResponseTime: '4.2 hrs',
  };

  const monthlyVerdicts = [
    { month: 'Oct', count: 18 },
    { month: 'Nov', count: 24 },
    { month: 'Dec', count: 22 },
    { month: 'Jan', count: 31 },
    { month: 'Feb', count: 28 },
    { month: 'Mar', count: 15 },
  ];

  const badges = [
    { name: 'Fast Responder', icon: Clock, earned: true },
    { name: 'Quality Writer', icon: Star, earned: true },
    { name: 'Consistent', icon: Target, earned: true },
    { name: 'Top 10%', icon: Award, earned: false },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Performance</h1>
        <p className="text-gray-600">Track your stats and climb the tiers</p>
      </div>

      {/* Earnings Summary */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-indigo-200">Your Earnings</div>
            <div className="text-3xl font-bold">{expertPayout}</div>
            <div className="text-sm text-indigo-200">per verdict</div>
          </div>
          <div className="text-right">
            <div className="text-sm text-indigo-200">Total Earned</div>
            <div className="text-2xl font-bold">{formatPrice(stats.totalVerdicts * REQUEST_TIER_PAYOUTS.starter[currency].perVerdict, currency)}</div>
            <div className="text-sm text-indigo-200">from {stats.totalVerdicts} verdicts</div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <Star className="h-5 w-5 text-yellow-500" />
            <span className="text-sm text-gray-500">Rating</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.rating}</div>
          <div className="text-xs text-gray-500">out of 5.0</div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <span className="text-sm text-gray-500">Verdicts</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.totalVerdicts}</div>
          <div className="text-xs text-gray-500">completed</div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-5 w-5 text-indigo-500" />
            <span className="text-sm text-gray-500">Response Rate</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.responseRate}%</div>
          <div className="text-xs text-gray-500">of claimed</div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-5 w-5 text-blue-500" />
            <span className="text-sm text-gray-500">Avg. Time</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.avgResponseTime}</div>
          <div className="text-xs text-gray-500">to respond</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Monthly Activity */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Monthly Activity</h2>
          <div className="flex items-end justify-between h-40 gap-2">
            {monthlyVerdicts.map((month, i) => {
              const maxCount = Math.max(...monthlyVerdicts.map(m => m.count));
              const height = (month.count / maxCount) * 100;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full bg-indigo-100 rounded-t"
                    style={{ height: `${height}%` }}
                  >
                    <div
                      className="w-full bg-indigo-500 rounded-t"
                      style={{ height: '100%' }}
                    />
                  </div>
                  <span className="text-xs text-gray-500">{month.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Badges */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Achievements</h2>
          <div className="grid grid-cols-2 gap-4">
            {badges.map((badge, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 p-3 rounded-lg ${
                  badge.earned
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-gray-50 border border-gray-200 opacity-50'
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  badge.earned ? 'bg-green-100' : 'bg-gray-200'
                }`}>
                  <badge.icon className={`h-5 w-5 ${badge.earned ? 'text-green-600' : 'text-gray-400'}`} />
                </div>
                <div>
                  <div className={`font-medium ${badge.earned ? 'text-green-900' : 'text-gray-500'}`}>
                    {badge.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {badge.earned ? 'Earned' : 'Locked'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Development Notice */}
      <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex items-start gap-3">
          <Zap className="h-5 w-5 text-yellow-600 mt-0.5" />
          <div>
            <h3 className="font-medium text-yellow-800">Migration in Progress</h3>
            <p className="text-sm text-yellow-700">
              This is a placeholder performance page. The actual stats and achievements will be migrated from /judge/performance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
