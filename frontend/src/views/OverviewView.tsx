import { Suspense } from 'react';
import { EnergyGrid3D } from '../components/3d/EnergyGrid3D';
import { OrderBook } from '../components/OrderBook';
import { TradePanel } from '../components/TradePanel';

export function OverviewView() {
  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Center: 3D Grid */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', borderRight: '1px solid var(--border)' }}>
        {/* Breadcrumb */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 10,
            padding: '8px 12px',
            background: 'rgba(244,242,237,0.9)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <span className="label-sm">ENERGY NETWORK</span>
            <span style={{ margin: '0 6px', color: 'var(--border-strong)' }}>·</span>
            <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Live P2P Grid — Chennai Region</span>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            {[
              { label: 'Nodes', value: '1,204' },
              { label: 'Active Flows', value: '84' },
              { label: 'Throughput', value: '4.21 MW' },
            ].map(({ label, value }) => (
              <div key={label} style={{ textAlign: 'right' }}>
                <div className="label-sm">{label}</div>
                <div style={{ fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ height: '100%', paddingTop: 40 }}>
          <Suspense fallback={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)', fontSize: 12 }}>
              Loading energy grid...
            </div>
          }>
            <EnergyGrid3D />
          </Suspense>
        </div>
      </div>

      {/* Right: Market info + Order Book */}
      <div style={{ width: 260, display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRight: '1px solid var(--border)' }}>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <OrderBook />
        </div>
      </div>

      {/* Far Right: Trade Panel */}
      <div style={{ width: 240, overflow: 'hidden' }}>
        <TradePanel />
      </div>
    </div>
  );
}
