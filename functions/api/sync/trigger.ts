import type { Env } from '../../lib/types';
import { getTodaySP, getYesterdaySP, getNowISO } from '../../lib/date-utils';
import { chunk } from '../../lib/d1';
import {
  fetchAllAdAccounts,
  fetchMetaInsights,
  fetchAccountInfo,
  fetchMonthlySpend,
  extractResults,
  extractCostPerResult,
} from '../../lib/meta-api';

const TAX_RATE = 0.1215;
const TAX_START = '2026-01-01';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const env = context.env;
    const url = new URL(context.request.url);

    // Auth check
    const authHeader = context.request.headers.get('Authorization') || '';
    const token = authHeader.replace('Bearer ', '').trim();
    if (token !== env.SYNC_SECRET) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Date range
    const startDate = url.searchParams.get('startDate') || getYesterdaySP();
    const endDate = url.searchParams.get('endDate') || getTodaySP();

    const db = env.DB;
    const now = getNowISO();

    // Fetch all ad accounts accessible with this token
    const accounts = await fetchAllAdAccounts(env);
    if (accounts.length === 0) {
      return Response.json({ success: false, error: 'No ad accounts found for this token' }, { status: 400 });
    }

    const results: { accountId: string; synced: number; financeiro: number }[] = [];

    for (const account of accounts) {
      const actId = account.id;           // act_XXXXXX — para chamadas API
      const accountId = account.account_id; // numérico — para armazenamento

      // 1. Upsert account info
      const accountInfo = await fetchAccountInfo(env, actId);
      await db
        .prepare(
          `INSERT INTO meta_account (account_id, name, currency, timezone_name, updated_at)
          VALUES (?1, ?2, ?3, ?4, ?5)
          ON CONFLICT (account_id) DO UPDATE SET
            name = excluded.name,
            currency = excluded.currency,
            timezone_name = excluded.timezone_name,
            updated_at = excluded.updated_at`
        )
        .bind(accountId, accountInfo.name, accountInfo.currency, accountInfo.timezone_name, now)
        .run();

      // 2. Fetch and upsert ad insights
      const insights = await fetchMetaInsights(env, actId, startDate, endDate);

      const stmts = insights.map((row) => {
        const res = extractResults(row.actions);
        const costPerResult = extractCostPerResult(row.cost_per_action_type);

        return db
          .prepare(
            `INSERT INTO meta_ad_metrics (
              account_id, ad_id, date_ref, ad_name, adset_id, adset_name,
              campaign_id, campaign_name, spend, impressions, clicks,
              ctr, cpm, reach, frequency, inline_link_clicks,
              inline_link_click_ctr, results, cost_per_result, updated_at
            ) VALUES (
              ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10,
              ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20
            )
            ON CONFLICT (ad_id, date_ref) DO UPDATE SET
              account_id = excluded.account_id,
              ad_name = excluded.ad_name,
              adset_id = excluded.adset_id,
              adset_name = excluded.adset_name,
              campaign_id = excluded.campaign_id,
              campaign_name = excluded.campaign_name,
              spend = excluded.spend,
              impressions = excluded.impressions,
              clicks = excluded.clicks,
              ctr = excluded.ctr,
              cpm = excluded.cpm,
              reach = excluded.reach,
              frequency = excluded.frequency,
              inline_link_clicks = excluded.inline_link_clicks,
              inline_link_click_ctr = excluded.inline_link_click_ctr,
              results = excluded.results,
              cost_per_result = excluded.cost_per_result,
              updated_at = excluded.updated_at`
          )
          .bind(
            accountId,
            row.ad_id,
            row.date_start,
            row.ad_name,
            row.adset_id,
            row.adset_name,
            row.campaign_id,
            row.campaign_name,
            parseFloat(row.spend) || 0,
            parseInt(row.impressions, 10) || 0,
            parseInt(row.clicks, 10) || 0,
            parseFloat(row.ctr) || 0,
            parseFloat(row.cpm) || 0,
            parseInt(row.reach, 10) || 0,
            parseFloat(row.frequency) || 0,
            parseInt(row.inline_link_clicks || '0', 10),
            parseFloat(row.inline_link_click_ctr || '0'),
            res,
            costPerResult,
            now
          );
      });

      const chunks = chunk(stmts, 100);
      for (const batch of chunks) {
        await db.batch(batch);
      }

      // 3. Fetch and upsert monthly spend (financeiro)
      const monthlyData = await fetchMonthlySpend(env, actId, '2025-01-01', endDate);

      const finStmts = monthlyData.map((m) => {
        const spend = parseFloat(m.spend) || 0;
        const monthStart = m.date_start.slice(0, 10);
        let tax = 0;
        let total = spend;

        if (monthStart >= TAX_START) {
          total = spend / (1 - TAX_RATE);
          tax = total - spend;
        }

        return db
          .prepare(
            `INSERT INTO meta_financeiro (account_id, month_start, spend, tax, total, updated_at)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6)
            ON CONFLICT (account_id, month_start) DO UPDATE SET
              spend = excluded.spend,
              tax = excluded.tax,
              total = excluded.total,
              updated_at = excluded.updated_at`
          )
          .bind(
            accountId,
            monthStart,
            Math.round(spend * 100) / 100,
            Math.round(tax * 100) / 100,
            Math.round(total * 100) / 100,
            now
          );
      });

      if (finStmts.length > 0) {
        const finChunks = chunk(finStmts, 100);
        for (const batch of finChunks) {
          await db.batch(batch);
        }
      }

      results.push({ accountId, synced: insights.length, financeiro: monthlyData.length });
    }

    return Response.json({
      success: true,
      accounts: results,
      dateRange: { startDate, endDate },
    });
  } catch (err: any) {
    return Response.json(
      {
        success: false,
        error: err.message || 'Unknown error',
        stack: err.stack,
      },
      { status: 500 }
    );
  }
};
