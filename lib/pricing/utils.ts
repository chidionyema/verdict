/**
 * Pricing Utility Functions
 */

import {
  CurrencyCode,
  CURRENCIES,
  REGION_CURRENCY,
  PRICING_TIERS,
  PRICING_ADDONS,
  TIER_PRICES,
  ADDON_PRICES,
  EXPERT_TIER_PAYOUTS,
  REQUEST_TIER_PAYOUTS,
  type ExpertTierLevel,
  type RequestTierId,
  RegionalPrices,
} from './config';

/**
 * Detect user's region from browser
 */
export function detectUserRegion(): string {
  if (typeof window === 'undefined') {
    return 'US'; // SSR fallback
  }

  try {
    // Try to get from timezone
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    // Map common timezones to regions
    if (timezone.startsWith('America/New_York') || timezone.startsWith('America/Chicago') ||
        timezone.startsWith('America/Denver') || timezone.startsWith('America/Los_Angeles')) {
      return 'US';
    }
    if (timezone.startsWith('America/Toronto') || timezone.startsWith('America/Vancouver')) {
      return 'CA';
    }
    if (timezone === 'Europe/London') return 'GB';
    if (timezone === 'Europe/Paris') return 'FR';
    if (timezone === 'Europe/Berlin') return 'DE';
    if (timezone === 'Europe/Madrid') return 'ES';
    if (timezone === 'Europe/Rome') return 'IT';
    if (timezone === 'Australia/Sydney' || timezone === 'Australia/Melbourne') return 'AU';
    if (timezone.startsWith('Asia/Kolkata') || timezone.startsWith('Asia/Calcutta')) return 'IN';
    if (timezone.startsWith('America/Sao_Paulo')) return 'BR';
    if (timezone.startsWith('America/Mexico_City')) return 'MX';

    // Try language-based detection
    const languages = navigator.languages || [navigator.language];
    for (const lang of languages) {
      if (lang.includes('-')) {
        const region = lang.split('-')[1].toUpperCase();
        if (REGION_CURRENCY[region]) {
          return region;
        }
      }
    }

    return 'US'; // Default
  } catch {
    return 'US';
  }
}

/**
 * Get currency for a region
 */
export function getCurrencyForRegion(region: string): CurrencyCode {
  return REGION_CURRENCY[region] || 'USD';
}

/**
 * Detect user's currency
 */
export function detectUserCurrency(): CurrencyCode {
  const region = detectUserRegion();
  return getCurrencyForRegion(region);
}

/**
 * Format price in a given currency
 */
export function formatPrice(cents: number, currencyCode: CurrencyCode): string {
  const currency = CURRENCIES[currencyCode];
  const amount = cents / Math.pow(10, currency.decimalPlaces);

  let formatted: string;
  if (currency.decimalPlaces === 0) {
    formatted = Math.round(amount).toLocaleString();
  } else {
    formatted = amount.toLocaleString(undefined, {
      minimumFractionDigits: currency.decimalPlaces,
      maximumFractionDigits: currency.decimalPlaces,
    });
  }

  if (currency.position === 'before') {
    return `${currency.symbol}${formatted}`;
  } else {
    return `${formatted}${currency.symbol}`;
  }
}

/**
 * Get tier price for a currency
 */
export function getTierPrice(tierId: string, currency: CurrencyCode): number {
  const prices = TIER_PRICES[tierId];
  if (!prices) {
    console.warn(`Unknown tier: ${tierId}, falling back to starter`);
    return TIER_PRICES.starter[currency];
  }
  return prices[currency];
}

/**
 * Get formatted tier price
 */
export function getFormattedTierPrice(tierId: string, currency: CurrencyCode): string {
  const cents = getTierPrice(tierId, currency);
  return formatPrice(cents, currency);
}

/**
 * Get addon price for a currency
 */
export function getAddonPrice(addonId: string, currency: CurrencyCode): number {
  const prices = ADDON_PRICES[addonId];
  if (!prices) {
    console.warn(`Unknown addon: ${addonId}`);
    return 0;
  }
  return prices[currency];
}

/**
 * Get formatted addon price
 */
export function getFormattedAddonPrice(addonId: string, currency: CurrencyCode): string {
  const cents = getAddonPrice(addonId, currency);
  return formatPrice(cents, currency);
}

/**
 * Get the lowest tier price (for "From X" displays)
 */
export function getStartingPrice(currency: CurrencyCode): string {
  const lowestTier = PRICING_TIERS.reduce((min, tier) => {
    const price = getTierPrice(tier.id, currency);
    return price < getTierPrice(min.id, currency) ? tier : min;
  }, PRICING_TIERS[0]);

  return formatPrice(getTierPrice(lowestTier.id, currency), currency);
}

/**
 * Get all pricing data for display
 */
export function getPricingData(currency: CurrencyCode) {
  return {
    currency: CURRENCIES[currency],
    tiers: PRICING_TIERS.map(tier => ({
      ...tier,
      price: getTierPrice(tier.id, currency),
      formattedPrice: getFormattedTierPrice(tier.id, currency),
    })),
    addons: PRICING_ADDONS.map(addon => ({
      ...addon,
      price: getAddonPrice(addon.id, currency),
      formattedPrice: getFormattedAddonPrice(addon.id, currency),
    })),
    startingPrice: getStartingPrice(currency),
  };
}

/**
 * Calculate total price for a selection
 */
export function calculateTotal(
  tierId: string,
  addonIds: string[],
  currency: CurrencyCode
): { subtotal: number; formatted: string; breakdown: { item: string; price: number }[] } {
  const breakdown: { item: string; price: number }[] = [];

  const tierPrice = getTierPrice(tierId, currency);
  const tier = PRICING_TIERS.find(t => t.id === tierId);
  breakdown.push({ item: tier?.name || tierId, price: tierPrice });

  let subtotal = tierPrice;

  for (const addonId of addonIds) {
    const addonPrice = getAddonPrice(addonId, currency);
    const addon = PRICING_ADDONS.find(a => a.id === addonId);
    breakdown.push({ item: addon?.name || addonId, price: addonPrice });
    subtotal += addonPrice;
  }

  return {
    subtotal,
    formatted: formatPrice(subtotal, currency),
    breakdown,
  };
}

/**
 * Get expert payout for a career tier
 * This is what experts earn per verdict based on their tier level
 */
export function getExpertTierPayout(
  tierId: ExpertTierLevel,
  currency: CurrencyCode
): { perVerdict: number; videoBonus: number } {
  return EXPERT_TIER_PAYOUTS[tierId][currency];
}

/**
 * Get formatted expert payout for a career tier
 */
export function getFormattedExpertPayout(
  tierId: ExpertTierLevel,
  currency: CurrencyCode
): string {
  const payout = getExpertTierPayout(tierId, currency);
  return formatPrice(payout.perVerdict, currency);
}

/**
 * Get the range of expert payouts (min to max)
 * Returns formatted string like "$15-$150"
 * @deprecated Use getRequestTierPayoutRange instead
 */
export function getExpertPayoutRange(currency: CurrencyCode): string {
  const minPayout = formatPrice(EXPERT_TIER_PAYOUTS.community[currency].perVerdict, currency);
  const maxPayout = formatPrice(EXPERT_TIER_PAYOUTS.executive[currency].perVerdict, currency);
  return `${minPayout}-${maxPayout}`;
}

/**
 * Get expert payout for a request tier
 * This is what experts earn per verdict based on the REQUEST tier they're fulfilling
 */
export function getRequestTierPayout(
  tierId: RequestTierId,
  currency: CurrencyCode
): { perVerdict: number; videoBonus: number } {
  return REQUEST_TIER_PAYOUTS[tierId][currency];
}

/**
 * Get formatted expert payout for a request tier
 */
export function getFormattedRequestTierPayout(
  tierId: RequestTierId,
  currency: CurrencyCode
): string {
  const payout = getRequestTierPayout(tierId, currency);
  return formatPrice(payout.perVerdict, currency);
}

/**
 * Get the range of expert payouts for consumer tiers (starter/standard to premium)
 * Returns formatted string like "£10-£12"
 * Excludes executive tier which is not yet launched
 */
export function getRequestTierPayoutRange(currency: CurrencyCode): string {
  const minPayout = formatPrice(REQUEST_TIER_PAYOUTS.starter[currency].perVerdict, currency);
  const maxPayout = formatPrice(REQUEST_TIER_PAYOUTS.premium[currency].perVerdict, currency);

  // If same, just return the single value
  if (minPayout === maxPayout) {
    return minPayout;
  }
  return `${minPayout}-${maxPayout}`;
}
