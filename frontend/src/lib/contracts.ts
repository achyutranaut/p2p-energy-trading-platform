import { polygonAmoy } from '../config/wagmi';

export const ENERGY_TOKEN_ADDRESS = import.meta.env.VITE_ENERGY_TOKEN_ADDRESS as `0x${string}` | undefined;
export const TRADE_SETTLEMENT_ADDRESS = import.meta.env.VITE_TRADE_SETTLEMENT_ADDRESS as `0x${string}` | undefined;

// Minimal ERC20 ABI slice — only what the UI needs for balance + escrow approval.
export const ENERGY_TOKEN_ABI = [
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'allowance',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'approve',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'value', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
] as const;

// Matches contracts/TradeSettlement.sol exactly — only escrowOrder is needed
// client-side; settleTrade is SETTLER_ROLE-gated and called by the backend bridge.
export const TRADE_SETTLEMENT_ABI = [
  {
    name: 'escrowOrder',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      {
        name: 'order',
        type: 'tuple',
        components: [
          { name: 'seller', type: 'address' },
          { name: 'amount', type: 'uint256' },
          { name: 'price', type: 'uint256' },
          { name: 'nonce', type: 'uint256' },
          { name: 'deadline', type: 'uint256' },
        ],
      },
      { name: 'signature', type: 'bytes' },
    ],
    outputs: [],
  },
  {
    name: 'escrowedAmount',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: '', type: 'bytes32' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const;

// EIP-712 domain — must match the contract's `EIP712("TradeSettlement", "1")`
// constructor call and the deployed address exactly, or signatures won't recover
// to the right signer on-chain.
export function orderDomain() {
  return {
    name: 'TradeSettlement',
    version: '1',
    chainId: polygonAmoy.id,
    verifyingContract: TRADE_SETTLEMENT_ADDRESS,
  } as const;
}

export const ORDER_TYPES = {
  Order: [
    { name: 'seller', type: 'address' },
    { name: 'amount', type: 'uint256' },
    { name: 'price', type: 'uint256' },
    { name: 'nonce', type: 'uint256' },
    { name: 'deadline', type: 'uint256' },
  ],
} as const;

export interface EscrowOrderStruct {
  seller: `0x${string}`;
  amount: bigint;
  price: bigint;
  nonce: bigint;
  deadline: bigint;
}