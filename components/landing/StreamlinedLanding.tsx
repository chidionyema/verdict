'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useInView } from 'framer-motion';
import {
  ArrowRight,
  Upload,
  Users,
  MessageSquare,
  Star,
  CheckCircle,
  Shield,
  Clock,
  Zap,
  Lock,
  Play,
  Quote,
} from 'lucide-react';
import { EnhancedHero } from './EnhancedHero';
import { SocialProofStats } from './SocialProofStats';
import { Testimonials } from './Testimonials';
import { UseCases } from './UseCases';
import { TrustIndicators } from './TrustIndicators';
import { ExpertNetwork } from './ExpertNetwork';
import { LiveActivityFeed } from './LiveActivityFeed';
import { StickyCTA } from './StickyCTA';
import { usePricing } from '@/lib/pricing';
import { useAnalytics } from '@/components/analytics-provider'; // Import useAnalytics hook

export function StreamlinedLanding() {
  const router = useRouter();
  const pricing = usePricing();
  const { trackEvent } = useAnalytics();

  // Track CTA clicks
  const handleCTAClick = (ctaName: string) => {
    trackEvent('cta_click', { cta_name: ctaName });
  };

  const handleUseCaseCTA = () => {
    trackEvent('use_case_cta_click');
    router.push('/submit');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Live Activity Banner */}
      <LiveActivityFeed variant="banner" />

      {/* SECTION 1: Enhanced Hero */}
      <EnhancedHero onCTAClick={() => handleCTAClick('enhanced_hero_primary')} />

      {/* SECTION 2: Social Proof Stats */}
      <div className="bg-white py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <SocialProofStats variant="compact" showCategories={false} />
        </div>
      </div>

      {/* SECTION 3: How It Works + Demo */}
      <DemoSection pricing={pricing} trackEvent={trackEvent} />

      {/* SECTION 4: Use Cases */}
      <div className="bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <UseCases variant="grid" showCTA={false} onCTAClick={handleUseCaseCTA} />
        </div>
      </div>

      {/* SECTION 5: Expert Network */}
      <div className="bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ExpertNetwork />
        </div>
      </div>

      {/* SECTION 6: Testimonials */}
      <div className="bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Testimonials variant="carousel" />
        </div>
      </div>

      {/* SECTION 7: Trust Indicators */}
      <div className="bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <TrustIndicators variant="full" />
        </div>
      </div>

      {/* SECTION 8: Pricing */}
      <PricingSection pricing={pricing} trackEvent={trackEvent} />

      {/* SECTION 9: Vision (for investors) */}
      <VisionSection />

      {/* SECTION 10: Final CTA */}
      <FinalCTASection pricing={pricing} trackEvent={trackEvent} />

      {/* Floating Activity Feed (desktop only) */}
      <LiveActivityFeed variant="floating" />

      {/* Sticky CTA (mobile only) */}
      <StickyCTA
        ctaText={`Get Your Verdict — ${pricing.startingPrice}`}
        ctaLink="/submit"
        secondaryText="Expert verdicts in 48 hours"
        showTrust={true}
        onCTAClick={() => handleCTAClick('sticky_cta')}
      />
    </div>
  );
}

// ============================================
// SECTION 2: Demo Section
// ============================================
function DemoSection({ pricing, trackEvent }: { pricing: ReturnType<typeof usePricing>; trackEvent: (eventName: string, properties?: Record<string, unknown>) => void }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [activeStep, setActiveStep] = useState(0);

  // Get price range from consumer tiers
  const consumerTiers = pricing.tiers.filter(t => t.track === 'consumer');
  const minPrice = pricing.startingPrice;
  const maxPrice = consumerTiers.length > 0
    ? consumerTiers[consumerTiers.length - 1].formattedPrice
    : minPrice;

  const steps = [
    {
      icon: Upload,
      title: "Describe your dilemma",
      description: "Career, relationship, life choice — add context",
      visual: (
        <div className="bg-gray-100 rounded-xl p-6 text-center">
          <div className="w-16 h-16 bg-indigo-100 rounded-xl mx-auto mb-4 flex items-center justify-center">
            <Upload className="h-8 w-8 text-indigo-600" />
          </div>
          <p className="text-gray-600 text-sm">"Should I take this startup offer with 20% less salary but equity?"</p>
          <div className="mt-4 bg-gradient-to-br from-blue-100 to-indigo-100 h-32 rounded-lg flex items-center justify-center text-gray-400 text-sm">
            Attach documents, images, or links
          </div>
        </div>
      ),
    },
    {
      icon: Users,
      title: "Experts review",
      description: "Verified professionals with real credentials",
      visual: (
        <div className="space-y-3">
          {[
            { role: "Career Coach", credential: "15 yrs exp" },
            { role: "Tech Executive", credential: "Ex-Google" },
            { role: "Startup Advisor", credential: "3 exits" },
          ].map((expert, i) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                i === 0 ? 'bg-green-500' : i === 1 ? 'bg-blue-500' : 'bg-purple-500'
              }`}>
                #{i + 1}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900">{expert.role}</div>
                <div className="text-xs text-gray-500">{expert.credential}</div>
              </div>
              <CheckCircle className={`h-5 w-5 ${i <= 1 ? 'text-green-500' : 'text-gray-300'}`} />
            </div>
          ))}
        </div>
      ),
    },
    {
      icon: MessageSquare,
      title: "Get your verdict",
      description: "Detailed reasoning from each expert",
      visual: (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xl font-bold text-green-600">Strong Yes</span>
            <div className="text-sm text-gray-500">3/3 agree</div>
          </div>
          {[
            { expert: "Career Coach", text: "The equity upside outweighs short-term salary cut." },
            { expert: "Tech Exec", text: "Rare growth opportunity at your career stage." },
          ].map((r, i) => (
            <div key={i} className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-500">{r.expert}</span>
              </div>
              <p className="text-sm text-gray-700">"{r.text}"</p>
            </div>
          ))}
          <div className="bg-green-50 rounded-lg p-3 border border-green-200">
            <div className="text-xs font-medium text-green-600 mb-1">Verdict Summary</div>
            <p className="text-sm text-green-900">3/3 experts recommend accepting. Key factors: equity value, learning opportunity, career trajectory.</p>
          </div>
        </div>
      ),
    },
  ];

  useEffect(() => {
    if (!isInView) return;
    trackEvent('demo_section_viewed'); // Track when demo section comes into view

    const interval = setInterval(() => {
      setActiveStep((prev) => {
        const nextStep = (prev + 1) % steps.length;
        trackEvent('demo_step_changed', { step_number: nextStep + 1, step_title: steps[nextStep].title });
        return nextStep;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [isInView, steps.length, trackEvent, steps]);

  const handleStepClick = (index: number) => {
    setActiveStep(index);
    trackEvent('demo_step_clicked', { step_number: index + 1, step_title: steps[index].title });
  };

  return (
    <section id="demo-section" ref={ref} className="py-24 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            How it works
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Describe your dilemma → Experts weigh in → Get consensus
          </p>
        </motion.div>

        {/* Steps + Visual */}
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Steps */}
          <div className="space-y-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === activeStep;
              return (
                <motion.button
                  key={index}
                  onClick={() => handleStepClick(index)}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: isInView ? 1 : 0, x: isInView ? 0 : -20 }}
                  transition={{ delay: index * 0.1 }}
                  className={`w-full text-left p-6 rounded-2xl border-2 transition-all duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500 ${
                    isActive
                      ? 'border-indigo-500 bg-indigo-50 shadow-lg'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      isActive ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'
                    }`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-sm font-medium ${isActive ? 'text-indigo-600' : 'text-gray-400'}`}>
                          Step {index + 1}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{step.title}</h3>
                      <p className="text-gray-600">{step.description}</p>
                    </div>
                  </div>
                  {isActive && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 3 }}
                      className="h-1 bg-indigo-600 rounded-full mt-4"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Visual Preview */}
          <motion.div
            key={activeStep}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Preview</span>
              <span className="text-xs text-indigo-600 font-medium">Step {activeStep + 1} of 3</span>
            </div>
            {steps[activeStep].visual}
          </motion.div>
        </div>

        {/* Testimonial */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
          transition={{ delay: 0.4 }}
          className="mt-16 bg-white rounded-2xl p-8 shadow-lg border border-gray-100 max-w-3xl mx-auto"
        >
          <Quote className="h-8 w-8 text-indigo-200 mb-4" />
          <blockquote className="text-xl text-gray-700 mb-4">
            "I was torn between two job offers for weeks. Got verdicts from 3 career experts — they unanimously said take the startup. Six months later, my equity is worth more than my old salary."
          </blockquote>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500" />
            <div>
              <div className="font-semibold text-gray-900">Senior Engineer</div>
              <div className="text-sm text-gray-500">Career decision verdict</div>
            </div>
            <div className="ml-auto flex gap-1">
              {[1,2,3,4,5].map((i) => (
                <Star key={i} className="h-4 w-4 text-yellow-400 fill-yellow-400" />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Pricing Preview */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isInView ? 1 : 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <p className="text-gray-600">
            Simple, transparent pricing: <span className="font-semibold text-gray-900">{minPrice}–{maxPrice}</span> per verdict.{' '}
            <a href="#pricing" className="text-indigo-600 font-medium hover:underline">
              See pricing details →
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
}

// ============================================
// SECTION 3: Pricing
// ============================================
function PricingSection({ pricing, trackEvent }: { pricing: ReturnType<typeof usePricing>; trackEvent?: (eventName: string, properties?: Record<string, unknown>) => void }) {
  const router = useRouter();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  // Visual config for each tier (icons, colors)
  const tierStyles: Record<string, { icon: typeof Users; color: 'blue' | 'purple' | 'gold' }> = {
    starter: { icon: Users, color: 'blue' },
    standard: { icon: Users, color: 'purple' },
    premium: { icon: Zap, color: 'gold' },
  };

  // Only show consumer tiers on landing page
  const consumerTiers = pricing.tiers.filter(t => t.track === 'consumer');

  // Build display data from pricing config
  const consumerPaths = consumerTiers.map(tier => {
    const style = tierStyles[tier.id] || tierStyles.starter;
    const hasSynthesis = tier.includedAddons?.includes('human_synthesis');

    return {
      id: tier.id,
      name: tier.name,
      badge: tier.badge,
      price: tier.formattedPrice,
      priceDetail: 'per submission',
      icon: style.icon,
      color: style.color,
      features: tier.features,
      cta: hasSynthesis ? 'Get Full Service' : `Get ${tier.expertCount} Expert Verdicts`,
      action: () => router.push(`/submit?tier=${tier.id}`),
      highlight: tier.highlighted,
    };
  });

  const colorClasses = {
    blue: {
      bg: 'bg-gray-50 border-gray-200',
      iconBg: 'bg-indigo-100',
      iconText: 'text-indigo-600',
      check: 'text-indigo-500',
      button: 'bg-indigo-600 hover:bg-indigo-700 focus-visible:ring-indigo-500',
    },
    purple: {
      bg: 'bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200 shadow-xl',
      iconBg: 'bg-purple-100',
      iconText: 'text-purple-600',
      check: 'text-purple-500',
      button: 'bg-purple-600 hover:bg-purple-700 focus-visible:ring-purple-500',
    },
    gold: {
      bg: 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200 shadow-xl',
      iconBg: 'bg-amber-100',
      iconText: 'text-amber-600',
      check: 'text-amber-500',
      button: 'bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-500',
    },
  };

  return (
    <section ref={ref} className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Choose your verdict package
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            More experts, more perspectives. Premium includes Supreme Judge synthesis.
          </p>
        </motion.div>

        {/* Consumer Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {consumerPaths.map((path, index) => {
            const Icon = path.icon;
            const colors = colorClasses[path.color];
            return (
              <motion.div
                key={path.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
                transition={{ delay: index * 0.1 }}
                className={`relative rounded-3xl p-6 border-2 ${colors.bg}`}
              >
                {path.badge && (
                  <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-white text-xs font-bold rounded-full ${
                    path.color === 'gold' ? 'bg-amber-600' : path.color === 'purple' ? 'bg-purple-600' : 'bg-indigo-600'
                  }`}>
                    {path.badge}
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4 mt-2">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colors.iconBg}`}>
                    <Icon className={`h-6 w-6 ${colors.iconText}`} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{path.name}</h3>
                </div>

                <div className="mb-4">
                  <span className="text-4xl font-black text-gray-900">{path.price}</span>
                  <span className="text-gray-500 text-sm ml-2">{path.priceDetail}</span>
                </div>

                <ul className="space-y-3 mb-6">
                  {path.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle className={`h-4 w-4 mt-0.5 flex-shrink-0 ${colors.check}`} />
                      <span className="text-gray-700 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={path.action}
                  className={`w-full py-3 min-h-[48px] rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 active:scale-[0.98] text-white ${colors.button}`}
                >
                  {path.cta}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </div>


        {/* Guarantee */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isInView ? 1 : 0 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center"
        >
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-green-50 border border-green-200 rounded-full">
            <Shield className="h-5 w-5 text-green-600" />
            <span className="text-green-800 font-medium">
              Expert verdicts delivered within 24 hours or full refund
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ============================================
// SECTION: Vision (for investors reading the page)
// ============================================
function VisionSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="py-20 bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
          className="text-center"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
            Building the infrastructure for expert-informed decisions
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Today, we serve individuals navigating career moves, relationship crossroads, and financial inflection points.
            Our thesis is bigger: structured, conflict-free expert perspective should be available at every level of decision-making.
          </p>
          <p className="text-gray-500 mb-8">
            We're starting where trust is built — one verdict at a time.
          </p>

          {/* Decision spectrum */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-sm">
            <div className="grid md:grid-cols-3 gap-6 text-left">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm font-semibold text-gray-900">Personal Decisions</span>
                </div>
                <p className="text-sm text-gray-600">Relationships, life choices, personal finance</p>
                <p className="text-xs text-green-600 font-medium">Available now</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-sm font-semibold text-gray-900">Professional Decisions</span>
                </div>
                <p className="text-sm text-gray-600">Career pivots, business strategy, growth</p>
                <p className="text-xs text-blue-600 font-medium">Available now</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                  <span className="text-sm font-semibold text-gray-900">Institutional Decisions</span>
                </div>
                <p className="text-sm text-gray-600">Board-level, M&A, investment committees</p>
                <p className="text-xs text-gray-500">Tenured professors, former C-suite, senior partners</p>
                <p className="text-xs text-amber-600 font-medium">On our roadmap</p>
              </div>
            </div>
          </div>

          {/* Contact for institutional */}
          <p className="mt-8 text-sm text-gray-500">
            Building something that requires institutional-grade expert verdicts?{' '}
            <a
              href="mailto:hello@askverdict.com?subject=Institutional%20Inquiry"
              className="text-indigo-600 font-medium hover:underline"
            >
              Let's talk
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
}

// ============================================
// SECTION 4: Final CTA
// ============================================
function FinalCTASection({ pricing, trackEvent }: { pricing: ReturnType<typeof usePricing>; trackEvent?: (eventName: string, properties?: Record<string, unknown>) => void }) {
  const router = useRouter();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="py-24 bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-purple-400/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Make decisions with confidence.
          </h2>
          <p className="text-xl text-indigo-100 mb-10 max-w-2xl mx-auto">
            Stop second-guessing. Get expert verdicts from verified professionals
            who've been where you are.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <button
              onClick={() => router.push('/submit')}
              className="group px-8 py-5 min-h-[60px] bg-white text-indigo-600 text-lg font-bold rounded-2xl shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-600 active:scale-[0.98]"
            >
              Get Expert Verdicts
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-indigo-100">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              <span>Verdicts in &lt;24 hours</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              <span>100% anonymous</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              <span>Verified experts</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default StreamlinedLanding;

