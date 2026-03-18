import { useState, useEffect, useMemo } from 'react';
import { useAccount } from '../context/AccountContext';
import { fetchFinanceiro } from '../lib/api';
import { formatBRL, monthLabel, formatDateTimeBR } from '../lib/format';
import type { FinanceiroData, FinanceiroMonth } from '../types';

const MONTH_FILTERS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export default function Financeiro() {
  const { selectedAccount } = useAccount();
  const [data, setData] = useState<FinanceiroData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterMonth, setFilterMonth] = useState<number | null>(null);
  const [filterYear, setFilterYear] = useState<number | null>(null);

  useEffect(() => {
    if (!selectedAccount) return;
    setLoading(true);
    fetchFinanceiro(selectedAccount.accountId)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedAccount]);

  const years = useMemo(() => {
    if (!data) return [];
    const set = new Set(data.months.map((m) => parseInt(m.monthStart.split('-')[0], 10)));
    return Array.from(set).sort();
  }, [data]);

  const filteredMonths = useMemo(() => {
    if (!data) return [];
    return data.months.filter((m) => {
      const [y, mo] = m.monthStart.split('-').map(Number);
      if (filterYear !== null && y !== filterYear) return false;
      if (filterMonth !== null && mo !== filterMonth) return false;
      return true;
    });
  }, [data, filterMonth, filterYear]);

  const totals = useMemo(() => {
    return filteredMonths.reduce(
      (acc, m) => ({
        spend: acc.spend + m.spend,
        tax: acc.tax + m.tax,
        total: acc.total + m.total,
      }),
      { spend: 0, tax: 0, total: 0 }
    );
  }, [filteredMonths]);

  const maxSpend = useMemo(() => {
    return Math.max(...filteredMonths.map((m) => m.spend), 1);
  }, [filteredMonths]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="fade-up fade-up-1">
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '4px 12px',
            borderRadius: 20,
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            fontSize: 12,
            color: 'var(--text-dim)',
            marginBottom: 8,
          }}
        >
          {selectedAccount?.name || 'Conta Meta Ads'}
        </div>

        <h1 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 4px' }}>
          Financeiro
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: 0 }}>
          Gasto mensal e impostos
        </p>
      </div>

      {/* Filters */}
      <div className="fade-up fade-up-2" style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {MONTH_FILTERS.map((label, idx) => {
          const monthNum = idx + 1;
          const active = filterMonth === monthNum;
          return (
            <button
              key={label}
              onClick={() => setFilterMonth(active ? null : monthNum)}
              style={{
                fontFamily: 'var(--mono)',
                fontSize: 12,
                padding: '6px 10px',
                borderRadius: 6,
                border: active ? '1px solid var(--border-light)' : '1px solid transparent',
                background: active ? 'var(--surface-alt)' : 'transparent',
                color: active ? 'var(--text)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {label}
            </button>
          );
        })}

        <div style={{ width: 1, background: 'var(--border)', margin: '0 4px' }} />

        {years.map((y) => {
          const active = filterYear === y;
          return (
            <button
              key={y}
              onClick={() => setFilterYear(active ? null : y)}
              style={{
                fontFamily: 'var(--mono)',
                fontSize: 12,
                padding: '6px 10px',
                borderRadius: 6,
                border: active ? '1px solid var(--border-light)' : '1px solid transparent',
                background: active ? 'var(--surface-alt)' : 'transparent',
                color: active ? 'var(--text)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {y}
            </button>
          );
        })}

        <button
          onClick={() => {
            setFilterMonth(null);
            setFilterYear(null);
          }}
          style={{
            fontFamily: 'var(--mono)',
            fontSize: 12,
            padding: '6px 10px',
            borderRadius: 6,
            border:
              filterMonth === null && filterYear === null
                ? '1px solid var(--border-light)'
                : '1px solid transparent',
            background:
              filterMonth === null && filterYear === null
                ? 'var(--surface-alt)'
                : 'transparent',
            color:
              filterMonth === null && filterYear === null
                ? 'var(--text)'
                : 'var(--text-muted)',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          Tudo
        </button>
      </div>

      {/* Summary cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 16,
        }}
      >
        <SummaryCard
          label="GASTO"
          value={totals.spend}
          color="var(--accent)"
          gradient="linear-gradient(135deg, rgba(59,130,246,0.08), transparent)"
          loading={loading}
          index={3}
        />
        <SummaryCard
          label="IMPOSTOS"
          value={totals.tax}
          color="var(--amber)"
          gradient="linear-gradient(135deg, rgba(245,158,11,0.08), transparent)"
          loading={loading}
          index={4}
        />
        <SummaryCard
          label="TOTAL COBRADO"
          value={totals.total}
          color="var(--red)"
          gradient="linear-gradient(135deg, rgba(239,68,68,0.08), transparent)"
          loading={loading}
          index={5}
        />
      </div>

      {/* Table */}
      <div
        className="fade-up fade-up-6"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 13,
            }}
          >
            <thead>
              <tr>
                {['Mes', 'Gasto', 'Impostos', 'Total'].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: h === 'Mes' ? 'left' : 'right',
                      padding: '12px 16px',
                      fontSize: 10,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: 'var(--text-muted)',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      padding: 32,
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                      fontFamily: 'var(--mono)',
                    }}
                  >
                    Carregando...
                  </td>
                </tr>
              ) : filteredMonths.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      padding: 32,
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                      fontFamily: 'var(--mono)',
                    }}
                  >
                    Sem dados
                  </td>
                </tr>
              ) : (
                <>
                  {filteredMonths.map((row, i) => (
                    <tr
                      key={row.monthStart}
                      className="fade-up"
                      style={{
                        animationDelay: `${0.04 * i}s`,
                        borderBottom: '1px solid var(--border)',
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = 'var(--surface-alt)')
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = 'transparent')
                      }
                    >
                      <td style={{ padding: '12px 16px' }}>
                        {monthLabel(row.monthStart)}
                      </td>
                      <td style={numCell}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            gap: 12,
                          }}
                        >
                          <div
                            style={{
                              width: 80,
                              height: 4,
                              borderRadius: 2,
                              background: 'var(--border)',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: `${(row.spend / maxSpend) * 100}%`,
                                height: '100%',
                                background: 'var(--accent)',
                                borderRadius: 2,
                              }}
                            />
                          </div>
                          {formatBRL(row.spend)}
                        </div>
                      </td>
                      <td style={{ ...numCell, color: 'var(--amber)' }}>
                        {formatBRL(row.tax)}
                      </td>
                      <td style={{ ...numCell, color: 'var(--red)' }}>
                        {formatBRL(row.total)}
                      </td>
                    </tr>
                  ))}

                  {/* Total row */}
                  <tr
                    style={{
                      borderTop: '2px solid var(--border-light)',
                      background: 'var(--surface-alt)',
                    }}
                  >
                    <td
                      style={{
                        padding: '12px 16px',
                        fontWeight: 700,
                      }}
                    >
                      Total
                    </td>
                    <td style={{ ...numCell, fontWeight: 700 }}>
                      {formatBRL(totals.spend)}
                    </td>
                    <td
                      style={{
                        ...numCell,
                        fontWeight: 700,
                        color: 'var(--amber)',
                      }}
                    >
                      {formatBRL(totals.tax)}
                    </td>
                    <td
                      style={{
                        ...numCell,
                        fontWeight: 700,
                        color: 'var(--red)',
                      }}
                    >
                      {formatBRL(totals.total)}
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Updated at */}
      {data?.updatedAt && (
        <div
          className="fade-up fade-up-7"
          style={{
            fontSize: 11,
            color: 'var(--text-muted)',
            fontFamily: 'var(--mono)',
          }}
        >
          Atualizado em {formatDateTimeBR(data.updatedAt)}
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  color,
  gradient,
  loading,
  index,
}: {
  label: string;
  value: number;
  color: string;
  gradient: string;
  loading: boolean;
  index: number;
}) {
  return (
    <div
      className={`fade-up fade-up-${index}`}
      style={{
        background: gradient + `, var(--surface)`,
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
        {label}
      </div>
      <div
        style={{
          fontFamily: 'var(--mono)',
          fontSize: 24,
          fontWeight: 700,
          color,
        }}
      >
        {loading ? (
          <span style={{ color: 'var(--text-muted)' }}>--</span>
        ) : (
          formatBRL(value)
        )}
      </div>
    </div>
  );
}

const numCell: React.CSSProperties = {
  padding: '12px 16px',
  textAlign: 'right',
  fontFamily: 'var(--mono)',
  fontSize: 13,
};
