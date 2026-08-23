import { useEffect } from 'react';
import { useCountdown, type CountdownState } from '../hooks/useCountdown';
import { Clock, AlertTriangle, ShieldAlert } from 'lucide-react';

interface CountdownTimerProps {
  expiresAt: number | Date | string | null | undefined;
  onExpire?: () => void;
  showIcon?: boolean;
  compact?: boolean;
}

export function CountdownTimer({
  expiresAt,
  onExpire,
  showIcon = true,
  compact = false,
}: CountdownTimerProps) {
  const { formatted, isExpired, state } = useCountdown(expiresAt);

  useEffect(() => {
    if (isExpired && onExpire) {
      onExpire();
    }
  }, [isExpired, onExpire]);

  const stylesByState: Record<CountdownState, { bg: string; border: string; text: string }> = {
    normal: {
      bg: 'var(--surface-2)',
      border: 'var(--border)',
      text: 'var(--text-secondary)',
    },
    warning: {
      bg: 'var(--solar-dim)',
      border: 'rgba(216, 155, 50, 0.40)',
      text: 'var(--solar)',
    },
    urgent: {
      bg: 'var(--negative-dim)',
      border: 'rgba(181, 74, 66, 0.40)',
      text: 'var(--negative)',
    },
    expired: {
      bg: 'var(--neutral-dim)',
      border: 'var(--border)',
      text: 'var(--text-tertiary)',
    },
  };

  const style = stylesByState[state];

  if (isExpired) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: compact ? '1.5px 5px' : '2px 8px',
          background: style.bg,
          border: '1px solid ' + style.border,
          borderRadius: 'var(--radius-sm)',
          fontSize: compact ? 10 : 11,
          fontWeight: 600,
          color: style.text,
          letterSpacing: '0.03em',
        }}
      >
        {showIcon && <ShieldAlert size={compact ? 11 : 12} />}
        EXPIRED
      </span>
    );
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: compact ? '1.5px 5px' : '2px 8px',
        background: style.bg,
        border: '1px solid ' + style.border,
        borderRadius: 'var(--radius-sm)',
        fontSize: compact ? 10 : 11,
        fontWeight: 600,
        fontVariantNumeric: 'tabular-nums',
        color: style.text,
        transition: 'all 0.2s ease',
      }}
    >
      {showIcon && (
        state === 'urgent' ? <AlertTriangle size={compact ? 11 : 12} className="animate-pulse" /> : <Clock size={compact ? 11 : 12} />
      )}
      {!compact && <span style={{ opacity: 0.85 }}>Expires in </span>}
      <strong style={{ fontWeight: 700 }}>{formatted}</strong>
    </span>
  );
}
