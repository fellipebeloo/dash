import type { Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const url = new URL(context.request.url);
    const startDate = url.searchParams.get('startDate') || '2025-01-01';
    const endDate = url.searchParams.get('endDate') || '2026-12-31';
    const accountId = url.searchParams.get('accountId') || '';

    const db = context.env.DB;

    const row = await db
      .prepare(
        `SELECT
          COALESCE(SUM(spend), 0) AS total_spend,
          COALESCE(SUM(reach), 0) AS total_reach,
          COALESCE(SUM(impressions), 0) AS total_impressions,
          COALESCE(SUM(inline_link_clicks), 0) AS total_link_clicks
        FROM meta_ad_metrics
        WHERE date_ref >= ?1 AND date_ref <= ?2 AND account_id = ?3`
      )
      .bind(startDate, endDate, accountId)
      .first<{
        total_spend: number;
        total_reach: number;
        total_impressions: number;
        total_link_clicks: number;
      }>();

    const spend = row?.total_spend || 0;
    const reach = row?.total_reach || 0;
    const impressions = row?.total_impressions || 0;
    const linkClicks = row?.total_link_clicks || 0;

    const cpm = impressions > 0 ? (spend / impressions) * 1000 : 0;
    const ctr = impressions > 0 ? (linkClicks / impressions) * 100 : 0;
    const frequencia = reach > 0 ? impressions / reach : 0;

    return Response.json({
      valorUsado: Math.round(spend * 100) / 100,
      alcance: reach,
      ctr: Math.round(ctr * 100) / 100,
      cpm: Math.round(cpm * 100) / 100,
      frequencia: Math.round(frequencia * 100) / 100,
    });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};
