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
          campaign_id AS campaignId,
          campaign_name AS campaignName,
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
          SUM(results) AS resultados,
          CASE WHEN SUM(results) > 0
            THEN ROUND(SUM(spend) / SUM(results), 2)
            ELSE 0
          END AS custoPorResultado
        FROM meta_ad_metrics
        WHERE date_ref >= ?1 AND date_ref <= ?2 AND account_id = ?3
        GROUP BY campaign_id
        ORDER BY SUM(spend) DESC`
      )
      .bind(startDate, endDate, accountId)
      .all<{
        campaignId: string;
        campaignName: string;
        valorUsado: number;
        alcance: number;
        cpm: number;
        ctr: number;
        resultados: number;
        custoPorResultado: number;
      }>();

    return Response.json(results || []);
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};
