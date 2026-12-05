const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const store = require('../config/store');
const chatService = require('./chatService');

function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: [env.CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000'],
      credentials: true
    }
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required.'));
      const payload = jwt.verify(token, env.JWT_SECRET);
      const user = await store.findUserById(payload.id);
      if (!user) return next(new Error('Account not found.'));
      socket.user = user;
      return next();
    } catch {
      return next(new Error('Invalid session.'));
    }
  });

  io.on('connection', (socket) => {
    const userId = String(socket.user._id);
    socket.join(`user:${userId}`);

    socket.on('conversation:join', async (conversationId) => {
      if (!conversationId) return;
      const conversation = await store.getConversation(conversationId, userId);
      if (conversation) socket.join(`conversation:${conversationId}`);
    });

    socket.on('conversation:leave', (conversationId) => {
      if (conversationId) socket.leave(`conversation:${conversationId}`);
    });

    socket.on('message:send', async (payload, ack) => {
      try {
        const result = await chatService.sendMessage({
          userId,
          conversationId: payload?.conversationId,
          content: payload?.content,
          io,
          user: socket.user
        });
        if (typeof ack === 'function') ack({ ok: true, ...result });
      } catch (error) {
        socket.emit('chat:error', { message: error.message });
        if (typeof ack === 'function') ack({ ok: false, error: error.message });
      }
    });
  });

  return io;
}

module.exports = { initSocket };
