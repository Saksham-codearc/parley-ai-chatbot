const store = require('../config/store');
const aiService = require('./aiService');

const lastRequest = new Map();

const fail = (message, status) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

async function sendMessage({ userId, conversationId, content, io, user }) {
  const clean = String(content || '').trim();
  if (!clean) throw fail('Message cannot be empty.', 400);
  if (clean.length > 2000) throw fail('Message is too long (2000 characters max).', 400);

  const now = Date.now();
  if (now - (lastRequest.get(userId) || 0) < 600) {
    throw fail('Please wait a moment before sending another message.', 429);
  }
  lastRequest.set(userId, now);

  const conversation = await store.getConversation(conversationId, userId);
  if (!conversation) throw fail('Conversation not found.', 404);

  const room = `conversation:${conversationId}`;
  const userRoom = `user:${userId}`;
  const title =
    conversation.title === 'New conversation'
      ? clean.replace(/\s+/g, ' ').slice(0, 48)
      : conversation.title;
  const preview = clean.slice(0, 140);

  const userMessage = await store.createMessage({
    conversation: conversationId,
    user: userId,
    role: 'user',
    content: clean
  });

  await store.updateConversation(conversationId, {
    title,
    lastMessage: preview,
    messageCount: (conversation.messageCount || 0) + 1
  });

  if (io) {
    io.to(room).emit('message:new', userMessage);
    io.to(userRoom).emit('conversation:updated', {
      conversationId,
      title,
      lastMessage: preview,
      updatedAt: userMessage.createdAt
    });
    io.to(room).emit('ai:typing', { conversationId, typing: true });
  }

  try {
    const recent = await store.listRecentMessages(conversationId, 12);
    const reply = await aiService.generateReply({
      messages: recent.map(({ role, content: body }) => ({ role, content: body })),
      botName: user?.preferences?.botName || 'Echo',
      category: conversation.category,
      userName: user?.name
    });

    const aiMessage = await store.createMessage({
      conversation: conversationId,
      user: userId,
      role: 'assistant',
      content: reply
    });

    await store.updateConversation(conversationId, {
      lastMessage: reply.slice(0, 140),
      messageCount: (conversation.messageCount || 0) + 2
    });

    if (io) {
      io.to(room).emit('message:new', aiMessage);
      io.to(userRoom).emit('conversation:updated', {
        conversationId,
        lastMessage: reply.slice(0, 140),
        updatedAt: aiMessage.createdAt
      });
      io.to(room).emit('ai:typing', { conversationId, typing: false });
    }

    return { userMessage, aiMessage };
  } catch (error) {
    if (io) io.to(room).emit('ai:typing', { conversationId, typing: false });
    throw error;
  }
}

module.exports = { sendMessage };
