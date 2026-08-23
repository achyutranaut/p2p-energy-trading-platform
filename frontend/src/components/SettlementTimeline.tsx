import { useState, useEffect } from 'react';
import { SETTLEMENT_STEPS } from '../data/mockData';
import { ChevronDown, ChevronUp, ExternalLink, CheckCircle2, Loader2 } from 'lucide-react';

const TX = {
  hash:   '0xf3a144cc7408b86ff55ee2c2c2b12cfe13dd0a1b42aa8b0149a4e2f73c9b291',
  block:  '18,442,889',
  gas:    '94,780',
  amount: '84 EKT',
  ts:     '2026-08-17 18:40:18 IST',
};

export function SettlementTimeline() {
  const [expanded, setExpanded] = useState(false);
  const [confirmations, setConfirmations] = useState(3);

  useEffect(() => {
    // Dynamic confirmation tracker simulation
    if (confirmations < 5) {
      const timer = setTimeout(() => {
        setConfirmations(c => Math.min(5, c + 1));
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [confirmations]);

  const isConfirmed = confirmations >= 5;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div className="label-sm">SETTLEMENT STATUS</div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 1 }}>Order #A-441</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {!isConfirmed ? (
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 7px',
              background: 'var(--solar-dim)',
              border: '1px solid rgba(216, 155, 50, 0.3)',
              borderRadius: 'var(--radius-sm)',
              fontSize: 10,
              fontWeight: 700,
              color: 'var(--solar)',
            }}>
              <Loader2 size={10} className="animate-spin" />
              CONFIRMING ({confirmations}/5)
            </span>
          ) : (
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 7px',
              background: 'var(--green-dim)',
              border: '1px solid rgba(88, 122, 90, 0.3)',
              borderRadius: 'var(--radius-sm)',
              fontSize: 10,
              fontWeight: 700,
              color: 'var(--green)',
            }}>
              <CheckCircle2 size={10} />
              CONFIRMED (5/5)
            </span>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
        {SETTLEMENT_STEPS.map((step, i) => (
          <div key={step.label} className="timeline-step" style={{ marginBottom: i < SETTLEMENT_STEPS.length - 1 ? 0 : 0 }}>
            {/* Left column: dot + line */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
              <div
                className={`timeline-dot ${step.status}`}
                style={{
                  animation: step.status === 'pending' ? 'pulse-dot 2s ease infinite' : 'none',
                }}
              />
              {i < SETTLEMENT_STEPS.length - 1 && (
                <div
                  style={{
                    width: 1,
                    height: 28,
                    background: step.status === 'complete' ? 'var(--green)' : 'var(--border)',
                    marginTop: 3,
                    marginBottom: 3,
                  }}
                />
              )}
            </div>

            {/* Right: text */}
            <div style={{ paddingBottom: i < SETTLEMENT_STEPS.length - 1 ? 0 : 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    color: step.status === 'inactive' ? 'var(--text-tertiary)' : 'var(--text-primary)',
                  }}
                >
                  {step.label}
                </span>
                {step.time && (
                  <span className="mono" style={{ color: 'var(--text-tertiary)' }}>{step.time}</span>
                )}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 1, marginBottom: i < SETTLEMENT_STEPS.length - 1 ? 8 : 0 }}>
                {step.detail}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Transaction Details accordion */}
      <div style={{ borderTop: '1px solid var(--border)' }}>
        <button
          id="settlement-details-toggle"
          onClick={() => setExpanded(!expanded)}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <span className="label-sm">TRANSACTION DETAILS</span>
          {expanded ? <ChevronUp size={12} color="var(--text-tertiary)" /> : <ChevronDown size={12} color="var(--text-tertiary)" />}
        </button>

        {expanded && (
          <div
            className="animate-fade-in"
            style={{ padding: '0 14px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}
          >
            {[
              { label: 'Transaction Hash', value: TX.hash.slice(0, 14) + '...' + TX.hash.slice(-6), link: true },
              { label: 'Block', value: TX.block },
              { label: 'Gas Used', value: TX.gas },
              { label: 'Settlement Amount', value: TX.amount },
              { label: 'Timestamp', value: TX.ts },
            ].map(({ label, value, link }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11 }}>
                <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className="mono" style={{ color: 'var(--text-primary)' }}>{value}</span>
                  {link && <ExternalLink size={9} color="var(--text-tertiary)" style={{ cursor: 'pointer' }} />}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
