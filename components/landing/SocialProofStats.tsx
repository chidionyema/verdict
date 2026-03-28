'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  Users,
  Star,
  Clock,
  Zap,
  CheckCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface TrustItem {
  id: string;
  icon: typeof CheckCircle;
  title: string;
  description: string;
  color: string;
  bgColor: string;
}

// Process-focused trust signals (no fake numbers)
const TRUST_SIGNALS: TrustItem[] = [
  {
    id: 'verified',
    icon: CheckCircle,
    title: 'LinkedIn Verified',
    description: 'Every expert credential-checked',
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50'
  },
  {
    id: 'diverse',
    icon: Users,
    title: 'Diverse Perspectives',
    description: '3-5 experts per verdict',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50'
  },
  {
    id: 'quality',
    icon: Star,
    title: 'Quality Guaranteed',
    description: 'Detailed reasoning required',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50'
  },
  {
    id: 'fast',
    icon: Clock,
    title: '24hr Delivery',
    description: 'Or your money back',
    color: 'text-green-600',
    bgColor: 'bg-green-50'
  }
];

// Expert domains (ordered by stakes)
const EXPERT_DOMAINS = [
  { domain: 'Finance & Money', icon: '💰' },
  { domain: 'Business & Strategy', icon: '💡' },
  { domain: 'Career & Leadership', icon: '💼' },
  { domain: 'Relationships & Life', icon: '💕' },
  { domain: 'Image & Presence', icon: '📸' }
];

interface SocialProofStatsProps {
  variant?: 'full' | 'compact' | 'minimal';
  showCategories?: boolean;
  className?: string;
}

export function SocialProofStats({
  variant = 'full',
  showCategories = true,
  className
}: SocialProofStatsProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  if (variant === 'minimal') {
    return (
      <div className={cn("flex flex-wrap items-center justify-center gap-6 text-sm", className)}>
        <div className="flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-indigo-500" />
          <span className="text-gray-600">Verified experts</span>
        </div>
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          <span className="text-gray-600">Quality guaranteed</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-500" />
          <span className="text-gray-600">24hr delivery</span>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div ref={ref} className={cn("py-8", className)}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {TRUST_SIGNALS.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
              transition={{ delay: index * 0.1 }}
              className="text-center p-4 bg-white rounded-xl shadow-sm border border-gray-100"
            >
              <item.icon className={cn("w-6 h-6 mx-auto mb-2", item.color)} />
              <div className="text-sm font-bold text-gray-900">{item.title}</div>
              <div className="text-xs text-gray-500 mt-1">{item.description}</div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Full variant
  return (
    <section ref={ref} className={cn("py-16", className)}>
      <div className="text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-200 rounded-full mb-6">
            <Zap className="w-4 h-4 text-indigo-600" />
            <span className="text-sm font-medium text-indigo-700">Join our growing expert network</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Built on trust and verification
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Every expert is credential-checked. Every verdict is quality-assured.
          </p>
        </motion.div>
      </div>

      {/* Trust signals grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {TRUST_SIGNALS.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
            transition={{ delay: index * 0.1 }}
            className="relative bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-shadow"
          >
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center mb-4",
              item.bgColor
            )}>
              <item.icon className={cn("w-6 h-6", item.color)} />
            </div>

            <div className="text-xl font-bold text-gray-900 mb-1">{item.title}</div>
            <div className="text-sm text-gray-500">{item.description}</div>
          </motion.div>
        ))}
      </div>

      {/* Expert domains */}
      {showCategories && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-8 border border-indigo-100"
        >
          <h3 className="text-xl font-semibold text-gray-900 mb-6 text-center">
            Experts across high-stakes domains
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {EXPERT_DOMAINS.map((item, index) => (
              <motion.div
                key={item.domain}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: isInView ? 1 : 0, scale: isInView ? 1 : 0.9 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl mb-2">{item.icon}</div>
                <div className="text-sm font-medium text-gray-700">{item.domain}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </section>
  );
}

export default SocialProofStats;
