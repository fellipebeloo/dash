import { NavLink } from 'react-router-dom';
import { useAccount } from '../context/AccountContext';

export default function Sidebar() {
  const { accounts, selectedAccount, setSelectedAccount } = useAccount();

  return (
    <aside
      style={{
        width: 'var(--sidebar-w)',
        minHeight: '100vh',
        background: 'var(--surface)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 0',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 100,
      }}
    >
      {/* Brand */}
      <div style={{ padding: '0 20px', marginBottom: '16px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '12px',
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 13,
              fontWeight: 700,
              color: '#fff',
              flexShrink: 0,
            }}
          >
            B
          </div>
          <span style={{ fontSize: 14, fontWeight: 600 }}>Meta Dashboard</span>
        </div>

        {/* Account selector */}
        {accounts.length > 0 && (
          <select
            value={selectedAccount?.accountId || ''}
            onChange={(e) => {
              const acc = accounts.find((a) => a.accountId === e.target.value);
              if (acc) setSelectedAccount(acc);
            }}
            style={{
              width: '100%',
              background: 'var(--surface-alt)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              color: 'var(--text)',
              fontSize: 12,
              fontFamily: 'var(--sans)',
              padding: '6px 8px',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            {accounts.map((acc) => (
              <option key={acc.accountId} value={acc.accountId}>
                {acc.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Divider */}
      <div
        style={{
          height: 1,
          background: 'var(--border)',
          margin: '0 16px 16px',
        }}
      />

      {/* Section label */}
      <div
        style={{
          padding: '0 20px',
          marginBottom: '8px',
          fontSize: 10,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--text-muted)',
        }}
      >
        Relatorios
      </div>

      {/* Nav links */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <SidebarLink to="/meta-ads" icon="▶" label="Meta Ads" />
        <SidebarLink to="/financeiro" icon="$" label="Financeiro" />
      </nav>

      {/* Footer */}
      <div style={{ marginTop: 'auto', padding: '0 20px' }}>
        <div
          style={{
            height: 1,
            background: 'var(--border)',
            marginBottom: 16,
          }}
        />
        <div
          style={{
            fontSize: 11,
            color: 'var(--text-muted)',
          }}
        >
          Meta Marketing API
        </div>
      </div>
    </aside>
  );
}

function SidebarLink({
  to,
  icon,
  label,
}: {
  to: string;
  icon: string;
  label: string;
}) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '8px 20px',
        fontSize: 13,
        fontWeight: 500,
        color: isActive ? 'var(--text)' : 'var(--text-dim)',
        background: isActive ? 'var(--surface-alt)' : 'transparent',
        borderRight: isActive ? '2px solid var(--accent)' : '2px solid transparent',
        textDecoration: 'none',
        transition: 'all 0.15s ease',
      })}
    >
      <span style={{ fontSize: 12, width: 16, textAlign: 'center' }}>{icon}</span>
      {label}
    </NavLink>
  );
}
