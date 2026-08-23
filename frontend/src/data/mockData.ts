// Mock data for the platform — modular, ready to swap for real API
export const MARKET_STATS = {
  price: 7.84,
  change24h: +4.8,
  buyVolume: 1842,
  sellVolume: 2316,
  activeOrders: 184,
  networkStatus: 'Healthy',
  high24h: 8.95,
  low24h: 7.10,
  lastTrade: 7.84,
};

export const ORDER_BOOK = {
  asks: [
    { price: 8.12, qty: 120, total: 974.4 },
    { price: 8.04, qty: 84,  total: 675.4 },
    { price: 7.96, qty: 210, total: 1671.6 },
    { price: 7.92, qty: 55,  total: 435.6 },
    { price: 7.89, qty: 300, total: 2367.0 },
    { price: 7.87, qty: 72,  total: 566.6 },
  ],
  bids: [
    { price: 7.78, qty: 140, total: 1089.2 },
    { price: 7.72, qty: 96,  total: 741.1 },
    { price: 7.64, qty: 180, total: 1375.2 },
    { price: 7.58, qty: 220, total: 1667.6 },
    { price: 7.52, qty: 88,  total: 661.8 },
    { price: 7.48, qty: 150, total: 1122.0 },
  ],
};

export const RECENT_TRADES = [
  { id: 'T-8241', price: 7.84, qty: 50,  side: 'buy',  time: '18:42:01', status: 'settled' },
  { id: 'T-8240', price: 7.81, qty: 120, side: 'sell', time: '18:41:55', status: 'settled' },
  { id: 'T-8239', price: 7.86, qty: 80,  side: 'buy',  time: '18:41:42', status: 'settled' },
  { id: 'T-8238', price: 7.78, qty: 200, side: 'sell', time: '18:41:30', status: 'pending' },
  { id: 'T-8237', price: 7.84, qty: 60,  side: 'buy',  time: '18:41:18', status: 'settled' },
];

export const FORECAST_DATA_24H = Array.from({ length: 24 }, (_, i) => ({
  time: `${String(i).padStart(2, '0')}:00`,
  generation:      Math.max(0, 4 + 6 * Math.sin((i - 6) * Math.PI / 12) + (Math.random() - 0.5) * 0.5),
  consumption:     2.5 + 1.5 * Math.sin((i - 10) * Math.PI / 12) + (Math.random() - 0.5) * 0.3,
  predGeneration:  Math.max(0, 4.2 + 6.2 * Math.sin((i - 6) * Math.PI / 12)),
  predConsumption: 2.6 + 1.4 * Math.sin((i - 10) * Math.PI / 12),
  price:           7.4 + 0.8 * Math.sin((i - 16) * Math.PI / 12) + (Math.random() - 0.5) * 0.1,
}));

export interface MockGridNode {
  id: string;
  type: string;
  label: string;
  position: [number, number, number];
  generation: number;
  consumption: number;
  surplus: number;
  price: number;
  reliability: number;
  active: boolean;
}

export const GRID_NODES: MockGridNode[] = [
  { id: 'N-001', type: 'solar',    label: 'Solar Farm A',       position: [0, 0, 0],      generation: 8.42, consumption: 0,    surplus: 8.42, price: 7.62, reliability: 98.4, active: true },
  { id: 'N-002', type: 'solar',    label: 'Rooftop Grid B',     position: [-3, 0, -2],    generation: 3.1,  consumption: 0,    surplus: 3.1,  price: 7.70, reliability: 96.8, active: true },
  { id: 'N-003', type: 'home',     label: 'Residential Block C',position: [2.5, 0, -1.5], generation: 0,    consumption: 2.8,  surplus: 0,    price: 0,    reliability: 99.1, active: true },
  { id: 'N-004', type: 'home',     label: 'Residential Block D',position: [-1.5, 0, 2.5], generation: 0,    consumption: 1.9,  surplus: 0,    price: 0,    reliability: 97.5, active: true },
  { id: 'N-005', type: 'battery',  label: 'Storage Unit E',     position: [0.5, 0, 2],    generation: 0,    consumption: 0,    surplus: 5.2,  price: 7.55, reliability: 99.8, active: true },
  { id: 'N-006', type: 'building', label: 'Commerce Hub F',     position: [-2, 0, -0.5],  generation: 0,    consumption: 4.5,  surplus: 0,    price: 0,    reliability: 95.2, active: true },
  { id: 'N-007', type: 'grid',     label: 'Grid Substation G',  position: [3, 0, 1],      generation: 0,    consumption: 0,    surplus: 0,    price: 8.20, reliability: 99.9, active: true },
  { id: 'N-008', type: 'solar',    label: 'Solar Producer #024',position: [-0.5, 0, -3],  generation: 5.8,  consumption: 0.6,  surplus: 5.24, price: 7.62, reliability: 98.4, active: true },
  { id: 'N-009', type: 'community',label: 'Community Hub',      position: [1.5, 0, -2.5], generation: 12.0, consumption: 6.0,  surplus: 6.0,  price: 7.40, reliability: 97.0, active: true },
];

export const ENERGY_FLOWS = [
  { from: 'N-001', to: 'N-007', type: 'available', rate: 3.2 },
  { from: 'N-002', to: 'N-006', type: 'traded',    rate: 2.1 },
  { from: 'N-005', to: 'N-003', type: 'traded',    rate: 1.8 },
  { from: 'N-008', to: 'N-009', type: 'available', rate: 2.5 },
  { from: 'N-007', to: 'N-004', type: 'grid',      rate: 1.9 },
];

export const WALLET = {
  balance:    2481.42,
  available:  2180.00,
  escrow:     301.42,
  inrValue:   19240,
  symbol:     'EKT',
};

export const WALLET_TXS = [
  { id: 'TX-9921', type: 'received', amount: +120.00, desc: 'Trade T-8241 Settlement', time: '18:42:01', hash: '0xf3a1...c9b2' },
  { id: 'TX-9920', type: 'locked',   amount: -84.00,  desc: 'Escrow Lock — Order #A-441', time: '18:40:15', hash: '0xa82b...3d11' },
  { id: 'TX-9919', type: 'sent',     amount: -200.00, desc: 'Buy Order #B-221', time: '18:38:44', hash: '0xcc44...8f01' },
  { id: 'TX-9918', type: 'received', amount: +315.50, desc: 'Trade T-8238 Settlement', time: '18:35:22', hash: '0x91df...2a44' },
];

export const SETTLEMENT_STEPS = [
  { label: 'ORDER CREATED',  status: 'complete', time: '18:40:11', detail: 'Order #A-441 submitted' },
  { label: 'ORDER MATCHED',  status: 'complete', time: '18:40:14', detail: 'Matched with Seller N-002' },
  { label: 'ENERGY RESERVED',status: 'complete', time: '18:40:16', detail: '84 kWh reserved' },
  { label: 'ESCROW LOCKED',  status: 'complete', time: '18:40:18', detail: '84 EKT locked' },
  { label: 'TRADE SETTLED',  status: 'pending',  time: null,       detail: 'Awaiting delivery confirmation' },
  { label: 'BLOCK CONFIRMED',status: 'inactive', time: null,       detail: 'Block #18,442,891' },
];

export const COMMUNITY = {
  name: 'Chennai Solar Community',
  households: 428,
  generated:  82.4,
  traded:     61.7,
  saved:      680000,
  renewableRatio: 74,
};

export const CARBON = {
  renewable:    4821,
  co2Avoided:   2.31,
  contribution: 82.4,
  score:        'A+',
};

export const REPUTATION = {
  reliability:  98.7,
  completed:    842,
  cancelRate:   0.8,
  avgSettlement:2.4,
  disputes:     1,
  delivered:    12.8,
};

export const AUTOMATION_RULES = [
  { id: 'R-01', name: 'Peak Sell Rule', type: 'sell', condition: 'Surplus > 3 kWh AND Price > ₹7.50', action: 'Sell 80% surplus @ min ₹7.50', status: 'active' },
  { id: 'R-02', name: 'Off-Peak Buy',   type: 'buy',  condition: 'Price < ₹7.30 AND Time < 06:00',   action: 'Buy 50 kWh for battery',       status: 'active' },
  { id: 'R-03', name: 'Emergency Sell', type: 'sell', condition: 'Battery > 90% AND Price > ₹8.00',  action: 'Sell 30% battery capacity',     status: 'inactive' },
];

export const ADMIN_STATS = {
  networkHealth:  98.4,
  activeUsers:    1204,
  totalTraded:    '8.42 MWh',
  txVolume:       '₹1.24 Cr',
  openOrders:     184,
  failedSettlements: 2,
  contractStatus: 'Operational',
  treasury:       '24,841 EKT',
  mongoStatus:    'Healthy',
  redisStatus:    'Healthy',
  matchingEngine: 'Running',
  blockSync:      'Synced (Block #18,442,891)',
};
