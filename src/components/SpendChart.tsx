import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import type { TimeseriesPoint } from '../types';
import { formatBRL, formatDateBR } from '../lib/format';

interface Props {
  data: TimeseriesPoint[];
  loading: boolean;
}

export default function SpendChart({ data, loading }: Props) {
  return (
    <div
      className="fade-up fade-up-6"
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
          marginBottom: 16,
        }}
      >
        GASTO DIARIO
      </div>

      {loading ? (
        <div
          style={{
            height: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            fontFamily: 'var(--mono)',
            fontSize: 13,
          }}
        >
          Carregando...
        </div>
      ) : data.length === 0 ? (
        <div
          style={{
            height: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            fontFamily: 'var(--mono)',
            fontSize: 13,
          }}
        >
          Sem dados no periodo
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tickFormatter={(v: any) => formatDateBR(v).slice(0, 5)}
              fontSize={12}
              fontFamily="var(--mono)"
              stroke="var(--text-muted)"
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              fontSize={12}
              fontFamily="var(--mono)"
              stroke="var(--text-muted)"
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: any) =>
                v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)
              }
            />
            <Tooltip
              contentStyle={{
                background: 'var(--surface-alt)',
                border: '1px solid var(--border-light)',
                borderRadius: 8,
                fontFamily: 'var(--mono)',
                fontSize: 12,
              }}
              formatter={(value: any) => [formatBRL(Number(value)), 'Gasto']}
              labelFormatter={(label: any) => formatDateBR(String(label))}
            />
            <Line
              type="monotone"
              dataKey="valorUsado"
              stroke="var(--amber)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: 'var(--amber)' }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
