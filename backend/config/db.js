const mongoose = require('mongoose');
const { MONGODB_URI } = require('./env');

async function connectDB() {
  if (!MONGODB_URI) {
    console.log('MongoDB URI not set. Using the local file store.');
    return false;
  }

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 4000 });
    console.log('MongoDB connected.');
    return true;
  } catch (error) {
    console.warn(`MongoDB unavailable (${error.message}). Using the local file store.`);
    return false;
  }
}

module.exports = { connectDB };
