'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  fetchMarketplaceListings,
  type MarketplaceListingsResponse,
} from '@/lib/marketplace';

export function useMarketplaceListings() {
  const [data, setData] = useState<MarketplaceListingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchMarketplaceListings();
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load marketplace');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}
