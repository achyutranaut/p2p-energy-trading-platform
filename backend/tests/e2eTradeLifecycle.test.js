const request = require('supertest');
const { ethers } = require('ethers');
const express = require('express');
const authRoutes = require('../src/routes/authRoutes');
const orderRoutes = require('../src/routes/orderRoutes');
const analyticsRoutes = require('../src/routes/analyticsRoutes');
const { tryMatchOrder } = require('../src/services/matchingEngine');
const Order = require('../src/models/Order');
const Trade = require('../src/models/Trade');
const { getTelemetry } = require('../src/services/iotMeterSimulator');
const { calculatePriceRecommendation } = require('../src/services/pricingEngine');

// Setup isolated app
const app = express();
app.use(express.json());
app.use('/auth', authRoutes);
app.use('/orders', orderRoutes);
app.use('/analytics', analyticsRoutes);

describe('Full End-to-End Trade Lifecycle & System Invariants', () => {
  const sellerWallet = ethers.Wallet.createRandom();
  const buyerWallet = ethers.Wallet.createRandom();

  it('verifies IoT meter telemetry simulation generates valid solar and load curve', () => {
    const telemetryNoon = getTelemetry(13);
    expect(telemetryNoon.generationKWh).toBeGreaterThan(0);
    expect(telemetryNoon).toHaveProperty('gridStatus');
    expect(telemetryNoon.voltage).toBeGreaterThan(220);

    const telemetryNight = getTelemetry(2);
    expect(telemetryNight.generationKWh).toEqual(0);
  });

  it('verifies dynamic price recommendations adapt to solar surplus and demand', () => {
    const noonRec = calculatePriceRecommendation(5, 10, 13);
    expect(noonRec.recommendedSellPrice).toBeLessThan(noonRec.baseGridTariff);
    expect(noonRec).toHaveProperty('timeOfDayFactor');

    const eveningRec = calculatePriceRecommendation(15, 5, 20);
    expect(eveningRec.recommendedBuyPrice).toBeGreaterThan(noonRec.recommendedSellPrice);
  });

  it('verifies price-time matching engine executes partial fills correctly', async () => {
    // Seller has 500 kWh @ Rs 7.80
    const sellOrder = {
      _id: '66a111111111111111111111',
      householdId: '66a000000000000000000001',
      walletAddress: sellerWallet.address.toLowerCase(),
      type: 'sell',
      amount: '500000000000000000000', // 500 kWh
      price: '7800000000000000000',
      nonce: 101,
      deadline: 1800000000,
      signature: '0x123',
      status: 'open',
      save: jest.fn().mockResolvedValue(true),
    };

    // Buyer wants 200 kWh @ Rs 7.80
    const buyOrder = {
      _id: '66a222222222222222222222',
      householdId: '66a000000000000000000002',
      walletAddress: buyerWallet.address.toLowerCase(),
      type: 'buy',
      amount: '200000000000000000000', // 200 kWh
      price: '7800000000000000000',
      nonce: 102,
      deadline: 1800000000,
      signature: '0x456',
      status: 'open',
      save: jest.fn().mockResolvedValue(true),
    };

    // Mock Order.find to return open sell order
    jest.spyOn(Order, 'find').mockReturnValue({
      sort: jest.fn().mockResolvedValue([sellOrder]),
    });

    jest.spyOn(Trade, 'create').mockImplementation((tradeData) =>
      Promise.resolve({
        _id: '66a333333333333333333333',
        ...tradeData,
        save: jest.fn().mockResolvedValue(true),
      })
    );

    const trade = await tryMatchOrder(buyOrder);

    expect(trade).toBeDefined();
    expect(trade.amount).toEqual('200000000000000000000'); // 200 kWh traded
    expect(buyOrder.status).toEqual('matched');
    expect(sellOrder.amount).toEqual('300000000000000000000'); // 300 kWh remainder
  });
});
