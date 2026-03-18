import type { KPIs } from '../types';
import { formatBRL, formatNumber, formatPercent } from '../lib/format';

interface Props {
  data: KPIs | null;
  loading: boolean;
}

interface CardDef {
  label: string;
  color: string;
  dimColor: string;
  format: (v: number) => string;
  key: keyof KPIs;
}

const CARDS: CardDef[] = [
  {
    label: 'VALOR USADO',
    color: 'var(--amber)',
    dimColor: 'var(--amber-dim)',
    format: formatBRL,
    key: 'valorUsado',
  },
  {
    label: 'ALCANCE',
    color: 'var(--accent)',
    dimColor: 'var(--accent-dim)',
    format: formatNumber,
    key: 'alcance',
  },
  {
    label: 'CTR',
    color: 'var(--green)',
    dimColor: 'var(--green-dim)',
    format: formatPercent,
    key: 'ctr',
  },
  {
    label: 'CPM',
    color: 'var(--text-dim)',
    dimColor: 'rgba(122, 122, 140, 0.12)',
    format: formatBRL,
    key: 'cpm',
  },
  {
    label: 'FREQUENCIA',
    color: 'var(--purple)',
    dimColor: 'var(--purple-dim)',
    format: (v: number) =>
      v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    key: 'frequencia',
  },
];

export default function KPICards({ data, loading }: Props) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        gap: 16,
      }}
    >
      {CARDS.map((card, i) => (
        <div
          key={card.key}
          className={`fade-up fade-up-${i + 1}`}
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: '20px 24px',
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--text-muted)',
              marginBottom: 8,
            }}
          >
            {card.label}
          </div>
          <div
            style={{
              fontFamily: 'var(--mono)',
              fontSize: 24,
              fontWeight: 700,
              color: card.color,
            }}
          >
            {loading || !data ? (
              <span style={{ color: 'var(--text-muted)' }}>--</span>
            ) : (
              card.format(data[card.key])
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
