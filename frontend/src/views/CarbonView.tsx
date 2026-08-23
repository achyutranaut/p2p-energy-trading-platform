import { CarbonImpact } from '../components/CarbonImpact';
import { CommunityMap } from '../components/CommunityMap';

export function CarbonView() {
  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      <div style={{ flex: 1, borderRight: '1px solid var(--border)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <span className="label-sm">CARBON IMPACT</span>
          <span style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>This Month · Aug 2026</span>
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <CarbonImpact />
        </div>
      </div>
      <div style={{ width: 360, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '8px 14px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          <span className="label-sm">COMMUNITY & REPUTATION</span>
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <CommunityMap />
        </div>
      </div>
    </div>
  );
}
