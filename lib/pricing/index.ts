/**
 * Pricing System
 *
 * Usage:
 *   import { usePricing, formatPrice, PRICING_TIERS } from '@/lib/pricing';
 *
 *   const { currency, tiers, addons, startingPrice, loading } = usePricing();
 */

// Re-export config
export {
  type CurrencyCode,
  type CurrencyConfig,
  type PricingTier,
  type PricingAddon,
  type RegionalPrices,
  type ExpertTierLevel,
  type ExpertTier,
  type SecurityFeatures,
  type RequestTierId,
  CURRENCIES,
  REGION_CURRENCY,
  PRICING_TIERS,
  PRICING_ADDONS,
  TIER_PRICES,
  ADDON_PRICES,
  EXPERT_TIERS,
  EXPERT_TIER_PAYOUTS, // @deprecated - use REQUEST_TIER_PAYOUTS
  EXPERT_PAYOUTS, // @deprecated - use REQUEST_TIER_PAYOUTS
  REQUEST_TIER_PAYOUTS,
  SYNTHESIS_PAYOUTS,
  TRACK_SECURITY,
  EXECUTIVE_EXPERT_CATEGORIES,
  calculateMargin,
} from './config';

// Re-export utils
export {
  detectUserRegion,
  detectUserCurrency,
  getCurrencyForRegion,
  formatPrice,
  getTierPrice,
  getFormattedTierPrice,
  getAddonPrice,
  getFormattedAddonPrice,
  getStartingPrice,
  getPricingData,
  calculateTotal,
  getExpertTierPayout,
  getFormattedExpertPayout,
  getExpertPayoutRange,
  getRequestTierPayout,
  getFormattedRequestTierPayout,
  getRequestTierPayoutRange,
} from './utils';

// Re-export hooks
export { usePricing, useCurrency, useStartingPrice } from './hooks';
