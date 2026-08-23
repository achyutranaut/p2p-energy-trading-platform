import { COMMUNITY, REPUTATION } from '../data/mockData';
import { Users, LogIn, LogOut } from 'lucide-react';

const COMMUNITIES = [
  { ...COMMUNITY, id: 'C-001', joined: true },
  { id: 'C-002', name: 'Bangalore Wind Collective', households: 284, generated: 48.2, traded: 36.8, saved: 420000, renewableRatio: 91, joined: false },
  { id: 'C-003', name: 'Mumbai Coastal Grid', households: 612, generated: 124.7, traded: 98.1, saved: 1100000, renewableRatio: 68, joined: false },
];

export function CommunityMap() {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Communities list */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div className="label-sm" style={{ padding: '10px 14px 6px' }}>YOUR COMMUNITIES</div>

        {COMMUNITIES.map(community => (
          <div
            key={community.id}
            style={{
              margin: '0 10px 10px',
              background: community.joined ? 'var(--surface)' : 'var(--surface-2)',
              border: `1px solid ${community.joined ? 'var(--border-strong)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-lg)',
              padding: 12,
              transition: 'box-shadow 0.15s ease',
              cursor: 'pointer',
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{community.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                  <Users size={10} color="var(--text-tertiary)" />
                  <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{community.households} households</span>
                  {community.joined && (
                    <span
                      style={{
                        marginLeft: 4,
                        padding: '1px 5px',
                        background: 'var(--green-dim)',
                        color: 'var(--green)',
                        borderRadius: 2,
                        fontSize: 8,
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                      }}
                    >
                      Joined
                    </span>
                  )}
                </div>
              </div>
              <button
                id={`community-${community.id}-btn`}
                className={`btn ${community.joined ? 'btn-secondary' : 'btn-primary'} btn-sm`}
                style={{ padding: '4px 10px', gap: 4 }}
              >
                {community.joined ? <><LogOut size={11} />Leave</> : <><LogIn size={11} />Join</>}
              </button>
            </div>

            {/* Stats grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
              {[
                { label: 'Generated', value: `${community.generated} MWh` },
                { label: 'Traded', value: `${community.traded} MWh` },
                { label: 'Saved', value: `₹${(community.saved / 100000).toFixed(1)}L` },
                { label: 'Renewable', value: `${community.renewableRatio}%` },
              ].map(({ label, value }) => (
                <div key={label} style={{ textAlign: 'center' }}>
                  <div className="label-sm" style={{ marginBottom: 1 }}>{label}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'var(--text-primary)' }}>
                    {value}
                  </div>
                </div>
              ))}
            </div>

            {/* Renewable bar */}
            <div style={{ marginTop: 8 }}>
              <div style={{ height: 3, background: 'var(--surface-3)', borderRadius: 2, overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${community.renewableRatio}%`,
                    background: 'var(--green)',
                    borderRadius: 2,
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Trader Reputation */}
      <div style={{ borderTop: '1px solid var(--border)', padding: 14, flexShrink: 0 }}>
        <div className="label-sm" style={{ marginBottom: 10 }}>TRADER RELIABILITY</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 28, fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              {REPUTATION.reliability}%
            </div>
            <div style={{ height: 3, width: 80, background: 'var(--surface-3)', borderRadius: 2, marginTop: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${REPUTATION.reliability}%`, background: 'var(--green)', borderRadius: 2 }} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 20px', flex: 1 }}>
            {[
              { label: 'Completed', value: REPUTATION.completed },
              { label: 'Cancel Rate', value: `${REPUTATION.cancelRate}%` },
              { label: 'Avg Settlement', value: `${REPUTATION.avgSettlement}s` },
              { label: 'Disputes', value: REPUTATION.disputes },
              { label: 'Delivered', value: `${REPUTATION.delivered} MWh` },
            ].map(({ label, value }) => (
              <div key={label}>
                <div className="label-sm" style={{ marginBottom: 0 }}>{label}</div>
                <div style={{ fontSize: 12, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: 'var(--text-primary)' }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
