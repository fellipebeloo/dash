-- Meta Ads Dashboard — D1 Schema
-- Execute this in the Cloudflare D1 Console

CREATE TABLE IF NOT EXISTS meta_account (
  account_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'BRL',
  timezone_name TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS meta_ad_metrics (
  ad_id TEXT NOT NULL,
  date_ref TEXT NOT NULL,
  account_id TEXT NOT NULL DEFAULT '',
  ad_name TEXT,
  adset_id TEXT,
  adset_name TEXT,
  campaign_id TEXT,
  campaign_name TEXT,
  spend REAL NOT NULL DEFAULT 0,
  impressions INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  ctr REAL NOT NULL DEFAULT 0,
  cpm REAL NOT NULL DEFAULT 0,
  reach INTEGER NOT NULL DEFAULT 0,
  frequency REAL NOT NULL DEFAULT 0,
  inline_link_clicks INTEGER NOT NULL DEFAULT 0,
  inline_link_click_ctr REAL NOT NULL DEFAULT 0,
  results INTEGER NOT NULL DEFAULT 0,
  cost_per_result REAL NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (ad_id, date_ref)
);

CREATE INDEX IF NOT EXISTS idx_metrics_date ON meta_ad_metrics (date_ref);
CREATE INDEX IF NOT EXISTS idx_metrics_campaign ON meta_ad_metrics (campaign_id, date_ref);
CREATE INDEX IF NOT EXISTS idx_metrics_account ON meta_ad_metrics (account_id, date_ref);

CREATE TABLE IF NOT EXISTS meta_financeiro (
  account_id TEXT NOT NULL,
  month_start TEXT NOT NULL,
  spend REAL NOT NULL DEFAULT 0,
  tax REAL NOT NULL DEFAULT 0,
  total REAL NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (account_id, month_start)
);
