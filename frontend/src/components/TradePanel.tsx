import { useState } from 'react';
import { ChevronDown, AlertCircle, Loader2 } from 'lucide-react';
import { useAccount, useSignMessage } from 'wagmi';
import { useAuth } from '../hooks/useAuth';
import { useCreateOrder, toWeiString } from '../hooks/useOrders';
import { useEscrowOrder, ESCROW_STAGE_LABELS } from '../hooks/useEscrow';

interface TradePanelProps {
  defaultSide?: 'buy' | 'sell';
}

const TIME_WINDOWS = ['Now', '17:00–18:00', '18:00–19:00', '19:00–20:00', '20:00–21:00'];
const SOURCES = ['Renewable Only', 'Solar Only', 'Any Source'];

export function TradePanel({ defaultSide = 'buy' }: TradePanelProps) {
  const [side, setSide] = useState<'buy' | 'sell'>(defaultSide);
  const [amount, setAmount] = useState('250');
  const [price, setPrice] = useState('7.80');
  const [window_, setWindow] = useState(TIME_WINDOWS[2]);
  const [source, setSource] = useState(SOURCES[0]);
  const [step, setStep] = useState<'form' | 'review' | 'confirmed'>('form');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [escrowTx, setEscrowTx] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { address, isConnected } = useAccount();
  const { isAuthenticated } = useAuth();
  const { signMessageAsync } = useSignMessage();
  const { escrow, stage: escrowStage, error: escrowError } = useEscrowOrder();
  const createOrder = useCreateOrder();

  const amt = parseFloat(amount) || 0;
  const prc = parseFloat(price) || 0;
  const est = +(amt * prc).toFixed(2);
  const fee = +(est * 0.01).toFixed(2);
  const total = +(est + fee).toFixed(2);

  const isSubmitting = createOrder.isPending || (escrowStage !== 'idle' && escrowStage !== 'done');

  async function submitOrder() {
    setSubmitError(null);
    try {
      if (!address) {
      throw new Error('Wallet not connected');
    }
      const nonce = Date.now();
      const deadline = Math.floor(Date.now() / 1000) + 60 * 60; // 1 hour valid
      const amountWei = toWeiString(amt);
      const priceWei = toWeiString(prc);

      let signature: string;

      if (side === 'sell') {
        // Step 1-3: Allowance check -> Approve -> EIP-712 typed data sign -> escrowOrder() on-chain
        const escrowResult = await escrow({
          amount: BigInt(amountWei),
          price: BigInt(priceWei),
          nonce: BigInt(nonce),
          deadline: BigInt(deadline),
        });
        signature = escrowResult.signature;
        setEscrowTx(escrowResult.escrowTxHash);
      } else {
        // Buy orders sign off-chain order intent
        const message =
          `Energy Trading Platform Order\n` +
          `Type: buy\nAmount: ${amountWei}\nPrice: ${priceWei}\n` +
          `Nonce: ${nonce}\nDeadline: ${deadline}`;
        signature = await signMessageAsync({
          account: address,
          message,
        });
      }

      // Step 4: Register order in matching engine DB with the exact same struct parameters
      const { order } = await createOrder.mutateAsync({
        type: side,
        amount: amountWei,
        price: priceWei,
        nonce,
        deadline,
        signature,
      });

      setOrderId(order._id);
      setStep('confirmed');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Order submission failed');
    }
  }

  if (step === 'confirmed') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: 24, gap: 12 }}>
        <div style={{ width: 40, height: 40, background: 'var(--green-dim)', border: '1px solid var(--green)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M4 9L7.5 12.5L14 6" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Order Submitted</div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>Matching engine is processing your order</div>
        </div>
        <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '10px 14px', width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Order ID</span>
            <span className="mono" style={{ fontSize: 11 }}>{orderId ? `#${orderId.slice(-8)}` : '—'}</span>
          </div>
          {escrowTx && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 4 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Escrow Tx</span>
              <span className="mono" style={{ fontSize: 11 }}>{escrowTx.slice(0, 8)}...{escrowTx.slice(-6)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 4 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Amount</span>
            <span style={{ fontWeight: 600 }}>{amount} kWh</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 4 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Total</span>
            <span style={{ fontWeight: 600 }}>₹{total.toLocaleString()}</span>
          </div>
        </div>
        <button
          className="btn btn-secondary btn-sm"
          style={{ width: '100%' }}
          onClick={() => {
            setStep('form');
            setAmount('250');
            setPrice('7.80');
            setOrderId(null);
            setEscrowTx(null);
            setSubmitError(null);
          }}
        >
          Place Another Order
        </button>
      </div>
    );
  }

  if (step === 'review') {
    return (
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10, height: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setStep('form')} style={{ padding: '4px 6px' }}>←</button>
          <span style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Review Order</span>
        </div>

        <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            ['Type', side === 'buy' ? 'Buy Energy' : 'Sell Energy'],
            ['Amount', `${amount} kWh`],
            [side === 'buy' ? 'Max Price' : 'Min Price', `₹${price}/kWh`],
            ['Window', window_],
            ['Source', source],
          ].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
              <span style={{ fontWeight: 600 }}>{value}</span>
            </div>
          ))}
        </div>

        <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
          {[
            ['Estimated Cost', `₹${est.toLocaleString()}`],
            ['Platform Fee (1%)', `₹${fee.toLocaleString()}`],
          ].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '8px 12px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
              <span>{value}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, padding: '10px 12px', background: 'var(--surface-2)' }}>
            <span>Total</span>
            <span>₹{total.toLocaleString()}</span>
          </div>
        </div>

        {side === 'sell' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', background: 'var(--solar-dim)', border: '1px solid rgba(216,155,50,0.3)', borderRadius: 'var(--radius-md)' }}>
            <AlertCircle size={12} color="var(--solar)" />
            <span style={{ fontSize: 11, color: 'var(--solar)' }}>Tokens will be approved and locked in smart contract escrow.</span>
          </div>
        )}

        {/* Live Escrow Stage Indicator */}
        {escrowStage !== 'idle' && escrowStage !== 'done' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
            <Loader2 size={13} className="animate-spin" style={{ color: 'var(--text-secondary)' }} />
            <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-primary)' }}>
              {ESCROW_STAGE_LABELS[escrowStage]}
            </span>
          </div>
        )}

        {(submitError || escrowError) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', background: 'var(--negative-dim)', border: '1px solid var(--negative)', borderRadius: 'var(--radius-md)' }}>
            <AlertCircle size={12} color="var(--negative)" />
            <span style={{ fontSize: 11, color: 'var(--negative)' }}>{submitError || escrowError}</span>
          </div>
        )}

        {(!isConnected || !isAuthenticated) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', background: 'var(--solar-dim)', border: '1px solid rgba(216,155,50,0.3)', borderRadius: 'var(--radius-md)' }}>
            <AlertCircle size={12} color="var(--solar)" />
            <span style={{ fontSize: 11, color: 'var(--solar)' }}>Connect and sign in with your wallet to submit an order.</span>
          </div>
        )}

        <button
          id="confirm-order-btn"
          className={`btn ${side === 'buy' ? 'btn-buy' : 'btn-sell'}`}
          style={{ width: '100%', marginTop: 'auto', opacity: isSubmitting ? 0.7 : 1 }}
          disabled={isSubmitting || !isConnected || !isAuthenticated}
          onClick={submitOrder}
        >
          {isSubmitting
            ? (escrowStage !== 'idle' ? ESCROW_STAGE_LABELS[escrowStage] : 'Submitting…')
            : `Confirm ${side === 'buy' ? 'Buy' : 'Sell'} Order`}
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
      {/* Side toggle */}
      <div style={{ display: 'flex', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 2, gap: 2 }}>
        {(['buy', 'sell'] as const).map((s) => (
          <button
            key={s}
            id={`trade-${s}-tab`}
            onClick={() => setSide(s)}
            style={{
              flex: 1,
              padding: '6px 0',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              fontSize: 12,
              fontWeight: 600,
              fontFamily: 'inherit',
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              transition: 'all 0.12s ease',
              background: side === s ? (s === 'buy' ? 'var(--green)' : 'var(--solar)') : 'transparent',
              color: side === s ? 'white' : 'var(--text-secondary)',
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Form fields */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <FieldGroup label="AMOUNT" unit="kWh">
          <input
            id="trade-amount"
            className="input-field"
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            style={{ paddingRight: 36, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
          />
        </FieldGroup>

        <FieldGroup label={side === 'buy' ? 'MAXIMUM PRICE' : 'MINIMUM PRICE'} unit="₹/kWh">
          <input
            id="trade-price"
            className="input-field"
            type="number"
            step="0.01"
            value={price}
            onChange={e => setPrice(e.target.value)}
            style={{ paddingRight: 52, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
          />
        </FieldGroup>

        {/* Dynamic Pricing Recommendation Callout */}
        <div style={{ padding: '6px 8px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11 }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            ⚡ Market Rec: <strong style={{ color: 'var(--text-primary)' }}>₹{side === 'sell' ? '7.78' : '7.85'}/kWh</strong>
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setPrice(side === 'sell' ? '7.78' : '7.85')}
            style={{ fontSize: 10, padding: '2px 6px', height: 'auto', color: 'var(--accent, #10b981)' }}
          >
            Apply Rec
          </button>
        </div>

        <div>
          <div className="label-sm" style={{ marginBottom: 4 }}>DELIVERY WINDOW</div>
          <div style={{ position: 'relative' }}>
            <select
              id="trade-window"
              className="input-field"
              value={window_}
              onChange={e => setWindow(e.target.value)}
              style={{ appearance: 'none', paddingRight: 28, cursor: 'pointer' }}
            >
              {TIME_WINDOWS.map(w => <option key={w}>{w}</option>)}
            </select>
            <ChevronDown size={12} style={{ position: 'absolute', right: 9, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-tertiary)' }} />
          </div>
        </div>

        <div>
          <div className="label-sm" style={{ marginBottom: 4 }}>ENERGY SOURCE</div>
          <div style={{ position: 'relative' }}>
            <select
              id="trade-source"
              className="input-field"
              value={source}
              onChange={e => setSource(e.target.value)}
              style={{ appearance: 'none', paddingRight: 28, cursor: 'pointer' }}
            >
              {SOURCES.map(s => <option key={s}>{s}</option>)}
            </select>
            <ChevronDown size={12} style={{ position: 'absolute', right: 9, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-tertiary)' }} />
          </div>
        </div>
      </div>

      {/* Cost breakdown */}
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
        {[
          { label: 'Estimated Cost', value: `₹${est.toLocaleString()}`, bold: false },
          { label: 'Platform Fee', value: `₹${fee.toLocaleString()}`, bold: false },
          { label: 'Total', value: `₹${total.toLocaleString()}`, bold: true },
        ].map(({ label, value, bold }) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', fontSize: 12 }}>
            <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
            <span style={{ fontWeight: bold ? 700 : 500, fontVariantNumeric: 'tabular-nums', color: 'var(--text-primary)' }}>{value}</span>
          </div>
        ))}
      </div>

      <button
        id="review-order-btn"
        className={`btn ${side === 'buy' ? 'btn-buy' : 'btn-sell'}`}
        style={{ width: '100%', marginTop: 'auto' }}
        onClick={() => setStep('review')}
      >
        Review Order
      </button>
    </div>
  );
}

function FieldGroup({ label, unit, children }: { label: string; unit: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="label-sm" style={{ marginBottom: 4 }}>{label}</div>
      <div style={{ position: 'relative' }}>
        {children}
        <span
          style={{
            position: 'absolute',
            right: 9,
            top: '50%',
            transform: 'translateY(-50%)',
            fontSize: 10,
            fontWeight: 600,
            color: 'var(--text-tertiary)',
            pointerEvents: 'none',
          }}
        >
          {unit}
        </span>
      </div>
    </div>
  );
}