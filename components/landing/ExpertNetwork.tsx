'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  DollarSign,
  Lightbulb,
  Briefcase,
  Heart,
  Camera,
  Shirt,
  CheckCircle,
  Linkedin,
  Shield
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ExpertCategory {
  id: string;
  icon: typeof DollarSign;
  emoji: string;
  title: string;
  credentialTypes: string[];
  color: string;
  bgColor: string;
  borderColor: string;
}

// Expert categories with honest credential types for consumer tier
const EXPERT_CATEGORIES: ExpertCategory[] = [
  {
    id: 'finance',
    icon: DollarSign,
    emoji: '💰',
    title: 'Finance & Money',
    credentialTypes: ['Licensed CFPs', 'Financial Advisors', 'CPAs', 'Real Estate Professionals'],
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200'
  },
  {
    id: 'business',
    icon: Lightbulb,
    emoji: '💡',
    title: 'Business & Startup',
    credentialTypes: ['Startup Operators', 'Business Advisors', 'Product Managers', 'Growth Specialists'],
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200'
  },
  {
    id: 'career',
    icon: Briefcase,
    emoji: '💼',
    title: 'Career & Leadership',
    credentialTypes: ['Career Coaches', 'Executive Recruiters', 'HR Leaders', 'Leadership Trainers'],
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200'
  },
  {
    id: 'relationship',
    icon: Heart,
    emoji: '💕',
    title: 'Relationships',
    credentialTypes: ['Licensed Therapists', 'Relationship Coaches', 'Family Counselors'],
    color: 'text-pink-600',
    bgColor: 'bg-pink-50',
    borderColor: 'border-pink-200'
  },
  {
    id: 'life',
    icon: Camera,
    emoji: '🎯',
    title: 'Life Decisions',
    credentialTypes: ['Life Coaches', 'Transition Specialists', 'Decision Coaches'],
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200'
  },
  {
    id: 'image',
    icon: Shirt,
    emoji: '📸',
    title: 'Image & Presence',
    credentialTypes: ['Personal Stylists', 'Brand Consultants', 'Image Coaches', 'Visual Strategists'],
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200'
  }
];

interface ExpertNetworkProps {
  className?: string;
}

export function ExpertNetwork({ className }: ExpertNetworkProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className={cn("py-16", className)}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          Our Expert Network
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Verified professionals across every high-stakes domain
        </p>
      </motion.div>

      {/* Verification badges */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 10 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap justify-center gap-4 mb-10"
      >
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full">
          <Linkedin className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-medium text-blue-700">LinkedIn Verified</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-full">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <span className="text-sm font-medium text-green-700">Credentials Checked</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-purple-50 border border-purple-200 rounded-full">
          <Shield className="w-4 h-4 text-purple-600" />
          <span className="text-sm font-medium text-purple-700">Background Verified</span>
        </div>
      </motion.div>

      {/* Expert categories grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {EXPERT_CATEGORIES.map((category, index) => {
          const Icon = category.icon;
          return (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
              transition={{ delay: 0.2 + index * 0.05 }}
              className={cn(
                "rounded-xl p-6 border-2 transition-all hover:shadow-lg",
                category.bgColor,
                category.borderColor
              )}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                  <Icon className={cn("w-5 h-5", category.color)} />
                </div>
                <h3 className="text-lg font-bold text-gray-900">{category.title}</h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {category.credentialTypes.map((credential, i) => (
                  <span
                    key={i}
                    className="text-xs bg-white/80 px-3 py-1.5 rounded-full text-gray-700 border border-white"
                  >
                    {credential}
                  </span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom note */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: isInView ? 1 : 0 }}
        transition={{ delay: 0.5 }}
        className="text-center text-sm text-gray-500 mt-8"
      >
        Experts are matched to your specific situation. You'll see their full profiles after submitting.
      </motion.p>
    </section>
  );
}

export default ExpertNetwork;
