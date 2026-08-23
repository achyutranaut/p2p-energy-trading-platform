const { tryMatchOrder } = require('../src/services/matchingEngine');
const Order = require('../src/models/Order');
const Trade = require('../src/models/Trade');

describe('Matching Engine Concurrency, Mutex & Multi-Counterparty Stress Tests', () => {
  it('handles multiple sellers matched against one single buyer (200 + 300 + 500 = 1000 kWh)', async () => {
    const sellOrders = [
      {
        _id: '66a_sell_1',
        householdId: 'h_1',
        walletAddress: '0x1111111111111111111111111111111111111111',
        type: 'sell',
        amount: '200000000000000000000', // 200 kWh
        price: '7500000000000000000', // Rs 7.50
        status: 'open',
        save: jest.fn().mockResolvedValue(true),
      },
      {
        _id: '66a_sell_2',
        householdId: 'h_2',
        walletAddress: '0x2222222222222222222222222222222222222222',
        type: 'sell',
        amount: '300000000000000000000', // 300 kWh
        price: '7600000000000000000', // Rs 7.60
        status: 'open',
        save: jest.fn().mockResolvedValue(true),
      },
      {
        _id: '66a_sell_3',
        householdId: 'h_3',
        walletAddress: '0x3333333333333333333333333333333333333333',
        type: 'sell',
        amount: '500000000000000000000', // 500 kWh
        price: '7700000000000000000', // Rs 7.70
        status: 'open',
        save: jest.fn().mockResolvedValue(true),
      },
    ];

    const largeBuyer = {
      _id: '66a_buyer_1',
      householdId: 'h_buyer',
      walletAddress: '0x4444444444444444444444444444444444444444',
      type: 'buy',
      amount: '1000000000000000000000', // 1000 kWh
      price: '8000000000000000000', // willing to pay up to Rs 8.00
      status: 'open',
      save: jest.fn().mockResolvedValue(true),
    };

    jest.spyOn(Order, 'find').mockReturnValue({
      sort: jest.fn().mockResolvedValue(sellOrders),
    });

    const tradesCreated = [];
    jest.spyOn(Trade, 'create').mockImplementation((tradeData) => {
      const t = { _id: 'trade_' + tradesCreated.length, ...tradeData, save: jest.fn().mockResolvedValue(true) };
      tradesCreated.push(t);
      return Promise.resolve(t);
    });

    const firstTrade = await tryMatchOrder(largeBuyer);

    expect(firstTrade).toBeDefined();
    expect(tradesCreated.length).toBe(3);
    expect(largeBuyer.status).toBe('matched');
    expect(sellOrders[0].status).toBe('matched');
    expect(sellOrders[1].status).toBe('matched');
    expect(sellOrders[2].status).toBe('matched');

    const totalTraded = tradesCreated.reduce((acc, t) => acc + BigInt(t.amount), 0n);
    expect(totalTraded).toEqual(1000000000000000000000n); // Exact 1000 kWh
  });

  it('verifies mutex serialization under 50 simultaneous competing buyer orders for single sell order', async () => {
    let availableAmount = 500000000000000000000n; // 500 kWh available
    const singleSellOrder = {
      _id: '66a_sell_single',
      householdId: 'h_seller',
      walletAddress: '0x9999999999999999999999999999999999999999',
      type: 'sell',
      amount: availableAmount.toString(),
      price: '7800000000000000000',
      status: 'open',
      save: jest.fn().mockImplementation(function () {
        availableAmount = BigInt(this.amount);
        return Promise.resolve(true);
      }),
    };

    jest.spyOn(Order, 'find').mockImplementation(() => ({
      sort: jest.fn().mockImplementation(() => {
        if (singleSellOrder.status !== 'open' || availableAmount <= 0n) {
          return Promise.resolve([]);
        }
        return Promise.resolve([singleSellOrder]);
      }),
    }));

    const trades = [];
    jest.spyOn(Trade, 'create').mockImplementation((tradeData) => {
      const t = { _id: 'trade_' + Math.random(), ...tradeData, save: jest.fn().mockResolvedValue(true) };
      trades.push(t);
      return Promise.resolve(t);
    });

    // Fire 50 simultaneous 100 kWh buyer requests
    const buyerPromises = [];
    for (let i = 0; i < 50; i++) {
      const buyer = {
        _id: 'buyer_' + i,
        householdId: 'h_' + i,
        walletAddress: '0x' + i.toString(16).padStart(40, '0'),
        type: 'buy',
        amount: '100000000000000000000', // 100 kWh each
        price: '7800000000000000000',
        status: 'open',
        save: jest.fn().mockResolvedValue(true),
      };
      buyerPromises.push(tryMatchOrder(buyer));
    }

    await Promise.all(buyerPromises);

    // Exact 500 kWh should have been filled (5 trades of 100 kWh)
    expect(trades.length).toBe(5);
    const totalFilled = trades.reduce((sum, t) => sum + BigInt(t.amount), 0n);
    expect(totalFilled).toEqual(500000000000000000000n);
    expect(singleSellOrder.status).toBe('matched');
  });
});
