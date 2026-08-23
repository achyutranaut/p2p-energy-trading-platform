import {
  LayoutDashboard, Zap, BookOpen, Battery, ArrowLeftRight,
  TrendingUp, Users, Leaf, Wallet, BarChart3,
  Settings, HelpCircle, ChevronRight
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

type View =
  | 'overview' | 'marketplace' | 'orderbook' | 'myenergy'
  | 'trades' | 'forecast' | 'community' | 'carbon'
  | 'wallet' | 'analytics' | 'admin';

const NAV_ITEMS: { id: View; label: string; Icon: LucideIcon }[] = [
  { id: 'overview',     label: 'Overview',     Icon: LayoutDashboard },
  { id: 'marketplace',  label: 'Marketplace',  Icon: Zap },
  { id: 'orderbook',    label: 'Order Book',   Icon: BookOpen },
  { id: 'myenergy',     label: 'My Energy',    Icon: Battery },
  { id: 'trades',       label: 'Trades',       Icon: ArrowLeftRight },
  { id: 'forecast',     label: 'Forecast',     Icon: TrendingUp },
  { id: 'community',    label: 'Community',    Icon: Users },
  { id: 'carbon',       label: 'Carbon',       Icon: Leaf },
  { id: 'wallet',       label: 'Wallet',       Icon: Wallet },
  { id: 'analytics',    label: 'Analytics',    Icon: BarChart3 },
];

interface SidebarProps {
  activeView: View;
  onNavigate: (v: View) => void;
}

export function Sidebar({ activeView, onNavigate }: SidebarProps) {
  return (
    <aside
      style={{
        width: 216,
        flexShrink: 0,
        background: 'var(--surface)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: '16px 16px 12px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            background: 'var(--text-primary)',
            borderRadius: 5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 1L14 5V11L8 15L2 11V5L8 1Z" fill="var(--solar)" />
            <path d="M8 4L11 6V10L8 12L5 10V6L8 4Z" fill="var(--surface)" />
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--text-primary)' }}>
            GridX
          </div>
          <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
            Energy Exchange
          </div>
        </div>
      </div>

      {/* Nav Items */}
      <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto' }}>
        <div className="label-sm" style={{ padding: '8px 8px 4px' }}>Markets</div>
        {NAV_ITEMS.slice(0, 5).map(({ id, label, Icon }) => (
          <NavItem key={id} id={id} label={label} Icon={Icon} active={activeView === id} onClick={() => onNavigate(id)} />
        ))}

        <div className="label-sm" style={{ padding: '12px 8px 4px', marginTop: 4 }}>Portfolio</div>
        {NAV_ITEMS.slice(5).map(({ id, label, Icon }) => (
          <NavItem key={id} id={id} label={label} Icon={Icon} active={activeView === id} onClick={() => onNavigate(id)} />
        ))}

        <div className="label-sm" style={{ padding: '12px 8px 4px', marginTop: 4 }}>System</div>
        <NavItem id="admin" label="Admin" Icon={Settings} active={activeView === 'admin'} onClick={() => onNavigate('admin')} />
      </nav>

      {/* Bottom */}
      <div style={{ borderTop: '1px solid var(--border)', padding: '8px' }}>
        <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', gap: 10 }}>
          <Settings size={14} />
          <span style={{ fontSize: 13 }}>Settings</span>
        </button>
        <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', gap: 10 }}>
          <HelpCircle size={14} />
          <span style={{ fontSize: 13 }}>Help</span>
        </button>
        {/* Profile */}
        <div
          style={{
            marginTop: 4,
            padding: '8px',
            background: 'var(--surface-2)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'var(--solar-dim)',
              border: '1px solid var(--solar)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 600,
              color: 'var(--solar)',
            }}
          >
            AR
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Achyut Ranaut
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Pro Trader</div>
          </div>
          <ChevronRight size={12} color="var(--text-tertiary)" />
        </div>
      </div>
    </aside>
  );
}

function NavItem({
  id, label, Icon, active, onClick
}: { id: string; label: string; Icon: LucideIcon; active: boolean; onClick: () => void }) {
  return (
    <button
      id={`nav-${id}`}
      onClick={onClick}
      className="nav-item"
      style={{
        background: active ? 'var(--surface-2)' : 'transparent',
        color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
        width: '100%',
        border: 'none',
        textAlign: 'left',
      }}
    >
      <Icon size={14} strokeWidth={active ? 2.2 : 1.8} />
      <span>{label}</span>
      {active && (
        <div
          style={{
            marginLeft: 'auto',
            width: 3,
            height: 14,
            background: 'var(--solar)',
            borderRadius: 2,
          }}
        />
      )}
    </button>
  );
}
