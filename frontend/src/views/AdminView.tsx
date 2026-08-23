import { AdminMonitor } from '../components/AdminMonitor';

export function AdminView() {
  return (
    <div style={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '8px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, background: 'var(--surface)' }}>
        <span className="label-sm">ADMIN CONTROL CENTER</span>
        <div style={{ marginLeft: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
          <span className="status-dot healthy pulse" />
          <span style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 500 }}>All Systems Operational</span>
        </div>
        <div style={{ marginLeft: 'auto', padding: '2px 8px', background: 'var(--negative-dim)', border: '1px solid rgba(181,74,66,0.3)', borderRadius: 3, fontSize: 9, fontWeight: 700, color: 'var(--negative)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Admin Access
        </div>
      </div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <AdminMonitor />
      </div>
    </div>
  );
}
