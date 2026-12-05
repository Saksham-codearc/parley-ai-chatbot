const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'New conversation', maxlength: 80 },
    category: { type: String, enum: ['casual', 'professional', 'creative'], default: 'casual' },
    lastMessage: { type: String, default: '', maxlength: 160 },
    messageCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Conversation', conversationSchema);
