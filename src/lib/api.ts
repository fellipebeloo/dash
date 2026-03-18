const BASE = '/api/metrics';

async function fetchJSON<T>(path: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(path, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  }
  const res = await fetch(url.toString());
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export function fetchAccounts() {
  return fetchJSON<{ accountId: string; name: string; currency: string; timezone: string }[]>(
    '/api/accounts'
  );
}

export function fetchKPIs(startDate: string, endDate: string, accountId: string) {
  return fetchJSON<{
    valorUsado: number;
    alcance: number;
    ctr: number;
    cpm: number;
    frequencia: number;
  }>(`${BASE}/kpis`, { startDate, endDate, accountId });
}

export function fetchTimeseries(startDate: string, endDate: string, accountId: string) {
  return fetchJSON<{ date: string; valorUsado: number }[]>(
    `${BASE}/timeseries`,
    { startDate, endDate, accountId }
  );
}

export function fetchCampaigns(startDate: string, endDate: string, accountId: string) {
  return fetchJSON<
    {
      campaignId: string;
      campaignName: string;
      valorUsado: number;
      alcance: number;
      cpm: number;
      ctr: number;
      resultados: number;
      custoPorResultado: number;
    }[]
  >(`${BASE}/campaigns`, { startDate, endDate, accountId });
}

export function fetchAds(startDate: string, endDate: string, accountId: string) {
  return fetchJSON<
    {
      adId: string;
      adName: string;
      valorUsado: number;
      alcance: number;
      cpm: number;
      ctr: number;
      impressions: number;
    }[]
  >(`${BASE}/ads`, { startDate, endDate, accountId });
}

export function fetchFinanceiro(accountId: string) {
  return fetchJSON<{
    account: { name: string; accountId: string; currency: string; timezone: string };
    months: { monthStart: string; spend: number; tax: number; total: number }[];
    updatedAt: string;
  }>(`${BASE}/financeiro`, { accountId });
}
