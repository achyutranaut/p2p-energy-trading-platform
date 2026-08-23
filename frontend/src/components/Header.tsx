import { Bell, Wifi } from 'lucide-react';
import { MARKET_STATS } from '../data/mockData';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { ThemeToggle } from './ThemeToggle';
import { SystemHealthWidget } from './SystemHealthWidget';
import { useLiveClock } from '../hooks/useLiveClock';

function WalletButton() {
  return (
    <ConnectButton.Custom>
      {({ account, chain, openAccountModal, openConnectModal, mounted }) => {
        const connected = mounted && account && chain;
        return (
          <button
            onClick={connected ? openAccountModal : openConnectModal}
            className="btn btn-ghost btn-sm"
          >
            {connected
              ? `${account.address.slice(0, 6)}...${account.address.slice(-4)}`
              : 'Connect Wallet'}
          </button>
        );
      }}
    </ConnectButton.Custom>
  );
}

export function Header() {
  const positive = MARKET_STATS.change24h >= 0;
  const now = useLiveClock(1000);

  const formattedTime = new Date(now).toLocaleTimeString('en-IN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <header
      style={{
        height: 48,
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: 12,
        flexShrink: 0,
      }}
    >
      {/* Market Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span className="status-dot healthy pulse" />
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
          Market Open
        </span>
      </div>

      <div style={{ width: 1, height: 16, background: 'var(--border)' }} />

      {/* Price ticker */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span className="label-sm">SPOT</span>
        <span style={{ fontVariantNumeric: 'tabular-nums', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
          ₹{MARKET_STATS.price.toFixed(2)}/kWh
        </span>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: positive ? 'var(--green)' : 'var(--negative)',
          }}
        >
          {positive ? '+' : ''}{MARKET_STATS.change24h}%
        </span>
      </div>

      <div style={{ flex: 1 }} />

      {/* Diagnostics / System Health Live Widget */}
      <SystemHealthWidget />

      <div style={{ width: 1, height: 16, background: 'var(--border)' }} />

      {/* Network Nodes */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Wifi size={12} color="var(--green)" />
        <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500 }}>
          1,204 Nodes
        </span>
      </div>

      <div style={{ width: 1, height: 16, background: 'var(--border)' }} />

      {/* Theme Toggle (Light / Dark) */}
      <ThemeToggle />

      {/* Wallet */}
      <WalletButton />

      {/* Notifications */}
      <button
        id="notifications-btn"
        className="btn btn-ghost btn-sm"
        style={{ padding: 6, position: 'relative' }}
      >
        <Bell size={14} />
        <span
          style={{
            position: 'absolute',
            top: 4,
            right: 4,
            width: 5,
            height: 5,
            background: 'var(--solar)',
            borderRadius: '50%',
          }}
        />
      </button>

      {/* Live Second-by-Second Timestamp */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          padding: '3px 8px',
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
          borderRadius: 3,
        }}
      >
        <span className="mono" style={{ color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
          {formattedTime}
        </span>
        <span className="label-sm">IST</span>
      </div>
    </header>
  );
}