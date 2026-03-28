'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Heart,
  Briefcase,
  Shirt,
  Mail,
  Camera,
  Lightbulb,
  ArrowRight,
  CheckCircle,
  DollarSign
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface UseCase {
  id: string;
  icon: typeof Heart;
  emoji: string;
  title: string;
  subtitle: string;
  description: string;
  examples: string[];
  color: string;
  bgColor: string;
  borderColor: string;
}

const USE_CASES: UseCase[] = [
  // Ordered by stakes: highest first
  {
    id: 'finance',
    icon: DollarSign,
    emoji: '💰',
    title: 'Finance & Money',
    subtitle: 'Protect your wealth',
    description: 'Expert perspectives on major financial decisions before you commit',
    examples: [
      'Should I buy or rent this home?',
      'Is this investment worth the risk?',
      'How do I negotiate this deal?'
    ],
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200'
  },
  {
    id: 'business',
    icon: Lightbulb,
    emoji: '💡',
    title: 'Business & Startup',
    subtitle: 'De-risk big bets',
    description: 'Validate ideas, evaluate partnerships, and get strategic advice from experienced founders and executives',
    examples: [
      'Should I quit my job to start this?',
      'Is this co-founder the right fit?',
      'Does this pricing strategy make sense?'
    ],
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200'
  },
  {
    id: 'career',
    icon: Briefcase,
    emoji: '💼',
    title: 'Career Decisions',
    subtitle: 'Navigate pivotal moments',
    description: 'Get expert perspectives on job offers, promotions, salary negotiations, and career pivots',
    examples: [
      'Should I take this startup offer?',
      'Is this promotion worth the tradeoffs?',
      'How do I negotiate equity?'
    ],
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200'
  },
  {
    id: 'relationship',
    icon: Heart,
    emoji: '💕',
    title: 'Relationship Decisions',
    subtitle: 'Clarity on what matters',
    description: 'Expert perspective on relationship crossroads, communication challenges, and life partnerships',
    examples: [
      'Should we move in together?',
      'How do I approach this conversation?',
      'Is this relationship worth fighting for?'
    ],
    color: 'text-pink-600',
    bgColor: 'bg-pink-50',
    borderColor: 'border-pink-200'
  },
  {
    id: 'life',
    icon: Camera,
    emoji: '🎯',
    title: 'Life Decisions',
    subtitle: 'Big choices, expert input',
    description: 'Major life decisions deserve multiple expert perspectives before you commit',
    examples: [
      'Should I relocate for this opportunity?',
      'Is grad school worth it at my stage?',
      'How do I balance these priorities?'
    ],
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200'
  },
  {
    id: 'image',
    icon: Shirt,
    emoji: '📸',
    title: 'Image Consultation',
    subtitle: 'First impressions matter',
    description: 'Expert feedback on how you present yourself — professionally and personally',
    examples: [
      'Is this outfit right for my interview?',
      'Which dating profile photo works best?',
      'Does my headshot convey confidence?'
    ],
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200'
  },
];

interface UseCasesProps {
  variant?: 'grid' | 'tabs' | 'minimal';
  showCTA?: boolean;
  onCTAClick?: () => void;
  className?: string;
}

export function UseCases({
  variant = 'grid',
  showCTA = true,
  onCTAClick,
  className
}: UseCasesProps) {
  const [activeTab, setActiveTab] = useState(USE_CASES[0].id);

  if (variant === 'minimal') {
    return (
      <div className={cn("flex flex-wrap justify-center gap-3", className)}>
        {USE_CASES.map((useCase) => (
          <div
            key={useCase.id}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full border",
              useCase.bgColor,
              useCase.borderColor
            )}
          >
            <span className="text-lg">{useCase.emoji}</span>
            <span className={cn("text-sm font-medium", useCase.color)}>
              {useCase.title}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'tabs') {
    const activeUseCase = USE_CASES.find(uc => uc.id === activeTab) || USE_CASES[0];

    return (
      <section className={cn("py-16", className)}>
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            When the decision matters
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Expert verdicts for life's high-stakes moments
          </p>
        </div>

        {/* Tab buttons */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {USE_CASES.map((useCase) => (
            <button
              key={useCase.id}
              onClick={() => setActiveTab(useCase.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all",
                activeTab === useCase.id
                  ? cn(useCase.bgColor, useCase.color, "shadow-md")
                  : "text-gray-600 hover:bg-gray-100"
              )}
            >
              <span className="text-lg">{useCase.emoji}</span>
              <span className="hidden sm:inline">{useCase.title}</span>
            </button>
          ))}
        </div>

        {/* Active tab content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={cn(
            "max-w-3xl mx-auto rounded-2xl p-8 border-2",
            activeUseCase.bgColor,
            activeUseCase.borderColor
          )}
        >
          <div className="flex items-start gap-4 mb-6">
            <div className={cn(
              "w-14 h-14 rounded-xl flex items-center justify-center",
              "bg-white shadow-md"
            )}>
              <activeUseCase.icon className={cn("w-7 h-7", activeUseCase.color)} />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                {activeUseCase.title}
              </h3>
              <p className="text-gray-600">{activeUseCase.description}</p>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <p className="text-sm font-medium text-gray-700">Common questions:</p>
            {activeUseCase.examples.map((example, index) => (
              <div key={index} className="flex items-center gap-3 bg-white/80 rounded-lg p-3">
                <CheckCircle className={cn("w-5 h-5", activeUseCase.color)} />
                <span className="text-gray-700">{example}</span>
              </div>
            ))}
          </div>

          {showCTA && (
            <button
              onClick={onCTAClick}
              className={cn(
                "w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all hover:shadow-lg",
                "bg-gradient-to-r",
                activeUseCase.id === 'career' && "from-blue-500 to-indigo-500",
                activeUseCase.id === 'relationship' && "from-pink-500 to-rose-500",
                activeUseCase.id === 'business' && "from-purple-500 to-violet-500",
                activeUseCase.id === 'life' && "from-emerald-500 to-teal-500",
                activeUseCase.id === 'image' && "from-amber-500 to-orange-500",
                activeUseCase.id === 'finance' && "from-green-500 to-emerald-500"
              )}
            >
              Get {activeUseCase.title} Feedback
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </motion.div>
      </section>
    );
  }

  // Grid variant (default)
  return (
    <section className={cn("py-16", className)}>
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          When the decision matters
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Expert verdicts for life's high-stakes moments
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {USE_CASES.map((useCase, index) => (
          <motion.div
            key={useCase.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
              "rounded-2xl p-6 border-2 transition-all hover:shadow-lg cursor-pointer group",
              useCase.bgColor,
              useCase.borderColor
            )}
            onClick={onCTAClick}
          >
            <div className="flex items-start gap-4 mb-4">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center bg-white shadow-sm",
                "group-hover:scale-110 transition-transform"
              )}>
                <useCase.icon className={cn("w-6 h-6", useCase.color)} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-1">
                  {useCase.title}
                </h3>
                <p className="text-sm text-gray-600">{useCase.subtitle}</p>
              </div>
            </div>

            <p className="text-gray-700 mb-4">{useCase.description}</p>

            <div className="flex flex-wrap gap-2">
              {useCase.examples.slice(0, 2).map((example, idx) => (
                <span
                  key={idx}
                  className="text-xs bg-white/80 px-3 py-1 rounded-full text-gray-600"
                >
                  {example}
                </span>
              ))}
            </div>

            <div className={cn(
              "mt-4 flex items-center gap-1 text-sm font-medium",
              useCase.color,
              "group-hover:gap-2 transition-all"
            )}>
              Get expert verdict
              <ArrowRight className="w-4 h-4" />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export default UseCases;
