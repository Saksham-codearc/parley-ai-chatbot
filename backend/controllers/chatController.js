const store = require('../config/store');
const chatService = require('../services/chatService');

async function listConversations(req, res) {
  const conversations = await store.listConversations(String(req.user._id));
  return res.json({ conversations });
}

async function createConversation(req, res) {
  const allowed = ['casual', 'professional', 'creative'];
  const category = allowed.includes(req.body.category)
    ? req.body.category
    : req.user.preferences?.category || 'casual';

  const conversation = await store.createConversation({
    userId: String(req.user._id),
    title: 'New conversation',
    category
  });

  return res.status(201).json({ conversation });
}

async function getConversation(req, res) {
  const conversation = await store.getConversation(req.params.id, String(req.user._id));
  if (!conversation) return res.status(404).json({ message: 'Conversation not found.' });
  const messages = await store.listMessages(req.params.id);
  return res.json({ conversation, messages });
}

async function deleteConversation(req, res) {
  const removed = await store.deleteConversation(req.params.id, String(req.user._id));
  if (!removed) return res.status(404).json({ message: 'Conversation not found.' });
  return res.json({ ok: true });
}

async function sendMessage(req, res) {
  const result = await chatService.sendMessage({
    userId: String(req.user._id),
    conversationId: req.params.id,
    content: req.body.content,
    io: req.app.get('io'),
    user: req.user
  });
  return res.status(201).json(result);
}

async function rateMessage(req, res) {
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(422).json({ message: 'Rating must be between 1 and 5.' });
  }

  const feedback = String(req.body.feedback || '').trim().slice(0, 500);
  const message = await store.rateMessage(
    req.params.id,
    String(req.user._id),
    rating,
    feedback
  );

  if (!message) return res.status(404).json({ message: 'Message not found.' });
  return res.json({ message });
}

module.exports = {
  listConversations,
  createConversation,
  getConversation,
  deleteConversation,
  sendMessage,
  rateMessage
};
