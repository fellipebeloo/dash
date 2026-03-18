import type { AdRow } from '../types';
import { formatBRL, formatNumber, formatPercent } from '../lib/format';

interface Props {
  data: AdRow[];
  loading: boolean;
}

export default function AdTable({ data, loading }: Props) {
  return (
    <div
      className="fade-up fade-up-8"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '20px 24px 12px',
          fontSize: 10,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: 'var(--text-muted)',
        }}
      >
        ANUNCIOS
      </div>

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
              {['Anuncio', 'Valor Usado', 'Alcance', 'CPM', 'CTR', 'Impressoes'].map(
                (h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: h === 'Anuncio' ? 'left' : 'right',
                      padding: '8px 16px',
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
                )
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={6}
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
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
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
              data.map((row, i) => (
                <tr
                  key={row.adId}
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
                  <td
                    style={{
                      padding: '12px 16px',
                      maxWidth: 280,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {row.adName}
                  </td>
                  <td style={numCell}>{formatBRL(row.valorUsado)}</td>
                  <td style={numCell}>{formatNumber(row.alcance)}</td>
                  <td style={numCell}>{formatBRL(row.cpm)}</td>
                  <td style={numCell}>{formatPercent(row.ctr)}</td>
                  <td style={numCell}>{formatNumber(row.impressions)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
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
