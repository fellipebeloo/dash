export function getTodaySP(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
}

export function getYesterdaySP(): string {
  const now = new Date();
  const sp = new Date(
    now.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })
  );
  sp.setDate(sp.getDate() - 1);
  return sp.toISOString().slice(0, 10);
}

export function getNowISO(): string {
  return new Date().toISOString();
}
