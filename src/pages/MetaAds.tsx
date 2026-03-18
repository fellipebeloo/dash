import { useState } from 'react';
import type { TimeWindow } from '../types';
import { useAccount } from '../context/AccountContext';
import { useMetaAdsData } from '../hooks/useMetaAdsData';
import TimeWindowPicker from '../components/TimeWindowPicker';
import KPICards from '../components/KPICards';
import SpendChart from '../components/SpendChart';
import CampaignTable from '../components/CampaignTable';
import AdTable from '../components/AdTable';

export default function MetaAds() {
  const [window, setWindow] = useState<TimeWindow>('30d');
  const { selectedAccount } = useAccount();
  const { kpis, timeseries, campaigns, ads, loading } = useMetaAdsData(
    window,
    selectedAccount?.accountId || ''
  );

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
          <span
            className="dot-pulse"
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: 'var(--green)',
            }}
          />
          {selectedAccount?.name || 'Conta Meta Ads'}
        </div>

        <h1
          style={{
            fontSize: 24,
            fontWeight: 700,
            margin: '0 0 4px',
          }}
        >
          Meta Ads
        </h1>
        <p
          style={{
            fontSize: 13,
            color: 'var(--text-dim)',
            margin: 0,
          }}
        >
          Relatorio geral da conta
        </p>
      </div>

      {/* Time picker */}
      <div className="fade-up fade-up-2">
        <TimeWindowPicker value={window} onChange={setWindow} />
      </div>

      {/* KPIs */}
      <KPICards data={kpis} loading={loading} />

      {/* Chart */}
      <SpendChart data={timeseries} loading={loading} />

      {/* Tables */}
      <CampaignTable data={campaigns} loading={loading} />
      <AdTable data={ads} loading={loading} />
    </div>
  );
}
