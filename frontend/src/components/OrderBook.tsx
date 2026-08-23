import { useMemo } from 'react';
import { MARKET_STATS } from '../data/mockData';
import { TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { useOpenOrders, fromWeiNumber } from '../hooks/useOrders';
import { useRelativeTime } from '../hooks/useRelativeTime';

export function OrderBook() {
  const { data: openOrders = [], dataUpdatedAt } = useOpenOrders();
  const positive = MARKET_STATS.change24h >= 0;
  const relativeUpdated = useRelativeTime(dataUpdatedAt || Date.now());

  const { asks, bids, maxQty, spread } = useMemo(() => {
    const rows = openOrders.map(o => ({
      id: o._id,
      price: fromWeiNumber(o.price),
      qty: fromWeiNumber(o.amount),
      type: o.type,
    }));

    const asks = rows
      .filter(r => r.type === 'sell')
      .sort((a, b) => a.price - b.price)
      .map(r => ({ ...r, total: +(r.price * r.qty).toFixed(2) }));

    const bids = rows
      .filter(r => r.type === 'buy')
      .sort((a, b) => b.price - a.price)
      .map(r => ({ ...r, total: +(r.price * r.qty).toFixed(2) }));

    const maxQty = Math.max(1, ...asks.map(o => o.qty), ...bids.map(o => o.qty));
    const spread = asks.length && bids.length
      ? (asks[0].price - bids[0].price).toFixed(2)
      : '—';

    return { asks, bids, maxQty, spread };
  }, [openOrders]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Market stats strip */}
      <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
              <span className="label-sm">MARKET PRICE</span>
              <span style={{ fontSize: 10, color: 'var(--text-tertiary)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                <Clock size={9} /> {relativeUpdated}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
              <span className="metric-lg">₹{MARKET_STATS.price.toFixed(2)}</span>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>/kWh</span>
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '3px 7px',
              background: positive ? 'var(--green-dim)' : 'var(--negative-dim)',
              borderRadius: 3,
              fontSize: 11,
              fontWeight: 700,
              color: positive ? 'var(--green)' : 'var(--negative)',
            }}
          >
            {positive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {positive ? '+' : ''}{MARKET_STATS.change24h}%
          </div>
        </div>

        {/* Secondary stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px', marginTop: 10 }}>
          {[
            { label: 'Buy Volume', value: `${MARKET_STATS.buyVolume.toLocaleString()} kWh` },
            { label: 'Sell Volume', value: `${MARKET_STATS.sellVolume.toLocaleString()} kWh` },
            { label: 'Active Orders', value: MARKET_STATS.activeOrders },
            { label: '24H High', value: `₹${MARKET_STATS.high24h.toFixed(2)}` },
          ].map(({ label, value }) => (
            <div key={label}>
              <div className="label-sm" style={{ marginBottom: 1 }}>{label}</div>
              <div style={{ fontSize: 12, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: 'var(--text-primary)' }}>
                {value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Book */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {/* Header row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            padding: '6px 10px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <span className="label-sm">PRICE (₹)</span>
          <span className="label-sm" style={{ textAlign: 'right' }}>QTY (kWh)</span>
          <span className="label-sm" style={{ textAlign: 'right' }}>TOTAL</span>
        </div>

        {/* Asks (sells) */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: '4px 10px 2px' }}>
            <span className="label-sm" style={{ color: 'var(--negative)', letterSpacing: '0.1em' }}>ASKS</span>
          </div>
          {[...asks].reverse().map((ask, i) => (
            <div
              key={i}
              className="ob-row"
              style={{ gridTemplateColumns: '1fr 1fr 1fr', position: 'relative', overflow: 'hidden' }}
            >
              <div
                className="ob-bar ask"
                style={{ width: `${(ask.qty / maxQty) * 100}%` }}
              />
              <span style={{ fontSize: 12, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: 'var(--negative)', position: 'relative' }}>
                {ask.price.toFixed(2)}
              </span>
              <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums', textAlign: 'right', position: 'relative', color: 'var(--text-primary)' }}>
                {ask.qty}
              </span>
              <span style={{ fontSize: 11, fontVariantNumeric: 'tabular-nums', textAlign: 'right', position: 'relative', color: 'var(--text-secondary)' }}>
                {ask.total.toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        {/* Spread */}
        <div
          style={{
            padding: '6px 10px',
            background: 'var(--surface-2)',
            borderTop: '1px solid var(--border)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'var(--text-primary)' }}>
            ₹{MARKET_STATS.lastTrade.toFixed(2)} <span style={{ color: 'var(--text-tertiary)', fontWeight: 400 }}>LAST</span>
          </span>
          <span style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>
            Spread: ₹{spread}
          </span>
        </div>

        {/* Bids (buys) */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: '4px 10px 2px' }}>
            <span className="label-sm" style={{ color: 'var(--green)', letterSpacing: '0.1em' }}>BIDS</span>
          </div>
          {bids.map((bid, i) => (
            <div
              key={i}
              className="ob-row"
              style={{ gridTemplateColumns: '1fr 1fr 1fr', position: 'relative', overflow: 'hidden' }}
            >
              <div
                className="ob-bar bid"
                style={{ width: `${(bid.qty / maxQty) * 100}%` }}
              />
              <span style={{ fontSize: 12, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: 'var(--green)', position: 'relative' }}>
                {bid.price.toFixed(2)}
              </span>
              <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums', textAlign: 'right', position: 'relative', color: 'var(--text-primary)' }}>
                {bid.qty}
              </span>
              <span style={{ fontSize: 11, fontVariantNumeric: 'tabular-nums', textAlign: 'right', position: 'relative', color: 'var(--text-secondary)' }}>
                {bid.total.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
