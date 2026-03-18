import type { TimeWindow } from '../types';

const OPTIONS: { value: TimeWindow; label: string }[] = [
  { value: 'today', label: 'Hoje' },
  { value: 'yesterday', label: 'Ontem' },
  { value: '7d', label: '7 dias' },
  { value: '14d', label: '14 dias' },
  { value: '30d', label: '30 dias' },
  { value: 'this_month', label: 'Este mes' },
  { value: 'last_month', label: 'Mes passado' },
];

interface Props {
  value: TimeWindow;
  onChange: (w: TimeWindow) => void;
}

export default function TimeWindowPicker({ value, onChange }: Props) {
  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
      {OPTIONS.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              fontFamily: 'var(--mono)',
              fontSize: 12,
              padding: '6px 12px',
              borderRadius: 6,
              border: active ? '1px solid var(--border-light)' : '1px solid transparent',
              background: active ? 'var(--surface-alt)' : 'transparent',
              color: active ? 'var(--text)' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
