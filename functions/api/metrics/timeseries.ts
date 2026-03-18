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
          date_ref AS date,
          ROUND(SUM(spend), 2) AS valorUsado
        FROM meta_ad_metrics
        WHERE date_ref >= ?1 AND date_ref <= ?2 AND account_id = ?3
        GROUP BY date_ref
        ORDER BY date_ref ASC`
      )
      .bind(startDate, endDate, accountId)
      .all<{ date: string; valorUsado: number }>();

    return Response.json(results || []);
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};
