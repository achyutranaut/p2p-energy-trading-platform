import {
  AreaChart, Area,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { FORECAST_DATA_24H } from '../data/mockData';
import { Battery, Sun, ArrowRight } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-md)', padding: '8px 12px', fontSize: 11, boxShadow: 'var(--shadow-md)' }}>
      <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 2 }}>
          <span style={{ color: 'var(--text-secondary)' }}>{p.name}</span>
          <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: p.color }}>{p.value.toFixed(2)} kWh</span>
        </div>
      ))}
    </div>
  );
};

export function MyEnergyView() {
  const current = FORECAST_DATA_24H[new Date().getHours()];
  const generation = current?.generation ?? 6.4;
  const consumption = current?.consumption ?? 2.1;
  const exported = 1.3;
  const surplus = Math.max(0, generation - consumption - exported);
  const batteryLevel = 75;

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Left: Energy flow status */}
      <div style={{ width: 320, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          <span className="label-sm">REAL-TIME ENERGY STATUS</span>
        </div>

        {/* Flow visualization */}
        <div style={{ flex: 1, padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 0, overflowY: 'auto' }}>

          {/* Solar generation */}
          <FlowNode
            icon={<Sun size={16} color="var(--solar)" />}
            label="SOLAR GENERATION"
            value={`${generation.toFixed(1)} kW`}
            color="var(--solar)"
            sub="Peak output · 1PM–3PM"
          />

          <FlowArrow label={`${(generation - consumption).toFixed(1)} kW distributed`} />

          {/* Distribution block */}
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 12, margin: '0 0 0 0' }}>
            <div className="label-sm" style={{ marginBottom: 8 }}>ENERGY DISTRIBUTION</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <DistRow label="Home Consumption" value={consumption.toFixed(1)} unit="kW" color="var(--text-secondary)" />
              <DistRow label="Battery Charging" value={surplus.toFixed(1)} unit="kW" color="var(--green)" />
              <DistRow label="Exported to Grid" value={exported.toFixed(1)} unit="kW" color="var(--solar)" />
            </div>
          </div>

          <FlowArrow label="Battery + Export" />

          {/* Battery */}
          <FlowNode
            icon={<Battery size={16} color="var(--green)" />}
            label="BATTERY STORAGE"
            value={`${batteryLevel}%`}
            color="var(--green)"
            sub="Charging · Est. full in 2h 15m"
            progress={batteryLevel}
          />

          {/* Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 16 }}>
            {[
              { label: 'Energy Sold Today', value: '₹12.40', note: '+14% vs yesterday' },
              { label: 'Solar Hours Left', value: '3h 22m', note: 'Until sunset' },
              { label: 'Daily Revenue', value: '₹84.20', note: '18.2 kWh exported' },
              { label: 'Grid Dependency', value: '8%', note: '↓ from 42% last month' },
            ].map(({ label, value, note }) => (
              <div key={label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '8px 10px' }}>
                <div className="label-sm" style={{ marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: 16, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
                <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 1 }}>{note}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Chart */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="label-sm">DAILY ENERGY BALANCE — 24 HOURS</span>
          <div style={{ display: 'flex', gap: 10 }}>
            <LegendDot color="var(--solar)" label="Generation" />
            <LegendDot color="var(--negative)" label="Consumption" />
          </div>
        </div>

        <div style={{ flex: 1, padding: '16px 8px 8px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={FORECAST_DATA_24H} margin={{ top: 4, right: 20, bottom: 0, left: -10 }}>
              <defs>
                <linearGradient id="genGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--solar)" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="var(--solar)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="conGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--negative)" stopOpacity={0.1} />
                  <stop offset="100%" stopColor="var(--negative)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" vertical={false} />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }} tickLine={false} axisLine={{ stroke: 'var(--border)' }} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }} tickLine={false} axisLine={false} width={36} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="generation" name="Generation" stroke="var(--solar)" strokeWidth={1.5} fill="url(#genGrad)" dot={false} />
              <Area type="monotone" dataKey="consumption" name="Consumption" stroke="var(--negative)" strokeWidth={1.5} fill="url(#conGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function FlowNode({ icon, label, value, color, sub, progress }: { icon: React.ReactNode; label: string; value: string; color: string; sub: string; progress?: number }) {
  return (
    <div style={{ background: 'var(--surface)', border: `1px solid var(--border)`, borderRadius: 'var(--radius-lg)', padding: '10px 12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <div style={{ width: 28, height: 28, background: `${color}15`, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {icon}
        </div>
        <div style={{ flex: 1 }}>
          <div className="label-sm">{label}</div>
          <div style={{ fontSize: 16, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color }}>{value}</div>
        </div>
      </div>
      <div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>{sub}</div>
      {progress !== undefined && (
        <div style={{ marginTop: 6, height: 3, background: 'var(--surface-3)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: color, borderRadius: 2, transition: 'width 0.4s ease' }} />
        </div>
      )}
    </div>
  );
}

function FlowArrow({ label }: { label: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4px 0', gap: 2 }}>
      <div style={{ width: 1, height: 8, background: 'var(--border-strong)' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <ArrowRight size={10} color="var(--text-tertiary)" />
        <span style={{ fontSize: 9, color: 'var(--text-tertiary)', fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ width: 1, height: 8, background: 'var(--border-strong)' }} />
    </div>
  );
}

function DistRow({ label, value, unit, color }: { label: string; value: string; unit: string; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ width: 3, height: 12, background: color, borderRadius: 1 }} />
        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{label}</span>
      </div>
      <span style={{ fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color }}>{value} {unit}</span>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <div style={{ width: 12, height: 2, background: color, borderRadius: 1 }} />
      <span style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
    </div>
  );
}
