import { Suspense } from 'react';
import { EnergyGrid3D } from '../components/3d/EnergyGrid3D';
import { OrderBook } from '../components/OrderBook';
import { TradePanel } from '../components/TradePanel';
import { RECENT_TRADES } from '../data/mockData';

export function MarketplaceView() {

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Left: Order Book */}
      <div style={{ width: 280, borderRight: '1px solid var(--border)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          <span className="label-sm">ORDER BOOK</span>
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <OrderBook />
        </div>
      </div>

      {/* Center: 3D grid + trade history */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border)', overflow: 'hidden' }}>
        {/* 3D grid */}
        <div style={{ flex: 1, position: 'relative' }}>
          <Suspense fallback={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: 12, color: 'var(--text-secondary)' }}>
              Loading network...
            </div>
          }>
            <EnergyGrid3D />
          </Suspense>
        </div>

        {/* Trade History strip */}
        <div style={{ borderTop: '1px solid var(--border)', flexShrink: 0 }}>
          <div style={{ padding: '6px 12px 2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="label-sm">RECENT TRADES</span>
            <span className="label-sm" style={{ color: 'var(--green)' }}>LIVE</span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Price (₹)</th>
                <th>Qty (kWh)</th>
                <th>Side</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {RECENT_TRADES.map(trade => (
                <tr key={trade.id}>
                  <td className="mono">{trade.id}</td>
                  <td style={{ fontWeight: 700, color: trade.side === 'buy' ? 'var(--green)' : 'var(--negative)' }}>
                    {trade.price.toFixed(2)}
                  </td>
                  <td>{trade.qty}</td>
                  <td>
                    <span style={{
                      padding: '1px 5px',
                      background: trade.side === 'buy' ? 'var(--green-dim)' : 'var(--negative-dim)',
                      color: trade.side === 'buy' ? 'var(--green)' : 'var(--negative)',
                      borderRadius: 2,
                      fontSize: 9,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                    }}>
                      {trade.side}
                    </span>
                  </td>
                  <td className="mono" style={{ color: 'var(--text-tertiary)' }}>{trade.time}</td>
                  <td>
                    <span style={{
                      padding: '1px 5px',
                      background: trade.status === 'settled' ? 'var(--green-dim)' : 'var(--solar-dim)',
                      color: trade.status === 'settled' ? 'var(--green)' : 'var(--solar)',
                      borderRadius: 2,
                      fontSize: 9,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                    }}>
                      {trade.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right: Trade Panel */}
      <div style={{ width: 260, overflow: 'hidden' }}>
        <TradePanel defaultSide="buy" />
      </div>
    </div>
  );
}
