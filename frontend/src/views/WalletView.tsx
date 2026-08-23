import { WalletPanel } from '../components/WalletPanel';
import { SettlementTimeline } from '../components/SettlementTimeline';

export function WalletView() {
  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Wallet */}
      <div style={{ width: 320, borderRight: '1px solid var(--border)', overflow: 'hidden' }}>
        <div style={{ padding: '8px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="label-sm">WALLET</span>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)' }} />
            <span style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 500 }}>MetaMask Connected</span>
          </div>
        </div>
        <div style={{ height: 'calc(100% - 33px)' }}>
          <WalletPanel />
        </div>
      </div>

      {/* Settlement Timeline */}
      <div style={{ width: 300, borderRight: '1px solid var(--border)', overflow: 'hidden' }}>
        <div style={{ padding: '8px 14px', borderBottom: '1px solid var(--border)' }}>
          <span className="label-sm">SETTLEMENT</span>
        </div>
        <div style={{ height: 'calc(100% - 33px)' }}>
          <SettlementTimeline />
        </div>
      </div>

      {/* Info panel */}
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        <div className="label-sm" style={{ marginBottom: 12 }}>BLOCKCHAIN INFRASTRUCTURE</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { label: 'Network', value: 'Polygon (MATIC)' },
            { label: 'Contract', value: 'EnergyMarket v2.1.4' },
            { label: 'Token Standard', value: 'ERC-20 (EKT)' },
            { label: 'Settlement', value: 'Automatic, on-chain' },
            { label: 'Escrow', value: 'Smart contract enforced' },
            { label: 'Average Confirmation', value: '2.4 seconds' },
          ].map(({ label, value }) => (
            <div
              key={label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '9px 12px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{value}</span>
            </div>
          ))}
        </div>

        <div className="label-sm" style={{ marginTop: 20, marginBottom: 8 }}>SECURITY</div>
        <div
          style={{
            padding: 12,
            background: 'var(--green-dim)',
            border: '1px solid rgba(88,122,90,0.3)',
            borderRadius: 'var(--radius-md)',
            fontSize: 11,
            color: 'var(--green)',
            lineHeight: 1.6,
          }}
        >
          All trades are settled via audited smart contracts. Funds are held in escrow until energy delivery is confirmed on-chain. No counterparty risk — the protocol enforces all settlements automatically.
        </div>
      </div>
    </div>
  );
}
