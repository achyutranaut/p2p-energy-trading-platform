import { useState } from 'react';
import { AUTOMATION_RULES } from '../data/mockData';
import { Plus, ToggleRight, Pause, Trash2 } from 'lucide-react';

export function AutomationRules() {
  const [rules, setRules] = useState(AUTOMATION_RULES);
  const [showForm, setShowForm] = useState(false);

  const toggleRule = (id: string) => {
    setRules(prev =>
      prev.map(r => r.id === id ? { ...r, status: r.status === 'active' ? 'inactive' : 'active' } : r)
    );
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div>
          <div className="label-sm">AUTOMATION RULES</div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 1 }}>
            {rules.filter(r => r.status === 'active').length} active · {rules.length} total
          </div>
        </div>
        <button
          id="add-rule-btn"
          className="btn btn-secondary btn-sm"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={12} />
          New Rule
        </button>
      </div>

      {/* New Rule Form */}
      {showForm && (
        <div
          className="animate-fade-in"
          style={{ borderBottom: '1px solid var(--border)', padding: 14, background: 'var(--surface-2)' }}
        >
          <div className="label-sm" style={{ marginBottom: 10 }}>SELL AUTOMATION RULE</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <ConditionRow label="IF" value="Surplus > 3 kWh" />
            <ConditionRow label="AND" value="Market price > ₹7.50/kWh" />
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="label-sm" style={{ color: 'var(--green)' }}>THEN</div>
              <ConditionRow label="Sell" value="80% of surplus" />
              <ConditionRow label="Min Price" value="₹7.50/kWh" />
              <ConditionRow label="Settlement" value="Automatic" />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            <button
              id="enable-rule-btn"
              className="btn btn-buy btn-sm"
              style={{ flex: 1 }}
              onClick={() => {
                setRules(prev => [...prev, {
                  id: `R-0${prev.length + 1}`,
                  name: 'New Sell Rule',
                  type: 'sell',
                  condition: 'Surplus > 3 kWh AND Price > ₹7.50',
                  action: 'Sell 80% surplus @ min ₹7.50',
                  status: 'active',
                }]);
                setShowForm(false);
              }}
            >
              Enable Rule
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Rules table */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <table className="data-table" style={{ tableLayout: 'fixed' }}>
          <colgroup>
            <col style={{ width: 90 }} />
            <col />
            <col />
            <col style={{ width: 70 }} />
            <col style={{ width: 60 }} />
          </colgroup>
          <thead>
            <tr>
              <th>Rule</th>
              <th>Condition</th>
              <th>Action</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rules.map(rule => (
              <tr key={rule.id}>
                <td>
                  <div style={{ fontWeight: 600, fontSize: 11 }}>{rule.name}</div>
                  <div
                    style={{
                      display: 'inline-block',
                      marginTop: 2,
                      padding: '1px 5px',
                      background: rule.type === 'sell' ? 'var(--solar-dim)' : 'var(--green-dim)',
                      color: rule.type === 'sell' ? 'var(--solar)' : 'var(--green)',
                      borderRadius: 2,
                      fontSize: 9,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {rule.type}
                  </div>
                </td>
                <td style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{rule.condition}</td>
                <td style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{rule.action}</td>
                <td>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '2px 6px',
                      background: rule.status === 'active' ? 'var(--green-dim)' : 'var(--neutral-dim)',
                      color: rule.status === 'active' ? 'var(--green)' : 'var(--neutral)',
                      borderRadius: 2,
                      fontSize: 9,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {rule.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 2 }}>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: 4 }}
                      title={rule.status === 'active' ? 'Pause' : 'Enable'}
                      onClick={() => toggleRule(rule.id)}
                    >
                      {rule.status === 'active' ? <Pause size={11} /> : <ToggleRight size={11} />}
                    </button>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: 4, color: 'var(--negative)' }}
                      title="Delete rule"
                      onClick={() => setRules(prev => prev.filter(r => r.id !== rule.id))}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ConditionRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span
        style={{
          width: 42,
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--text-tertiary)',
          flexShrink: 0,
        }}
      >
        {label}
      </span>
      <div
        style={{
          flex: 1,
          padding: '5px 8px',
          background: 'var(--surface)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-sm)',
          fontSize: 11,
          fontWeight: 500,
          color: 'var(--text-primary)',
        }}
      >
        {value}
      </div>
    </div>
  );
}
