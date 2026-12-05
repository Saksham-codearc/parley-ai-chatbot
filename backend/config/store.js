const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

const dataDir = path.join(__dirname, '..', 'data');
const dataFile = path.join(dataDir, 'store.json');
let cache = null;
let writeQueue = Promise.resolve();

const mongoReady = () => mongoose.connection.readyState === 1;
const newId = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const plain = (doc) => (doc && doc.toObject ? doc.toObject() : doc);

async function local() {
  if (cache) return cache;
  try {
    cache = JSON.parse(await fs.readFile(dataFile, 'utf8'));
  } catch {
    cache = {};
  }
  cache.users ||= [];
  cache.conversations ||= [];
  cache.messages ||= [];
  return cache;
}

function persist() {
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(dataFile, JSON.stringify(cache, null, 2));
  });
  return writeQueue;
}

async function createUser(data) {
  if (mongoReady()) return plain(await User.create(data));
  const db = await local();
  const user = {
    _id: newId(),
    ...data,
    preferences: { botName: 'Echo', theme: 'dawn', category: 'casual', ...(data.preferences || {}) },
    createdAt: now(),
    updatedAt: now()
  };
  db.users.push(user);
  await persist();
  return user;
}

async function findUserByEmail(email) {
  if (mongoReady()) return User.findOne({ email: email.toLowerCase() }).lean();
  const db = await local();
  return db.users.find((user) => user.email === email.toLowerCase()) || null;
}

async function findUserById(id) {
  if (mongoReady()) {
    try {
      return await User.findById(id).lean();
    } catch {
      return null;
    }
  }
  const db = await local();
  return db.users.find((user) => user._id === id) || null;
}

async function countUsers() {
  if (mongoReady()) return User.countDocuments();
  const db = await local();
  return db.users.length;
}

async function updateUser(id, updates) {
  if (mongoReady()) {
    try {
      return await User.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
    } catch {
      return null;
    }
  }
  const db = await local();
  const user = db.users.find((item) => item._id === id);
  if (!user) return null;
  Object.assign(user, updates, { updatedAt: now() });
  await persist();
  return user;
}

async function createConversation({ userId, title, category }) {
  if (mongoReady()) {
    return plain(await Conversation.create({ user: userId, title, category }));
  }
  const db = await local();
  const conversation = {
    _id: newId(),
    user: userId,
    title: title || 'New conversation',
    category: category || 'casual',
    lastMessage: '',
    messageCount: 0,
    createdAt: now(),
    updatedAt: now()
  };
  db.conversations.push(conversation);
  await persist();
  return conversation;
}

async function listConversations(userId) {
  if (mongoReady()) return Conversation.find({ user: userId }).sort({ updatedAt: -1 }).lean();
  const db = await local();
  return db.conversations
    .filter((conversation) => conversation.user === userId)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

async function getConversation(id, userId) {
  if (mongoReady()) {
    try {
      return await Conversation.findOne({ _id: id, user: userId }).lean();
    } catch {
      return null;
    }
  }
  const db = await local();
  return db.conversations.find((item) => item._id === id && item.user === userId) || null;
}

async function updateConversation(id, updates) {
  if (mongoReady()) {
    try {
      return await Conversation.findByIdAndUpdate(
        id,
        { $set: { ...updates, updatedAt: new Date() } },
        { new: true }
      ).lean();
    } catch {
      return null;
    }
  }
  const db = await local();
  const conversation = db.conversations.find((item) => item._id === id);
  if (!conversation) return null;
  Object.assign(conversation, updates, { updatedAt: now() });
  await persist();
  return conversation;
}

async function deleteConversation(id, userId) {
  if (mongoReady()) {
    try {
      const removed = await Conversation.findOneAndDelete({ _id: id, user: userId });
      if (removed) await Message.deleteMany({ conversation: id });
      return Boolean(removed);
    } catch {
      return false;
    }
  }
  const db = await local();
  const index = db.conversations.findIndex((item) => item._id === id && item.user === userId);
  if (index === -1) return false;
  db.conversations.splice(index, 1);
  db.messages = db.messages.filter((message) => message.conversation !== id);
  await persist();
  return true;
}

async function createMessage(data) {
  if (mongoReady()) return plain(await Message.create(data));
  const db = await local();
  const message = {
    _id: newId(),
    rating: 0,
    feedback: '',
    ...data,
    createdAt: now(),
    updatedAt: now()
  };
  db.messages.push(message);
  await persist();
  return message;
}

async function listMessages(conversationId) {
  if (mongoReady()) {
    try {
      return await Message.find({ conversation: conversationId }).sort({ createdAt: 1 }).limit(300).lean();
    } catch {
      return [];
    }
  }
  const db = await local();
  return db.messages
    .filter((message) => message.conversation === conversationId)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

async function listRecentMessages(conversationId, limit) {
  if (mongoReady()) {
    try {
      const rows = await Message.find({ conversation: conversationId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
      return rows.reverse();
    } catch {
      return [];
    }
  }
  const db = await local();
  return db.messages
    .filter((message) => message.conversation === conversationId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit)
    .reverse();
}

async function rateMessage(id, userId, rating, feedback) {
  if (mongoReady()) {
    try {
      return await Message.findOneAndUpdate(
        { _id: id, user: userId, role: 'assistant' },
        { $set: { rating, feedback } },
        { new: true }
      ).lean();
    } catch {
      return null;
    }
  }
  const db = await local();
  const message = db.messages.find(
    (item) => item._id === id && item.user === userId && item.role === 'assistant'
  );
  if (!message) return null;
  message.rating = rating;
  message.feedback = feedback;
  message.updatedAt = now();
  await persist();
  return message;
}

function lastSevenDays() {
  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - offset);
    days.push(date.toISOString().slice(0, 10));
  }
  return days;
}

function formatAnalytics({ totalUsers, totalConversations, totalMessages, rated, dailyRows, ratingRows, recentUsers }) {
  const dailyMap = new Map(dailyRows.map((row) => [row.date, row.count]));
  const ratingMap = new Map(ratingRows.map((row) => [row.rating, row.count]));

  return {
    totals: {
      users: totalUsers,
      conversations: totalConversations,
      messages: totalMessages,
      ratedMessages: rated.count
    },
    averageRating: Number((rated.average || 0).toFixed(1)),
    daily: lastSevenDays().map((date) => ({ date, count: dailyMap.get(date) || 0 })),
    ratings: [1, 2, 3, 4, 5].map((rating) => ({ rating, count: ratingMap.get(rating) || 0 })),
    recentUsers: recentUsers.map((user) => ({
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    }))
  };
}

async function analytics() {
  if (mongoReady()) {
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - 6);

    const [totalUsers, totalConversations, totalMessages, ratedRows, recentUsers, dailyRows, ratingRows] =
      await Promise.all([
        User.countDocuments(),
        Conversation.countDocuments(),
        Message.countDocuments(),
        Message.aggregate([
          { $match: { rating: { $gt: 0 } } },
          { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } }
        ]),
        User.find().sort({ createdAt: -1 }).limit(6).select('name email role createdAt').lean(),
        Message.aggregate([
          { $match: { createdAt: { $gte: since } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              count: { $sum: 1 }
            }
          }
        ]),
        Message.aggregate([
          { $match: { rating: { $gt: 0 } } },
          { $group: { _id: '$rating', count: { $sum: 1 } } }
        ])
      ]);

    const rated = ratedRows[0] || { average: 0, count: 0 };
    return formatAnalytics({
      totalUsers,
      totalConversations,
      totalMessages,
      rated,
      dailyRows: dailyRows.map((row) => ({ date: row._id, count: row.count })),
      ratingRows: ratingRows.map((row) => ({ rating: row._id, count: row.count })),
      recentUsers
    });
  }

  const db = await local();
  const ratedMessages = db.messages.filter((message) => message.rating > 0);
  const average =
    ratedMessages.reduce((sum, message) => sum + message.rating, 0) / (ratedMessages.length || 1);
  const dailyRows = db.messages.map((message) => ({
    date: new Date(message.createdAt).toISOString().slice(0, 10)
  }));
  const dailyMap = new Map();
  dailyRows.forEach((row) => dailyMap.set(row.date, (dailyMap.get(row.date) || 0) + 1));
  const ratingMap = new Map();
  ratedMessages.forEach((message) => {
    ratingMap.set(message.rating, (ratingMap.get(message.rating) || 0) + 1);
  });

  return formatAnalytics({
    totalUsers: db.users.length,
    totalConversations: db.conversations.length,
    totalMessages: db.messages.length,
    rated: { average, count: ratedMessages.length },
    dailyRows: [...dailyMap].map(([date, count]) => ({ date, count })),
    ratingRows: [...ratingMap].map(([rating, count]) => ({ rating, count })),
    recentUsers: db.users
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6)
      .map(({ password, preferences, ...user }) => user)
  });
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  countUsers,
  updateUser,
  createConversation,
  listConversations,
  getConversation,
  updateConversation,
  deleteConversation,
  createMessage,
  listMessages,
  listRecentMessages,
  rateMessage,
  analytics
};
