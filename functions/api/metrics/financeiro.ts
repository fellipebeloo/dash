import type { Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const url = new URL(context.request.url);
    const accountId = url.searchParams.get('accountId') || '';

    const db = context.env.DB;

    const accountResult = await db
      .prepare(
        `SELECT account_id, name, currency, timezone_name FROM meta_account WHERE account_id = ?1`
      )
      .bind(accountId)
      .first<{
        account_id: string;
        name: string;
        currency: string;
        timezone_name: string;
      }>();

    const account = accountResult
      ? {
          accountId: accountResult.account_id,
          name: accountResult.name,
          currency: accountResult.currency,
          timezone: accountResult.timezone_name,
        }
      : { accountId: '', name: 'Conta Meta Ads', currency: 'BRL', timezone: 'America/Sao_Paulo' };

    const { results: months } = await db
      .prepare(
        `SELECT month_start AS monthStart, spend, tax, total, updated_at
        FROM meta_financeiro
        WHERE account_id = ?1
        ORDER BY month_start ASC`
      )
      .bind(accountId)
      .all<{
        monthStart: string;
        spend: number;
        tax: number;
        total: number;
        updated_at: string;
      }>();

    const latestUpdate = months && months.length > 0
      ? months[months.length - 1].updated_at
      : new Date().toISOString();

    return Response.json({
      account,
      months: (months || []).map((m) => ({
        monthStart: m.monthStart,
        spend: m.spend,
        tax: m.tax,
        total: m.total,
      })),
      updatedAt: latestUpdate,
    });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};
