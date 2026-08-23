const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'P2P Energy Trading Platform API',
      version: '1.0.0',
      description: 'API documentation for decentralized P2P Energy Trading with off-chain matching and on-chain settlement.',
    },
    servers: [
      {
        url: 'http://localhost:5050',
        description: 'Local Development Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        NonceRequest: {
          type: 'object',
          required: ['walletAddress'],
          properties: {
            walletAddress: {
              type: 'string',
              example: '0x71C8401D2fFe41203a9859f77f5B2Ce6Dfd547A1',
            },
          },
        },
        VerifyRequest: {
          type: 'object',
          required: ['walletAddress', 'signature'],
          properties: {
            walletAddress: {
              type: 'string',
              example: '0x71C8401D2fFe41203a9859f77f5B2Ce6Dfd547A1',
            },
            signature: {
              type: 'string',
              example: '0x3045022100...',
            },
          },
        },
        CreateOrderRequest: {
          type: 'object',
          required: ['type', 'amount', 'price', 'nonce', 'deadline', 'signature'],
          properties: {
            type: {
              type: 'string',
              enum: ['buy', 'sell'],
              example: 'sell',
            },
            amount: {
              type: 'string',
              description: 'Amount in wei (10^18 units of EnergyToken)',
              example: '250000000000000000000',
            },
            price: {
              type: 'string',
              description: 'Price in wei per unit',
              example: '7800000000000000000',
            },
            nonce: {
              type: 'integer',
              example: 1724068200000,
            },
            deadline: {
              type: 'integer',
              example: 1724071800,
            },
            signature: {
              type: 'string',
              example: '0x...',
            },
          },
        },
      },
    },
    paths: {
      '/health': {
        get: {
          summary: 'Health check endpoint',
          responses: {
            200: {
              description: 'Service is healthy',
            },
          },
        },
      },
      '/auth/nonce': {
        post: {
          summary: 'Request a cryptographic login nonce message',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/NonceRequest' },
              },
            },
          },
          responses: {
            200: {
              description: 'Nonce message generated',
            },
          },
        },
      },
      '/auth/verify': {
        post: {
          summary: 'Verify EIP-191 signature and receive JWT',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/VerifyRequest' },
              },
            },
          },
          responses: {
            200: {
              description: 'JWT Auth token generated',
            },
          },
        },
      },
      '/auth/me': {
        get: {
          summary: 'Get current authenticated household profile',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'Household profile',
            },
          },
        },
      },
      '/orders': {
        get: {
          summary: 'List orders (optionally filter by status)',
          parameters: [
            {
              name: 'status',
              in: 'query',
              schema: { type: 'string' },
              description: 'Filter status (e.g. open, matched, cancelled)',
            },
          ],
          responses: {
            200: {
              description: 'Array of orders',
            },
          },
        },
        post: {
          summary: 'Create a new signed order (buy / sell with escrow)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateOrderRequest' },
              },
            },
          },
          responses: {
            201: {
              description: 'Order created and processed by matching engine',
            },
          },
        },
      },
      '/orders/{id}': {
        delete: {
          summary: 'Cancel an open order',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            200: {
              description: 'Order cancelled',
            },
          },
        },
      },
      '/analytics/summary': {
        get: {
          summary: 'Get 24h market summary, carbon offsets, and active nodes',
          responses: {
            200: {
              description: 'Analytics summary metrics',
            },
          },
        },
      },
      '/analytics/volume': {
        get: {
          summary: 'Get historical traded volume time series',
          responses: {
            200: {
              description: 'Time series of volume in kWh',
            },
          },
        },
      },
      '/analytics/price-history': {
        get: {
          summary: 'Get historical price history and recent trades',
          responses: {
            200: {
              description: 'Recent trade prices and amounts',
            },
          },
        },
      },
    },
  },
  apis: [],
};

const swaggerSpec = swaggerJsdoc(options);

function setupSwagger(app) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  console.log('[Swagger] API docs mounted at /api-docs');
}

module.exports = { setupSwagger };
