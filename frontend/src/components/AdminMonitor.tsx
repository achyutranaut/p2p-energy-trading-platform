import { ADMIN_STATS } from '../data/mockData';
import { AlertTriangle, CheckCircle, RefreshCw, Database, Cpu, Zap } from 'lucide-react';

const ALERTS = [
  { id: 'A-001', level: 'warning', message: '2 settlements pending confirmation > 3 min', time: '18:39:44' },
  { id: 'A-002', level: 'info',    message: 'Matching engine throughput: 1,240 orders/sec', time: '18:35:00' },
  { id: 'A-003', level: 'info',    message: 'Block sync complete: #18,442,891', time: '18:30:18' },
];

export function AdminMonitor() {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 0, overflow: 'auto' }}>
      {/* Top KPI grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: 'var(--border)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {[
          { label: 'Network Health',    value: `${ADMIN_STATS.networkHealth}%`, color: 'var(--green)' },
          { label: 'Active Users',      value: ADMIN_STATS.activeUsers.toLocaleString(), color: 'var(--text-primary)' },
          { label: 'Total Traded',      value: ADMIN_STATS.totalTraded, color: 'var(--text-primary)' },
          { label: 'TX Volume',         value: ADMIN_STATS.txVolume, color: 'var(--solar)' },
          { label: 'Open Orders',       value: ADMIN_STATS.openOrders, color: 'var(--text-primary)' },
          { label: 'Failed Settlements',value: ADMIN_STATS.failedSettlements, color: 'var(--negative)' },
          { label: 'Contract Status',   value: ADMIN_STATS.contractStatus, color: 'var(--green)' },
          { label: 'Treasury',          value: ADMIN_STATS.treasury, color: 'var(--text-primary)' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: 'var(--surface)', padding: '10px 12px' }}>
            <div className="label-sm" style={{ marginBottom: 3 }}>{label}</div>
            <div style={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* System health */}
      <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div className="label-sm" style={{ marginBottom: 8 }}>SYSTEM HEALTH</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {[
            { label: 'MongoDB', status: ADMIN_STATS.mongoStatus, icon: Database },
            { label: 'Redis',   status: ADMIN_STATS.redisStatus, icon: Database },
            { label: 'Matching Engine', status: ADMIN_STATS.matchingEngine, icon: Cpu },
            { label: 'Blockchain Sync', status: 'Synced', icon: RefreshCw },
          ].map(({ label, status, icon: Icon }) => (
            <div
              key={label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '7px 10px',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <Icon size={12} color="var(--text-tertiary)" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary)' }}>{label}</div>
                <div style={{ fontSize: 9, color: 'var(--green)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{status}</div>
              </div>
              <CheckCircle size={12} color="var(--green)" />
            </div>
          ))}
        </div>
      </div>

      {/* Block sync */}
      <div style={{ padding: '8px 14px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="label-sm">BLOCKCHAIN</div>
          <span className="mono" style={{ color: 'var(--text-secondary)', fontSize: 10 }}>{ADMIN_STATS.blockSync}</span>
        </div>
        <div style={{ marginTop: 6, height: 3, background: 'var(--surface-3)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: '100%', background: 'var(--green)' }} />
        </div>
      </div>

      {/* Smart contract status */}
      <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div className="label-sm" style={{ marginBottom: 6 }}>SMART CONTRACTS</div>
        {[
          { name: 'EnergyMarket.sol',  address: '0xabc1...2f3d', status: 'Operational' },
          { name: 'Escrow.sol',        address: '0x91f2...aa4b', status: 'Operational' },
          { name: 'EKToken.sol',       address: '0x3b4c...11de', status: 'Operational' },
          { name: 'Settlement.sol',    address: '0xf4a1...cd99', status: 'Paused' },
        ].map(({ name, address, status }) => (
          <div key={name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid rgba(216,214,207,0.4)' }}>
            <div>
              <span style={{ fontSize: 11, fontWeight: 600 }}>{name}</span>
              <span className="mono" style={{ marginLeft: 6, color: 'var(--text-tertiary)', fontSize: 10 }}>{address}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {status === 'Operational'
                ? <CheckCircle size={11} color="var(--green)" />
                : <Zap size={11} color="var(--solar)" />}
              <span style={{ fontSize: 10, fontWeight: 600, color: status === 'Operational' ? 'var(--green)' : 'var(--solar)' }}>{status}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Alerts */}
      <div style={{ flex: 1, overflow: 'auto', padding: '10px 14px' }}>
        <div className="label-sm" style={{ marginBottom: 6 }}>SYSTEM ALERTS</div>
        {ALERTS.map(alert => (
          <div
            key={alert.id}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
              padding: '8px 0',
              borderBottom: '1px solid rgba(216,214,207,0.4)',
            }}
          >
            {alert.level === 'warning'
              ? <AlertTriangle size={13} color="var(--solar)" style={{ flexShrink: 0, marginTop: 1 }} />
              : <CheckCircle size={13} color="var(--green)" style={{ flexShrink: 0, marginTop: 1 }} />}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--text-primary)' }}>{alert.message}</div>
              <div style={{ fontSize: 9, color: 'var(--text-tertiary)', marginTop: 1 }}>{alert.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
