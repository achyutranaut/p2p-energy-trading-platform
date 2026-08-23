const request = require('supertest');
const { ethers } = require('ethers');
const express = require('express');
const authRoutes = require('../src/routes/authRoutes');
const orderRoutes = require('../src/routes/orderRoutes');
const analyticsRoutes = require('../src/routes/analyticsRoutes');
const Order = require('../src/models/Order');

// Mock Order model queries
jest.mock('../src/models/Order', () => ({
  find: jest.fn().mockReturnValue({
    sort: jest.fn().mockReturnValue({
      limit: jest.fn().mockResolvedValue([
        {
          _id: '66a123456789abcdef123456',
          type: 'sell',
          amount: '250000000000000000000',
          price: '7800000000000000000',
          status: 'open',
        },
      ]),
    }),
  }),
  create: jest.fn(),
  findById: jest.fn(),
  countDocuments: jest.fn().mockResolvedValue(15),
}));

jest.mock('../src/models/Household', () => ({
  countDocuments: jest.fn().mockResolvedValue(1204),
  findOne: jest.fn(),
  create: jest.fn(),
}));

jest.mock('../src/models/Trade', () => ({
  find: jest.fn().mockReturnValue({
    sort: jest.fn().mockReturnValue({
      limit: jest.fn().mockResolvedValue([
        {
          _id: '66a987654321fedcba654321',
          amount: '250000000000000000000',
          price: '7800000000000000000',
          status: 'settled',
          createdAt: new Date().toISOString(),
        },
      ]),
    }),
    limit: jest.fn().mockResolvedValue([
      {
        _id: '66a987654321fedcba654321',
        amount: '250000000000000000000',
        price: '7800000000000000000',
        status: 'settled',
        createdAt: new Date().toISOString(),
      },
    ]),
  }),
  create: jest.fn(),
}));

// Build isolated express app for testing without binding port/DB listeners
const app = express();
app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/auth', authRoutes);
app.use('/orders', orderRoutes);
app.use('/analytics', analyticsRoutes);

describe('P2P Energy Trading API Tests', () => {
  const wallet = ethers.Wallet.createRandom();

  describe('Health Endpoint', () => {
    it('should return status ok', async () => {
      const res = await request(app).get('/health');
      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toEqual('ok');
    });
  });

  describe('Authentication & Nonce Endpoints', () => {
    it('should reject nonce request with invalid wallet address', async () => {
      const res = await request(app)
        .post('/auth/nonce')
        .send({ walletAddress: 'invalid-address' });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toEqual('Validation failed');
    });

    it('should reject signature verify with missing signature', async () => {
      const res = await request(app)
        .post('/auth/verify')
        .send({ walletAddress: wallet.address });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toEqual('Validation failed');
    });
  });

  describe('Order Endpoints Validation', () => {
    it('should require authorization to create order', async () => {
      const res = await request(app)
        .post('/orders')
        .send({
          type: 'buy',
          amount: '1000000000000000000',
          price: '500000000000000000',
          nonce: 12345,
          deadline: 1800000000,
          signature: '0x123',
        });

      expect(res.statusCode).toEqual(401);
    });

    it('should reject order creation with malformed body', async () => {
      const res = await request(app)
        .post('/orders')
        .set('Authorization', 'Bearer fake_jwt')
        .send({
          type: 'invalid_type',
        });

      expect(res.statusCode).toEqual(401); // Auth rejected before validation
    });

    it('should list open orders publicly', async () => {
      const res = await request(app).get('/orders');
      expect(res.statusCode).toEqual(200);
      expect(Array.isArray(res.body.orders)).toBe(true);
      expect(res.body.orders.length).toBe(1);
    });
  });

  describe('Analytics Endpoints', () => {
    it('should return summary metrics', async () => {
      const res = await request(app).get('/analytics/summary');
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('totalSettledTrades');
      expect(res.body).toHaveProperty('carbonOffsetKg');
    });

    it('should return volume series', async () => {
      const res = await request(app).get('/analytics/volume');
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('data');
    });

    it('should return price history', async () => {
      const res = await request(app).get('/analytics/price-history');
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('history');
    });
  });
});
