import { useState, useEffect, useCallback } from 'react';
import { toZonedTime, format } from 'date-fns-tz';
import { subDays, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { fetchKPIs, fetchTimeseries, fetchCampaigns, fetchAds } from '../lib/api';
import type { KPIs, TimeseriesPoint, CampaignRow, AdRow, TimeWindow } from '../types';

const TZ = 'America/Sao_Paulo';

function getDateRange(window: TimeWindow): { startDate: string; endDate: string } {
  const now = toZonedTime(new Date(), TZ);
  const fmt = (d: Date) => format(d, 'yyyy-MM-dd', { timeZone: TZ });

  switch (window) {
    case 'today':
      return { startDate: fmt(now), endDate: fmt(now) };
    case 'yesterday': {
      const y = subDays(now, 1);
      return { startDate: fmt(y), endDate: fmt(y) };
    }
    case '7d':
      return { startDate: fmt(subDays(now, 6)), endDate: fmt(now) };
    case '14d':
      return { startDate: fmt(subDays(now, 13)), endDate: fmt(now) };
    case '30d':
      return { startDate: fmt(subDays(now, 29)), endDate: fmt(now) };
    case 'this_month':
      return { startDate: fmt(startOfMonth(now)), endDate: fmt(now) };
    case 'last_month': {
      const prev = subMonths(now, 1);
      return { startDate: fmt(startOfMonth(prev)), endDate: fmt(endOfMonth(prev)) };
    }
  }
}

export function useMetaAdsData(window: TimeWindow, accountId: string) {
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [timeseries, setTimeseries] = useState<TimeseriesPoint[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [ads, setAds] = useState<AdRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accountId) return;
    setLoading(true);
    setError(null);
    const { startDate, endDate } = getDateRange(window);

    try {
      const [k, ts, c, a] = await Promise.all([
        fetchKPIs(startDate, endDate, accountId),
        fetchTimeseries(startDate, endDate, accountId),
        fetchCampaigns(startDate, endDate, accountId),
        fetchAds(startDate, endDate, accountId),
      ]);
      setKpis(k);
      setTimeseries(ts);
      setCampaigns(c);
      setAds(a);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, [window, accountId]);

  useEffect(() => {
    load();
  }, [load]);

  return { kpis, timeseries, campaigns, ads, loading, error, reload: load };
}
