import type { Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const url = new URL(context.request.url);
    const startDate = url.searchParams.get('startDate') || '2025-01-01';
    const endDate = url.searchParams.get('endDate') || '2026-12-31';
    const accountId = url.searchParams.get('accountId') || '';

    const db = context.env.DB;

    const { results } = await db
      .prepare(
        `SELECT
          ad_id AS adId,
          ad_name AS adName,
          ROUND(SUM(spend), 2) AS valorUsado,
          SUM(reach) AS alcance,
          CASE WHEN SUM(impressions) > 0
            THEN ROUND((SUM(spend) / SUM(impressions)) * 1000, 2)
            ELSE 0
          END AS cpm,
          CASE WHEN SUM(impressions) > 0
            THEN ROUND((SUM(inline_link_clicks) * 1.0 / SUM(impressions)) * 100, 2)
            ELSE 0
          END AS ctr,
          SUM(impressions) AS impressions
        FROM meta_ad_metrics
        WHERE date_ref >= ?1 AND date_ref <= ?2 AND account_id = ?3
        GROUP BY ad_id
        ORDER BY SUM(spend) DESC`
      )
      .bind(startDate, endDate, accountId)
      .all<{
        adId: string;
        adName: string;
        valorUsado: number;
        alcance: number;
        cpm: number;
        ctr: number;
        impressions: number;
      }>();

    return Response.json(results || []);
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};
