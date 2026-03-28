'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import {
  DollarSign,
  Clock,
  Shield,
  TrendingUp,
  CheckCircle,
  Star,
  ArrowRight,
  Zap,
  Users,
  Award,
} from 'lucide-react';
import {
  REQUEST_TIER_PAYOUTS,
  PRICING_TIERS,
} from '@/lib/pricing/config';
import { usePricing, getRequestTierPayoutRange } from '@/lib/pricing';
import { formatPrice } from '@/lib/pricing/utils';

export default function ExpertLandingPage() {
  const t = useTranslations('Experts');
  const { currency } = usePricing();

  // Get the expert payout range (£10-£12 based on request tier)
  const expertPayoutRange = getRequestTierPayoutRange(currency);

  // Base payout for simple messaging (starter/standard rate)
  const basePayout = formatPrice(
    REQUEST_TIER_PAYOUTS.starter[currency].perVerdict,
    currency
  );

  // Get consumer tiers (what's actually live on the platform)
  const consumerTiers = PRICING_TIERS.filter(tier => tier.track === 'consumer');

  // Benefits with translations
  const benefits = [
    { icon: Clock, title: t('benefits.flexibleSchedule'), desc: t('benefits.flexibleScheduleDesc') },
    { icon: DollarSign, title: t('benefits.fairCompensation'), desc: t('benefits.fairCompensationDescSimple', { payout: expertPayoutRange }) },
    { icon: Shield, title: t('benefits.anonymous'), desc: t('benefits.anonymousDesc') },
    { icon: TrendingUp, title: t('benefits.careerGrowth'), desc: t('benefits.careerGrowthDesc') },
    { icon: Award, title: t('benefits.meaningfulWork'), desc: t('benefits.meaningfulWorkDesc') },
    { icon: Users, title: t('benefits.expertCommunity'), desc: t('benefits.expertCommunityDesc') },
    { icon: Star, title: t('benefits.recognition'), desc: t('benefits.recognitionDesc') },
    { icon: Zap, title: t('benefits.simplePlatform'), desc: t('benefits.simplePlatformDesc') },
  ];

  // How it works steps
  const steps = [
    {
      icon: Shield,
      title: t('howItWorks.step1Title'),
      description: t('howItWorks.step1Description'),
    },
    {
      icon: Users,
      title: t('howItWorks.step2Title'),
      description: t('howItWorks.step2Description'),
    },
    {
      icon: DollarSign,
      title: t('howItWorks.step3Title'),
      description: t('howItWorks.step3DescriptionSimple', { payout: expertPayoutRange }),
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 text-white overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-sm">
              <Zap className="h-4 w-4 text-yellow-400" />
              <span>{t('hero.badge', { count: '500' })}</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              {t('hero.title')}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                {t('hero.titleHighlight')}
              </span>
            </h1>

            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              {t('hero.subtitleSimple', { payout: expertPayoutRange })}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link
                href="/experts/apply"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-slate-900 text-lg font-bold rounded-xl hover:bg-gray-100 transition-colors"
              >
                {t('hero.applyCta')}
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 text-white text-lg font-semibold rounded-xl hover:bg-white/20 transition-colors"
              >
                {t('hero.learnMoreCta')}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-8 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '$2.4M+', label: t('stats.paidToExperts') },
              { value: '48hrs', label: t('stats.avgResponseTime') },
              { value: '4.8/5', label: t('stats.expertSatisfaction') },
              { value: '500+', label: t('stats.activeExperts') },
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-2xl md:text-3xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t('howItWorks.title')}
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {t('howItWorks.subtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100"
              >
                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-4">
                  <step.icon className="h-6 w-6 text-indigo-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Earnings Section */}
      <section id="earnings" className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t('earnings.title')}
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {t('earnings.subtitle')}
            </p>
          </div>

          {/* Main earning card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-8 md:p-12 text-white text-center mb-12"
          >
            <div className="text-6xl md:text-7xl font-black mb-2">
              {expertPayoutRange}
            </div>
            <div className="text-xl text-indigo-200 mb-6">
              {t('earnings.perVerdict')}
            </div>
            <p className="text-indigo-100 max-w-lg mx-auto mb-8">
              {t('earnings.description')}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <div className="bg-white/20 rounded-lg px-4 py-2">
                <span className="text-white/80 text-sm">{t('earnings.payoutSchedule')}</span>
              </div>
              <div className="bg-white/20 rounded-lg px-4 py-2">
                <span className="text-white/80 text-sm">{t('earnings.noMinimum')}</span>
              </div>
            </div>
          </motion.div>

          {/* Request types you'll handle */}
          <div className="bg-gray-50 rounded-2xl p-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-6 text-center">
              {t('earnings.requestTypesTitle')}
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              {consumerTiers.map((tier, i) => (
                <div
                  key={tier.id}
                  className="bg-white rounded-xl p-4 border border-gray-200"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-900">{tier.name}</span>
                    <span className="text-sm text-gray-500">{tier.expertCount} verdicts</span>
                  </div>
                  <p className="text-sm text-gray-600">{tier.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t('benefits.title')}
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, i) => (
              <div key={i} className="bg-white rounded-xl p-6 border border-gray-100">
                <benefit.icon className="h-8 w-8 text-indigo-600 mb-3" />
                <h3 className="font-semibold text-gray-900 mb-1">{benefit.title}</h3>
                <p className="text-sm text-gray-600">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            {t('cta.title')}
          </h2>
          <p className="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
            {t('cta.subtitle')}
          </p>
          <Link
            href="/experts/apply"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-indigo-600 text-lg font-bold rounded-xl hover:bg-gray-100 transition-colors"
          >
            {t('cta.button')}
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
