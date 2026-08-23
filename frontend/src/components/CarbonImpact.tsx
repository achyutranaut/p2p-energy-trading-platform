import { CARBON } from '../data/mockData';
import {
  RadialBarChart, RadialBar, ResponsiveContainer
} from 'recharts';

const GRID_HISTORY = Array.from({ length: 12 }, (_, i) => ({
  month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i],
  renewable: 50 + i * 2.8 + (Math.random() - 0.5) * 5,
  grid: 50 - i * 2.8 + (Math.random() - 0.5) * 5,
}));

export function CarbonImpact() {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Header stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: '14px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div>
          <div className="label-sm" style={{ marginBottom: 3 }}>RENEWABLE TRADED</div>
          <div style={{ fontSize: 20, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{CARBON.renewable.toLocaleString()} kWh</div>
        </div>
        <div>
          <div className="label-sm" style={{ marginBottom: 3 }}>CO₂ AVOIDED</div>
          <div style={{ fontSize: 20, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'var(--green)' }}>{CARBON.co2Avoided} tonnes</div>
        </div>
      </div>

      {/* Main visualization */}
      <div style={{ flex: 1, display: 'flex', gap: 0, overflow: 'hidden' }}>
        {/* Radial gauge */}
        <div style={{ width: 180, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid var(--border)', padding: 16 }}>
          <div className="label-sm" style={{ marginBottom: 8 }}>RENEWABLE %</div>
          <div style={{ position: 'relative', width: 140, height: 140 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                cx="50%" cy="50%"
                innerRadius="70%" outerRadius="95%"
                startAngle={220} endAngle={-40}
                data={[
                  { value: 100, fill: 'var(--surface-3)' },
                  { value: CARBON.contribution, fill: 'var(--green)' },
                ]}
              >
                <RadialBar dataKey="value" cornerRadius={4} background={false} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'var(--green)' }}>
                {CARBON.contribution}%
              </div>
              <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-tertiary)', marginTop: 2 }}>
                Renewable
              </div>
            </div>
          </div>

          {/* Green Score */}
          <div style={{ marginTop: 12, textAlign: 'center' }}>
            <div className="label-sm" style={{ marginBottom: 4 }}>GREEN SCORE</div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 40,
                height: 40,
                background: 'var(--green-dim)',
                border: '1.5px solid var(--green)',
                borderRadius: 6,
                fontSize: 16,
                fontWeight: 800,
                color: 'var(--green)',
              }}
            >
              {CARBON.score}
            </div>
          </div>
        </div>

        {/* Monthly breakdown bar chart */}
        <div style={{ flex: 1, padding: '12px 16px', overflow: 'hidden' }}>
          <div className="label-sm" style={{ marginBottom: 8 }}>RENEWABLE MIX — 12 MONTHS</div>
          <div style={{ display: 'flex', gap: 4, height: 120, alignItems: 'flex-end' }}>
            {GRID_HISTORY.map(({ month, renewable }) => (
              <div key={month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                <div
                  style={{
                    width: '100%',
                    background: 'var(--surface-3)',
                    borderRadius: '2px 2px 0 0',
                    height: 100,
                    display: 'flex',
                    flexDirection: 'column-reverse',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: `${renewable}%`,
                      background: 'var(--green)',
                      opacity: 0.75,
                      borderRadius: '2px 2px 0 0',
                      transition: 'height 0.4s ease',
                    }}
                  />
                </div>
                <span style={{ fontSize: 8, color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase' }}>{month}</span>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            <LegendItem color="var(--green)" label="Renewable" />
            <LegendItem color="var(--surface-3)" label="Conventional Grid" />
          </div>

          {/* Impact metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
            {[
              { label: 'Equivalent Trees Planted', value: '231' },
              { label: 'Cars Off Road (Days)', value: '18.4' },
              { label: 'Homes Powered (24H)', value: '192' },
              { label: 'Coal Avoided (kg)', value: '924' },
            ].map(({ label, value }) => (
              <div
                key={label}
                style={{
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '7px 10px',
                }}
              >
                <div className="label-sm" style={{ marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: 15, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
      <span style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
    </div>
  );
}
