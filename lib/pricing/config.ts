/**
 * Pricing Configuration System
 *
 * All prices are in cents to avoid floating point issues.
 * Regional pricing supports purchasing power parity (PPP).
 *
 * To update prices: modify this config file, no code changes needed.
 */

// Supported currencies
export type CurrencyCode = 'USD' | 'GBP' | 'EUR' | 'CAD' | 'AUD' | 'INR' | 'BRL' | 'MXN';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  position: 'before' | 'after';
  decimalPlaces: number;
  name: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', position: 'before', decimalPlaces: 2, name: 'US Dollar' },
  GBP: { code: 'GBP', symbol: '£', position: 'before', decimalPlaces: 2, name: 'British Pound' },
  EUR: { code: 'EUR', symbol: '€', position: 'after', decimalPlaces: 2, name: 'Euro' },
  CAD: { code: 'CAD', symbol: 'C$', position: 'before', decimalPlaces: 2, name: 'Canadian Dollar' },
  AUD: { code: 'AUD', symbol: 'A$', position: 'before', decimalPlaces: 2, name: 'Australian Dollar' },
  INR: { code: 'INR', symbol: '₹', position: 'before', decimalPlaces: 0, name: 'Indian Rupee' },
  BRL: { code: 'BRL', symbol: 'R$', position: 'before', decimalPlaces: 2, name: 'Brazilian Real' },
  MXN: { code: 'MXN', symbol: 'MX$', position: 'before', decimalPlaces: 2, name: 'Mexican Peso' },
};

// Region to currency mapping
export const REGION_CURRENCY: Record<string, CurrencyCode> = {
  // North America
  US: 'USD',
  CA: 'CAD',
  MX: 'MXN',
  // Europe
  GB: 'GBP',
  DE: 'EUR',
  FR: 'EUR',
  ES: 'EUR',
  IT: 'EUR',
  NL: 'EUR',
  BE: 'EUR',
  AT: 'EUR',
  IE: 'EUR',
  PT: 'EUR',
  // Asia Pacific
  AU: 'AUD',
  IN: 'INR',
  // South America
  BR: 'BRL',
};

// Pricing tiers for expert verdicts
export interface PricingTier {
  id: string;
  name: string;
  expertCount: number;
  description: string;
  features: string[];
  highlighted?: boolean;
  badge?: string;
  /** Add-on IDs that are included in this tier at no extra cost */
  includedAddons?: string[];
  /** Which expert quality tier handles these requests */
  expertTier: ExpertTierLevel;
  /** Visual grouping for UI (consumer vs executive) */
  track: 'consumer' | 'executive';
}

export const PRICING_TIERS: PricingTier[] = [
  // === CONSUMER TRACK ===
  {
    id: 'starter',
    name: 'Starter',
    expertCount: 3,
    description: 'Get perspectives from 3 verified experts',
    features: [
      '3 verified expert verdicts',
      'Detailed reasoning from each',
      'See where experts agree',
      'Private by default',
    ],
    badge: '3 Experts',
    includedAddons: [],
    expertTier: 'community',
    track: 'consumer',
  },
  {
    id: 'standard',
    name: 'Standard',
    expertCount: 5,
    description: 'More perspectives for important decisions',
    features: [
      '5 verified expert verdicts',
      'Detailed reasoning from each',
      'Choose expert categories',
      'Priority matching',
    ],
    highlighted: true,
    badge: 'Most Popular',
    includedAddons: [],
    expertTier: 'community',
    track: 'consumer',
  },
  {
    id: 'premium',
    name: 'Premium',
    expertCount: 5,
    description: 'Full service with Supreme Judge synthesis',
    features: [
      '5 verified expert verdicts',
      'Supreme Judge synthesis included',
      'Choose expert categories',
      'Priority matching',
    ],
    badge: 'Best Value',
    includedAddons: ['human_synthesis'],
    expertTier: 'community',
    track: 'consumer',
  },
  // === EXECUTIVE TRACK ===
  {
    id: 'executive',
    name: 'Executive',
    expertCount: 5,
    description: 'Distinguished authorities for high-stakes decisions',
    features: [
      '5 executive-tier experts',
      'Professors, Former C-suite, Senior Partners',
      'All experts under NDA',
      'Conflict of interest screening',
      'End-to-end encryption',
      'Supreme Judge synthesis included',
      'Video verdicts included',
      '12-hour priority delivery',
    ],
    badge: 'White Glove',
    includedAddons: ['human_synthesis', 'video_verdicts', 'expedite_24h'],
    expertTier: 'executive',
    track: 'executive',
  },
];

// Add-ons that can be purchased separately
export interface PricingAddon {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  type: 'synthesis' | 'video' | 'expedite' | 'followup';
}

export const PRICING_ADDONS: PricingAddon[] = [
  {
    id: 'human_synthesis',
    name: 'Supreme Judge Synthesis',
    description: 'A senior expert reviews all verdicts and provides a final synthesis with actionable recommendations',
    shortDescription: 'Senior expert synthesizes all verdicts',
    type: 'synthesis',
  },
  {
    id: 'video_verdicts',
    name: 'Video Verdicts',
    description: 'Experts record video responses with deeper insights and personal advice',
    shortDescription: 'Get video responses from experts',
    type: 'video',
  },
  {
    id: 'expedite_24h',
    name: 'Expedited Delivery',
    description: 'Get all verdicts within 24 hours guaranteed',
    shortDescription: 'Verdicts in 24 hours',
    type: 'expedite',
  },
  {
    id: 'followup_questions',
    name: 'Follow-up Questions',
    description: 'Ask up to 3 follow-up questions to your expert panel',
    shortDescription: 'Ask follow-up questions',
    type: 'followup',
  },
];

/**
 * Regional pricing in cents
 *
 * Prices are adjusted for purchasing power parity (PPP).
 * Lower-income regions get lower prices to maximize accessibility.
 *
 * Base rate: USD prices
 * PPP adjustments:
 * - GBP: ~0.85x USD (higher purchasing power)
 * - EUR: ~0.95x USD
 * - CAD: ~1.1x USD (lower purchasing power)
 * - AUD: ~1.15x USD
 * - INR: ~0.25x USD (significant PPP adjustment)
 * - BRL: ~0.4x USD
 * - MXN: ~0.5x USD
 */

export interface RegionalPrices {
  USD: number;
  GBP: number;
  EUR: number;
  CAD: number;
  AUD: number;
  INR: number;
  BRL: number;
  MXN: number;
}

// Tier prices in cents
export const TIER_PRICES: Record<string, RegionalPrices> = {
  // === CONSUMER TRACK ===
  starter: {
    USD: 5900,   // $59
    GBP: 4900,   // £49
    EUR: 5500,   // €55
    CAD: 7900,   // C$79
    AUD: 8900,   // A$89
    INR: 149900, // ₹1,499
    BRL: 14900,  // R$149
    MXN: 99900,  // MX$999
  },
  standard: {
    USD: 9900,   // $99
    GBP: 7900,   // £79
    EUR: 8900,   // €89
    CAD: 12900,  // C$129
    AUD: 14900,  // A$149
    INR: 249900, // ₹2,499
    BRL: 24900,  // R$249
    MXN: 169900, // MX$1,699
  },
  premium: {
    USD: 15900,  // $159
    GBP: 12900,  // £129
    EUR: 14900,  // €149
    CAD: 19900,  // C$199
    AUD: 23900,  // A$239
    INR: 399900, // ₹3,999
    BRL: 39900,  // R$399
    MXN: 269900, // MX$2,699
  },
  // === EXECUTIVE TRACK ===
  executive: {
    USD: 99900,    // $999
    GBP: 84900,    // £849
    EUR: 94900,    // €949
    CAD: 129900,   // C$1,299
    AUD: 149900,   // A$1,499
    INR: 2499900,  // ₹24,999
    BRL: 249900,   // R$2,499
    MXN: 1699900,  // MX$16,999
  },
};

// Add-on prices in cents
export const ADDON_PRICES: Record<string, RegionalPrices> = {
  human_synthesis: {
    USD: 4900,   // $49
    GBP: 3900,   // £39
    EUR: 4500,   // €45
    CAD: 6500,   // C$65
    AUD: 7500,   // A$75
    INR: 124900, // ₹1,249
    BRL: 12500,  // R$125
    MXN: 84900,  // MX$849
  },
  video_verdicts: {
    USD: 2900,   // $29
    GBP: 2400,   // £24
    EUR: 2700,   // €27
    CAD: 3900,   // C$39
    AUD: 4500,   // A$45
    INR: 74900,  // ₹749
    BRL: 7500,   // R$75
    MXN: 49900,  // MX$499
  },
  expedite_24h: {
    USD: 1900,   // $19
    GBP: 1500,   // £15
    EUR: 1800,   // €18
    CAD: 2500,   // C$25
    AUD: 2900,   // A$29
    INR: 49900,  // ₹499
    BRL: 4900,   // R$49
    MXN: 32900,  // MX$329
  },
  followup_questions: {
    USD: 1900,   // $19
    GBP: 1500,   // £15
    EUR: 1800,   // €18
    CAD: 2500,   // C$25
    AUD: 2900,   // A$29
    INR: 49900,  // ₹499
    BRL: 4900,   // R$49
    MXN: 32900,  // MX$329
  },
};

/**
 * @deprecated Use EXPERT_TIER_PAYOUTS[tierLevel] instead
 * Legacy flat payout configuration - defaults to community tier rates
 */
export const EXPERT_PAYOUTS: Record<CurrencyCode, { perVerdict: number; videoBonus: number }> = {
  USD: { perVerdict: 1500, videoBonus: 1000 },
  GBP: { perVerdict: 1200, videoBonus: 800 },
  EUR: { perVerdict: 1400, videoBonus: 900 },
  CAD: { perVerdict: 1800, videoBonus: 1200 },
  AUD: { perVerdict: 2000, videoBonus: 1400 },
  INR: { perVerdict: 40000, videoBonus: 25000 },
  BRL: { perVerdict: 4000, videoBonus: 2500 },
  MXN: { perVerdict: 25000, videoBonus: 15000 },
};

/**
 * Expert Tiers - Career ladder for experts
 *
 * Experts start at Community and can be promoted based on:
 * - Rating threshold (e.g., 4.8+ stars)
 * - Volume threshold (e.g., 50+ verdicts)
 * - Credential verification level
 * - Platform tenure
 * - Invitation (for Executive)
 */
export type ExpertTierLevel = 'community' | 'senior' | 'executive';

export interface ExpertTier {
  id: ExpertTierLevel;
  name: string;
  description: string;
  requirements: string[];
  badgeColor: string;
}

export const EXPERT_TIERS: ExpertTier[] = [
  {
    id: 'community',
    name: 'Verified Expert',
    description: 'Verified professionals providing quality verdicts on consumer track requests',
    requirements: [
      'LinkedIn verification',
      'Background check passed',
      'Credential verification',
    ],
    badgeColor: 'blue',
  },
  {
    id: 'senior',
    name: 'Senior Expert',
    description: 'Top-rated verified experts with proven track record',
    requirements: [
      '50+ verdicts completed',
      '4.8+ average rating',
      '6+ months on platform',
      'Specialist credentials verified',
    ],
    badgeColor: 'indigo',
  },
  {
    id: 'executive',
    name: 'Executive Expert',
    description: 'Distinguished authorities handling executive track requests',
    requirements: [
      'Invitation & vetting only',
      'Tenured professors, Former C-suite, Senior Partners',
      'Institution email verified (.edu, corporate domain)',
      'Public profile cross-referenced',
      'Signed platform NDA',
      'Conflict of interest screening per request',
    ],
    badgeColor: 'purple',
  },
];

/**
 * Security & Compliance features by tier track
 * Executive track requires significantly higher security guarantees
 */
export interface SecurityFeatures {
  encryption: 'standard' | 'end-to-end';
  expertNDA: boolean;
  conflictScreening: boolean;
  auditLog: boolean;
  dataRetentionControl: boolean;
  autoDeleteOption: boolean;
  complianceLevel: 'basic' | 'enterprise';
}

export const TRACK_SECURITY: Record<'consumer' | 'executive', SecurityFeatures> = {
  consumer: {
    encryption: 'standard',
    expertNDA: false,
    conflictScreening: false,
    auditLog: false,
    dataRetentionControl: false,
    autoDeleteOption: false,
    complianceLevel: 'basic',
  },
  executive: {
    encryption: 'end-to-end',
    expertNDA: true,
    conflictScreening: true,
    auditLog: true,
    dataRetentionControl: true,
    autoDeleteOption: true,
    complianceLevel: 'enterprise',
  },
};

/**
 * Expert credential categories for Executive tier
 * These are the types of experts we recruit for high-stakes decisions
 */
export const EXECUTIVE_EXPERT_CATEGORIES = [
  {
    id: 'academia',
    title: 'Academic Authorities',
    examples: ['Tenured Professors', 'Department Heads', 'Published Researchers'],
    verificationMethod: 'Institution email (.edu) + public faculty page',
  },
  {
    id: 'corporate',
    title: 'Corporate Leadership',
    examples: ['Former CEOs', 'CFOs', 'Board Members'],
    verificationMethod: 'LinkedIn + SEC filings / press verification',
  },
  {
    id: 'professional_services',
    title: 'Senior Professional Services',
    examples: ['Big 4 Partners', 'Law Firm Partners', 'Investment Bank MDs'],
    verificationMethod: 'Firm email + bar/CPA verification',
  },
  {
    id: 'investment',
    title: 'Investment Professionals',
    examples: ['VC Partners', 'PE Principals', 'Family Office CIOs'],
    verificationMethod: 'Fund verification + accredited investor status',
  },
  {
    id: 'domain_experts',
    title: 'Domain Authorities',
    examples: ['Medical Chiefs', 'Former Regulators', 'Technical Fellows'],
    verificationMethod: 'License verification + institutional affiliation',
  },
];

/**
 * Expert payouts by REQUEST TIER (in cents)
 *
 * This is the PRIMARY payout config - experts earn based on which
 * request tier they're fulfilling, not their career level.
 *
 * Starter/Standard: £10 per verdict
 * Premium: £12 per verdict (higher quality expectations)
 */
export type RequestTierId = 'starter' | 'standard' | 'premium' | 'executive';

export const REQUEST_TIER_PAYOUTS: Record<RequestTierId, Record<CurrencyCode, { perVerdict: number; videoBonus: number }>> = {
  starter: {
    USD: { perVerdict: 1200, videoBonus: 800 },    // $12 per verdict
    GBP: { perVerdict: 1000, videoBonus: 600 },    // £10 per verdict
    EUR: { perVerdict: 1100, videoBonus: 700 },    // €11 per verdict
    CAD: { perVerdict: 1500, videoBonus: 1000 },   // C$15 per verdict
    AUD: { perVerdict: 1700, videoBonus: 1100 },   // A$17 per verdict
    INR: { perVerdict: 30000, videoBonus: 20000 }, // ₹300 per verdict
    BRL: { perVerdict: 3000, videoBonus: 2000 },   // R$30 per verdict
    MXN: { perVerdict: 20000, videoBonus: 12000 }, // MX$200 per verdict
  },
  standard: {
    USD: { perVerdict: 1200, videoBonus: 800 },    // $12 per verdict
    GBP: { perVerdict: 1000, videoBonus: 600 },    // £10 per verdict
    EUR: { perVerdict: 1100, videoBonus: 700 },    // €11 per verdict
    CAD: { perVerdict: 1500, videoBonus: 1000 },   // C$15 per verdict
    AUD: { perVerdict: 1700, videoBonus: 1100 },   // A$17 per verdict
    INR: { perVerdict: 30000, videoBonus: 20000 }, // ₹300 per verdict
    BRL: { perVerdict: 3000, videoBonus: 2000 },   // R$30 per verdict
    MXN: { perVerdict: 20000, videoBonus: 12000 }, // MX$200 per verdict
  },
  premium: {
    USD: { perVerdict: 1500, videoBonus: 1000 },   // $15 per verdict
    GBP: { perVerdict: 1200, videoBonus: 800 },    // £12 per verdict
    EUR: { perVerdict: 1400, videoBonus: 900 },    // €14 per verdict
    CAD: { perVerdict: 1800, videoBonus: 1200 },   // C$18 per verdict
    AUD: { perVerdict: 2100, videoBonus: 1400 },   // A$21 per verdict
    INR: { perVerdict: 40000, videoBonus: 25000 }, // ₹400 per verdict
    BRL: { perVerdict: 4000, videoBonus: 2500 },   // R$40 per verdict
    MXN: { perVerdict: 25000, videoBonus: 15000 }, // MX$250 per verdict
  },
  executive: {
    USD: { perVerdict: 15000, videoBonus: 5000 },  // $150 per verdict (future)
    GBP: { perVerdict: 12000, videoBonus: 4000 },  // £120 per verdict
    EUR: { perVerdict: 14000, videoBonus: 4500 },  // €140 per verdict
    CAD: { perVerdict: 19000, videoBonus: 6000 },  // C$190 per verdict
    AUD: { perVerdict: 22000, videoBonus: 7000 },  // A$220 per verdict
    INR: { perVerdict: 400000, videoBonus: 125000 }, // ₹4,000 per verdict
    BRL: { perVerdict: 40000, videoBonus: 12500 }, // R$400 per verdict
    MXN: { perVerdict: 250000, videoBonus: 80000 }, // MX$2,500 per verdict
  },
};

/**
 * @deprecated Use REQUEST_TIER_PAYOUTS instead
 * Expert payouts by career tier level (legacy)
 */
export const EXPERT_TIER_PAYOUTS: Record<ExpertTierLevel, Record<CurrencyCode, { perVerdict: number; videoBonus: number }>> = {
  community: {
    USD: { perVerdict: 1200, videoBonus: 800 },    // $12 per verdict (base rate)
    GBP: { perVerdict: 1000, videoBonus: 600 },    // £10 per verdict
    EUR: { perVerdict: 1100, videoBonus: 700 },
    CAD: { perVerdict: 1500, videoBonus: 1000 },
    AUD: { perVerdict: 1700, videoBonus: 1100 },
    INR: { perVerdict: 30000, videoBonus: 20000 },
    BRL: { perVerdict: 3000, videoBonus: 2000 },
    MXN: { perVerdict: 20000, videoBonus: 12000 },
  },
  senior: {
    USD: { perVerdict: 1500, videoBonus: 1000 },   // $15 per verdict (future tier)
    GBP: { perVerdict: 1200, videoBonus: 800 },
    EUR: { perVerdict: 1400, videoBonus: 900 },
    CAD: { perVerdict: 1800, videoBonus: 1200 },
    AUD: { perVerdict: 2100, videoBonus: 1400 },
    INR: { perVerdict: 40000, videoBonus: 25000 },
    BRL: { perVerdict: 4000, videoBonus: 2500 },
    MXN: { perVerdict: 25000, videoBonus: 15000 },
  },
  executive: {
    USD: { perVerdict: 15000, videoBonus: 5000 },  // $150 per verdict (future tier)
    GBP: { perVerdict: 12000, videoBonus: 4000 },
    EUR: { perVerdict: 14000, videoBonus: 4500 },
    CAD: { perVerdict: 19000, videoBonus: 6000 },
    AUD: { perVerdict: 22000, videoBonus: 7000 },
    INR: { perVerdict: 400000, videoBonus: 125000 },
    BRL: { perVerdict: 40000, videoBonus: 12500 },
    MXN: { perVerdict: 250000, videoBonus: 80000 },
  },
};

/**
 * Payout for Supreme Judge synthesis (senior expert review)
 * This is separate from per-verdict payouts as it's a different role
 */
export const SYNTHESIS_PAYOUTS: Record<CurrencyCode, number> = {
  USD: 2500,   // $25 for synthesis
  GBP: 2000,   // £20
  EUR: 2300,   // €23
  CAD: 3200,   // C$32
  AUD: 3800,   // A$38
  INR: 60000,  // ₹600
  BRL: 6000,   // R$60
  MXN: 40000,  // MX$400
};

/**
 * Calculate margin for a tier
 * Uses REQUEST_TIER_PAYOUTS - experts are paid based on the request tier, not career tier
 */
export function calculateMargin(
  tierId: string,
  currency: CurrencyCode,
  options: { includeVideo?: boolean } = {}
): { revenue: number; cost: number; margin: number; marginPercent: number; breakdown: Record<string, number> } {
  const tier = PRICING_TIERS.find(t => t.id === tierId);
  if (!tier) throw new Error(`Unknown tier: ${tierId}`);

  const revenue = TIER_PRICES[tierId][currency];
  const breakdown: Record<string, number> = {};

  // Get payout rates based on the REQUEST tier (not career tier)
  const requestTierId = tierId as RequestTierId;
  const expertPayouts = REQUEST_TIER_PAYOUTS[requestTierId]?.[currency] || REQUEST_TIER_PAYOUTS.starter[currency];

  // Calculate expert costs (check if video is included in tier or passed as option)
  const hasVideo = options.includeVideo || tier.includedAddons?.includes('video_verdicts');
  const videoBonus = hasVideo ? expertPayouts.videoBonus : 0;
  const expertCost = tier.expertCount * (expertPayouts.perVerdict + videoBonus);
  breakdown.experts = expertCost;

  // Add cost of included add-ons
  let addonCost = 0;
  if (tier.includedAddons?.includes('human_synthesis')) {
    addonCost += SYNTHESIS_PAYOUTS[currency];
    breakdown.synthesis = SYNTHESIS_PAYOUTS[currency];
  }

  // Add payment processing (~3%)
  const processingFee = Math.round(revenue * 0.03);
  breakdown.processing = processingFee;

  const totalCost = expertCost + addonCost + processingFee;
  const margin = revenue - totalCost;
  const marginPercent = Math.round((margin / revenue) * 100);

  return { revenue, cost: totalCost, margin, marginPercent, breakdown };
}
