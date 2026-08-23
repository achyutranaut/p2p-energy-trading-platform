const { Server } = require('socket.io');

let io = null;

function initSocket(server, allowedOrigins) {
  io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });

  return io;
}

function getIO() {
  return io;
}

function broadcastOrderCreated(order) {
  if (io) {
    io.emit('order:created', order);
  }
}

function broadcastOrderMatched({ order, match, trade }) {
  if (io) {
    io.emit('order:matched', { order, match, trade });
  }
}

function broadcastTradeSettled(trade) {
  if (io) {
    io.emit('trade:settled', trade);
  }
}

function broadcastOrderCancelled(order) {
  if (io) {
    io.emit('order:cancelled', order);
  }
}

module.exports = {
  initSocket,
  getIO,
  broadcastOrderCreated,
  broadcastOrderMatched,
  broadcastTradeSettled,
  broadcastOrderCancelled,
};
