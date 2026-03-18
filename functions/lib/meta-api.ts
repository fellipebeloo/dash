import type { Env } from './types';

const BASE = 'https://graph.facebook.com/v21.0';

interface MetaInsightRow {
  ad_id: string;
  ad_name: string;
  adset_id: string;
  adset_name: string;
  campaign_id: string;
  campaign_name: string;
  spend: string;
  impressions: string;
  cpm: string;
  clicks: string;
  ctr: string;
  reach: string;
  frequency: string;
  actions?: { action_type: string; value: string }[];
  cost_per_action_type?: { action_type: string; value: string }[];
  inline_link_clicks?: string;
  inline_link_click_ctr?: string;
  date_start: string;
  date_stop: string;
}

interface MetaPaginated<T> {
  data: T[];
  paging?: { next?: string };
}

export interface AdAccount {
  id: string;        // act_XXXXXX — usado para chamadas API
  account_id: string; // numérico — usado para armazenamento
  name: string;
  currency: string;
  timezone_name: string;
}

export async function fetchAllAdAccounts(env: Env): Promise<AdAccount[]> {
  const params = new URLSearchParams({
    fields: 'account_id,name,currency,timezone_name',
    limit: '100',
    access_token: env.META_ACCESS_TOKEN,
  });

  const res = await fetch(`${BASE}/me/adaccounts?${params}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Meta API adaccounts error ${res.status}: ${text}`);
  }

  const json = (await res.json()) as MetaPaginated<AdAccount>;
  return json.data || [];
}

export async function fetchMetaInsights(
  env: Env,
  actAccountId: string,
  startDate: string,
  endDate: string
): Promise<MetaInsightRow[]> {
  const fields = [
    'ad_id', 'ad_name', 'adset_id', 'adset_name',
    'campaign_id', 'campaign_name',
    'spend', 'impressions', 'cpm', 'clicks', 'ctr',
    'reach', 'frequency',
    'actions', 'cost_per_action_type',
    'inline_link_clicks', 'inline_link_click_ctr',
  ].join(',');

  const params = new URLSearchParams({
    level: 'ad',
    time_increment: '1',
    fields,
    time_range: JSON.stringify({ since: startDate, until: endDate }),
    limit: '500',
    access_token: env.META_ACCESS_TOKEN,
  });

  let url: string | null = `${BASE}/${actAccountId}/insights?${params}`;
  const all: MetaInsightRow[] = [];

  while (url) {
    const res = await fetch(url);
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Meta API error ${res.status}: ${text}`);
    }
    const json = (await res.json()) as MetaPaginated<MetaInsightRow>;
    all.push(...json.data);
    url = json.paging?.next || null;
  }

  return all;
}

export async function fetchAccountInfo(env: Env, actAccountId: string) {
  const params = new URLSearchParams({
    fields: 'name,currency,timezone_name,account_id',
    access_token: env.META_ACCESS_TOKEN,
  });

  const res = await fetch(`${BASE}/${actAccountId}?${params}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Meta API account error ${res.status}: ${text}`);
  }

  return (await res.json()) as {
    name: string;
    currency: string;
    timezone_name: string;
    account_id: string;
  };
}

export async function fetchMonthlySpend(
  env: Env,
  actAccountId: string,
  startDate: string,
  endDate: string
) {
  const params = new URLSearchParams({
    level: 'account',
    time_increment: 'monthly',
    fields: 'spend',
    time_range: JSON.stringify({ since: startDate, until: endDate }),
    access_token: env.META_ACCESS_TOKEN,
  });

  const res = await fetch(`${BASE}/${actAccountId}/insights?${params}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Meta API monthly error ${res.status}: ${text}`);
  }

  const json = (await res.json()) as MetaPaginated<{
    spend: string;
    date_start: string;
    date_stop: string;
  }>;

  return json.data;
}

export function extractResults(actions?: { action_type: string; value: string }[]): number {
  if (!actions) return 0;
  const priority = ['lead', 'onsite_conversion.lead_grouped', 'omni_purchase'];
  for (const type of priority) {
    const found = actions.find((a) => a.action_type === type);
    if (found) return parseInt(found.value, 10);
  }
  return 0;
}

export function extractCostPerResult(
  costPerActionType?: { action_type: string; value: string }[]
): number {
  if (!costPerActionType) return 0;
  const priority = ['lead', 'onsite_conversion.lead_grouped', 'omni_purchase'];
  for (const type of priority) {
    const found = costPerActionType.find((a) => a.action_type === type);
    if (found) return parseFloat(found.value);
  }
  return 0;
}
