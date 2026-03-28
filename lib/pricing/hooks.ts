'use client';

/**
 * React Hooks for Pricing System
 */

import { useState, useEffect, useMemo } from 'react';
import { CurrencyCode, CURRENCIES } from './config';
import { detectUserCurrency, getPricingData, getStartingPrice } from './utils';

interface UsePricingReturn {
  currency: CurrencyCode;
  currencyConfig: typeof CURRENCIES[CurrencyCode];
  tiers: ReturnType<typeof getPricingData>['tiers'];
  addons: ReturnType<typeof getPricingData>['addons'];
  startingPrice: string;
  loading: boolean;
}

/**
 * Main pricing hook - returns all pricing data for the user's region
 */
export function usePricing(): UsePricingReturn {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Detect currency on client side only
    const detected = detectUserCurrency();
    setCurrency(detected);
    setLoading(false);
  }, []);

  const pricingData = useMemo(() => getPricingData(currency), [currency]);

  return {
    currency,
    currencyConfig: CURRENCIES[currency],
    tiers: pricingData.tiers,
    addons: pricingData.addons,
    startingPrice: loading ? '...' : pricingData.startingPrice,
    loading,
  };
}

/**
 * Hook to get just the currency
 */
export function useCurrency(): { currency: CurrencyCode; loading: boolean } {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const detected = detectUserCurrency();
    setCurrency(detected);
    setLoading(false);
  }, []);

  return { currency, loading };
}

/**
 * Hook to get just the starting price (for CTAs)
 */
export function useStartingPrice(): string {
  const { currency, loading } = useCurrency();

  if (loading) return '...';
  return getStartingPrice(currency);
}
