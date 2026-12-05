const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    preferences: {
      botName: { type: String, default: 'Echo', maxlength: 24 },
      theme: { type: String, enum: ['dawn', 'midnight'], default: 'dawn' },
      category: { type: String, enum: ['casual', 'professional', 'creative'], default: 'casual' }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
