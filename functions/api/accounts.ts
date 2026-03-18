import type { Env } from '../lib/types';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const db = context.env.DB;

    const { results } = await db
      .prepare(
        `SELECT account_id AS accountId, name, currency, timezone_name AS timezone
        FROM meta_account
        ORDER BY name ASC`
      )
      .all<{ accountId: string; name: string; currency: string; timezone: string }>();

    return Response.json(results || []);
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};
