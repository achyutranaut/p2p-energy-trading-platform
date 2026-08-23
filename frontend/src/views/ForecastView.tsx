import { EnergyForecast } from '../components/EnergyForecast';
import { AutomationRules } from '../components/AutomationRules';

export function ForecastView() {
  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Main forecast */}
      <div style={{ flex: 1, overflow: 'hidden', borderRight: '1px solid var(--border)' }}>
        <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div>
            <span className="label-sm">ENERGY FORECAST</span>
            <span style={{ marginLeft: 8, fontSize: 11, color: 'var(--text-secondary)' }}>ML-powered · Updated 3 min ago</span>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <span className="badge positive">Solar Outlook Good</span>
            <span className="badge warning">Peak Window 18:00–20:00</span>
          </div>
        </div>
        <div style={{ height: 'calc(100% - 41px)' }}>
          <EnergyForecast />
        </div>
      </div>

      {/* Right: Automation Rules */}
      <div style={{ width: 380, overflow: 'hidden' }}>
        <div style={{ padding: '8px 14px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          <span className="label-sm">SMART TRADING AUTOMATION</span>
        </div>
        <div style={{ height: 'calc(100% - 33px)' }}>
          <AutomationRules />
        </div>
      </div>
    </div>
  );
}
