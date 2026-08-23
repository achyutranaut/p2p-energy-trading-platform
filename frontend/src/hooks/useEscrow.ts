import { useCallback, useState } from 'react';
import { useAccount, useSignTypedData } from 'wagmi';
import { readContract, writeContract, waitForTransactionReceipt } from 'wagmi/actions';
import { polygonAmoy } from 'wagmi/chains';
import { wagmiConfig } from '../config/wagmi';
import {
  ENERGY_TOKEN_ADDRESS,
  ENERGY_TOKEN_ABI,
  TRADE_SETTLEMENT_ADDRESS,
  TRADE_SETTLEMENT_ABI,
  ORDER_TYPES,
  orderDomain,
} from '../lib/contracts';

export type EscrowStage =
  | 'idle'
  | 'checking-allowance'
  | 'awaiting-approval'
  | 'approving'
  | 'awaiting-signature'
  | 'escrowing'
  | 'done';

interface EscrowParams {
  amount: bigint; // wei
  price: bigint; // wei
  nonce: bigint;
  deadline: bigint;
}

interface EscrowResult {
  signature: `0x${string}`;
  escrowTxHash: `0x${string}`;
}

/**
 * Runs the full on-chain escrow flow a seller must complete before a sell
 * order can be matched and settled:
 *   1. approve() the TradeSettlement contract to pull `amount` ENGY tokens
 *      (skipped if allowance is already sufficient)
 *   2. sign the EIP-712 Order struct (seller, amount, price, nonce, deadline)
 *   3. call escrowOrder(order, signature) on-chain, which locks the tokens
 *      and verifies the signature matches `seller` (see TradeSettlement.sol)
 *
 * The returned signature is also what gets submitted to POST /orders — the
 * backend bridge reconstructs the exact same Order struct from the DB record
 * to call settleTrade() later, so amount/price/nonce/deadline here MUST be
 * byte-for-byte identical to what's sent to the backend.
 */
export function useEscrowOrder() {
  const { address } = useAccount();
  const { signTypedDataAsync } = useSignTypedData();
  const [stage, setStage] = useState<EscrowStage>('idle');
  const [error, setError] = useState<string | null>(null);

  const escrow = useCallback(
    async ({ amount, price, nonce, deadline }: EscrowParams): Promise<EscrowResult> => {
      if (!address) throw new Error('Wallet not connected');
      if (!ENERGY_TOKEN_ADDRESS) throw new Error('VITE_ENERGY_TOKEN_ADDRESS is not set');
      if (!TRADE_SETTLEMENT_ADDRESS) throw new Error('VITE_TRADE_SETTLEMENT_ADDRESS is not set');

      setError(null);
      try {
        setStage('checking-allowance');
        const allowance = (await readContract(wagmiConfig, {
          address: ENERGY_TOKEN_ADDRESS,
          abi: ENERGY_TOKEN_ABI,
          functionName: 'allowance',
          args: [address, TRADE_SETTLEMENT_ADDRESS],
          authorizationList: undefined,
        })) as bigint;

        if (allowance < amount) {
          setStage('awaiting-approval');
          const approveHash = await writeContract(wagmiConfig, {
            address: ENERGY_TOKEN_ADDRESS,
            abi: ENERGY_TOKEN_ABI,
            functionName: 'approve',
            args: [TRADE_SETTLEMENT_ADDRESS, amount],
            account: address,
            chain: polygonAmoy,
          });
          setStage('approving');
          await waitForTransactionReceipt(wagmiConfig, { hash: approveHash });
        }

        setStage('awaiting-signature');
        const order = { seller: address, amount, price, nonce, deadline };
        const signature = await signTypedDataAsync({
          account: address,
          domain: orderDomain(),
          types: ORDER_TYPES,
          primaryType: 'Order',
          message: order,
        });

        setStage('escrowing');
        const escrowHash = await writeContract(wagmiConfig, {
          address: TRADE_SETTLEMENT_ADDRESS,
          abi: TRADE_SETTLEMENT_ABI,
          functionName: 'escrowOrder',
          args: [order, signature],
          account: address,
          chain: polygonAmoy,
        });
        await waitForTransactionReceipt(wagmiConfig, { hash: escrowHash });

        setStage('done');
        return { signature, escrowTxHash: escrowHash };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Escrow transaction failed';
        setError(message);
        setStage('idle');
        throw err;
      }
    },
    [address, signTypedDataAsync]
  );

  return { escrow, stage, error };
}

export const ESCROW_STAGE_LABELS: Record<EscrowStage, string> = {
  idle: '',
  'checking-allowance': 'Checking token allowance…',
  'awaiting-approval': 'Confirm token approval in your wallet…',
  approving: 'Approving tokens…',
  'awaiting-signature': 'Sign the order in your wallet…',
  escrowing: 'Locking tokens in escrow…',
  done: 'Escrow complete',
};