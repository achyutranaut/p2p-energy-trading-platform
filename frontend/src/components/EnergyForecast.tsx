import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from 'recharts';
import { FORECAST_DATA_24H } from '../data/mockData';

const WINDOWS = ['1H', '6H', '24H', '7D', '30D'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border-strong)',
        borderRadius: 'var(--radius-md)',
        padding: '8px 12px',
        fontSize: 11,
        boxShadow: 'var(--shadow-md)',
      }}
    >
      <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, color: p.color, marginTop: 2 }}>
          <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>{p.name}</span>
          <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
            {p.name === 'Price' ? `₹${p.value.toFixed(2)}` : `${p.value.toFixed(2)} kWh`}
          </span>
        </div>
      ))}
    </div>
  );
};

export function EnergyForecast() {
  const [activeWindow, setActiveWindow] = useState('24H');
  const [visibleLines, setVisibleLines] = useState({
    generation: true,
    consumption: true,
    predGeneration: true,
    price: false,
  });

  const data = FORECAST_DATA_24H;
  const current = data[new Date().getHours()];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Stats strip */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '12px 16px', gap: 12, borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <Stat label="CURRENT GENERATION" value={`${current?.generation.toFixed(2) ?? '—'} kWh`} />
        <Stat label="PREDICTED NEXT HOUR" value={`${data[(new Date().getHours() + 1) % 24]?.predGeneration.toFixed(2) ?? '—'} kWh`} accent />
        <Stat label="PREDICTED SURPLUS" value={`${Math.max(0, (current?.predGeneration ?? 0) - (current?.predConsumption ?? 0)).toFixed(2)} kWh`} />
      </div>

      {/* Time window */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Generation vs Consumption
        </span>
        <div style={{ display: 'flex', gap: 2, background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 2 }}>
          {WINDOWS.map(w => (
            <button
              key={w}
              id={`forecast-window-${w}`}
              onClick={() => setActiveWindow(w)}
              style={{
                padding: '3px 8px',
                border: 'none',
                borderRadius: 3,
                fontSize: 11,
                fontWeight: 600,
                fontFamily: 'inherit',
                cursor: 'pointer',
                background: activeWindow === w ? 'var(--surface)' : 'transparent',
                color: activeWindow === w ? 'var(--text-primary)' : 'var(--text-secondary)',
                boxShadow: activeWindow === w ? 'var(--shadow-xs)' : 'none',
                transition: 'all 0.1s ease',
              }}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div style={{ flex: 1, padding: '12px 0 8px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 4, right: 20, bottom: 0, left: -10 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }}
              tickLine={false}
              axisLine={{ stroke: 'var(--border)' }}
              interval={3}
            />
            <YAxis
              tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <Tooltip content={<CustomTooltip />} />
            {visibleLines.generation && (
              <Line
                type="monotone"
                dataKey="generation"
                name="Generation"
                stroke="var(--solar)"
                strokeWidth={1.5}
                dot={false}
                activeDot={{ r: 3, fill: 'var(--solar)' }}
              />
            )}
            {visibleLines.consumption && (
              <Line
                type="monotone"
                dataKey="consumption"
                name="Consumption"
                stroke="var(--negative)"
                strokeWidth={1.5}
                dot={false}
                activeDot={{ r: 3, fill: 'var(--negative)' }}
              />
            )}
            {visibleLines.predGeneration && (
              <Line
                type="monotone"
                dataKey="predGeneration"
                name="Pred. Generation"
                stroke="var(--solar)"
                strokeWidth={1}
                strokeDasharray="4 3"
                dot={false}
                opacity={0.6}
              />
            )}
            {visibleLines.price && (
              <Line
                type="monotone"
                dataKey="price"
                name="Price"
                stroke="var(--text-secondary)"
                strokeWidth={1}
                dot={false}
                yAxisId="right"
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Legend toggles */}
      <div style={{ display: 'flex', gap: 12, padding: '0 16px 12px', flexShrink: 0 }}>
        {[
          { key: 'generation',    label: 'Generation',       color: 'var(--solar)',    dash: false },
          { key: 'consumption',   label: 'Consumption',      color: 'var(--negative)', dash: false },
          { key: 'predGeneration',label: 'Pred. Generation', color: 'var(--solar)',    dash: true  },
          { key: 'price',         label: 'Price',            color: 'var(--neutral)',  dash: false },
        ].map(({ key, label, color, dash }) => (
          <button
            key={key}
            id={`forecast-toggle-${key}`}
            onClick={() => setVisibleLines(v => ({ ...v, [key]: !v[key as keyof typeof v] }))}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              fontFamily: 'inherit',
              opacity: visibleLines[key as keyof typeof visibleLines] ? 1 : 0.4,
              transition: 'opacity 0.12s ease',
            }}
          >
            <svg width="16" height="8" viewBox="0 0 16 8">
              <line
                x1="0" y1="4" x2="16" y2="4"
                stroke={color}
                strokeWidth="1.5"
                strokeDasharray={dash ? '4 3' : undefined}
              />
            </svg>
            <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <div className="label-sm" style={{ marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: accent ? 'var(--solar)' : 'var(--text-primary)' }}>
        {value}
      </div>
    </div>
  );
}
