import { WALLET, WALLET_TXS } from '../data/mockData';
import { ArrowDownLeft, ArrowUpRight, Lock, ExternalLink } from 'lucide-react';

export function WalletPanel() {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Balance */}
      <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
        <div className="label-sm" style={{ marginBottom: 6 }}>ENERGY TOKEN BALANCE</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 2 }}>
          <span className="metric-xl">{WALLET.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>EKT</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
          ≈ ₹{WALLET.inrValue.toLocaleString('en-IN')}
        </div>

        {/* Available / Locked */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '8px 10px' }}>
            <div className="label-sm" style={{ marginBottom: 2 }}>AVAILABLE</div>
            <div style={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
              {WALLET.available.toLocaleString('en-IN', { minimumFractionDigits: 2 })} EKT
            </div>
          </div>
          <div style={{ background: 'var(--solar-dim)', border: '1px solid rgba(216,155,50,0.25)', borderRadius: 'var(--radius-md)', padding: '8px 10px' }}>
            <div className="label-sm" style={{ marginBottom: 2, color: 'var(--solar)' }}>ESCROW</div>
            <div style={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'var(--solar)' }}>
              {WALLET.escrow.toLocaleString('en-IN', { minimumFractionDigits: 2 })} EKT
            </div>
          </div>
        </div>

        {/* Balance bar */}
        <div style={{ marginTop: 10 }}>
          <div style={{ display: 'flex', height: 4, borderRadius: 2, overflow: 'hidden', background: 'var(--surface-3)' }}>
            <div
              style={{
                width: `${(WALLET.available / WALLET.balance) * 100}%`,
                background: 'var(--green)',
                transition: 'width 0.4s ease',
              }}
            />
            <div
              style={{
                width: `${(WALLET.escrow / WALLET.balance) * 100}%`,
                background: 'var(--solar)',
                transition: 'width 0.4s ease',
              }}
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, padding: '10px 12px', borderBottom: '1px solid var(--border)' }}>
        {[
          { label: 'Deposit', icon: ArrowDownLeft },
          { label: 'Withdraw', icon: ArrowUpRight },
          { label: 'Lock', icon: Lock },
        ].map(({ label, icon: Icon }) => (
          <button
            key={label}
            id={`wallet-${label.toLowerCase()}-btn`}
            className="btn btn-secondary btn-sm"
            style={{ flexDirection: 'column', gap: 3, padding: '8px 4px', height: 52 }}
          >
            <Icon size={14} />
            <span style={{ fontSize: 10 }}>{label}</span>
          </button>
        ))}
      </div>

      {/* Transactions */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div className="label-sm" style={{ padding: '8px 12px 4px' }}>RECENT TRANSACTIONS</div>
        {WALLET_TXS.map(tx => (
          <div
            key={tx.id}
            className="interactive"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 12px',
              borderBottom: '1px solid rgba(216,214,207,0.5)',
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: tx.type === 'received' ? 'var(--green-dim)' : tx.type === 'locked' ? 'var(--solar-dim)' : 'var(--negative-dim)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {tx.type === 'received'
                ? <ArrowDownLeft size={12} color="var(--green)" />
                : tx.type === 'locked'
                  ? <Lock size={12} color="var(--solar)" />
                  : <ArrowUpRight size={12} color="var(--negative)" />}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {tx.desc}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span className="mono" style={{ color: 'var(--text-tertiary)' }}>{tx.hash}</span>
                <ExternalLink size={9} color="var(--text-tertiary)" />
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                  color: tx.amount > 0 ? 'var(--green)' : 'var(--negative)',
                }}
              >
                {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(2)} EKT
              </div>
              <div style={{ fontSize: 9, color: 'var(--text-tertiary)' }}>{tx.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
