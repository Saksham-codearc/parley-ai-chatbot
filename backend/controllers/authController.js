const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const store = require('../config/store');

const signToken = (user) =>
  jwt.sign({ id: String(user._id), role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN
  });

const publicUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  preferences: user.preferences,
  createdAt: user.createdAt
});

async function register(req, res) {
  const name = req.body.name.trim();
  const email = req.body.email.toLowerCase();
  const existing = await store.findUserByEmail(email);
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const firstAccount = (await store.countUsers()) === 0;
  const adminEmail = env.ADMIN_EMAIL && email === env.ADMIN_EMAIL;
  const password = await bcrypt.hash(req.body.password, 10);

  const user = await store.createUser({
    name,
    email,
    password,
    role: firstAccount || adminEmail ? 'admin' : 'user',
    preferences: { botName: 'Echo', theme: 'dawn', category: 'casual' }
  });

  return res.status(201).json({ token: signToken(user), user: publicUser(user) });
}

async function login(req, res) {
  const email = req.body.email.toLowerCase();
  const user = await store.findUserByEmail(email);
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  return res.json({ token: signToken(user), user: publicUser(user) });
}

async function me(req, res) {
  return res.json({ user: publicUser(req.user) });
}

async function updatePreferences(req, res) {
  const { botName, theme, category } = req.body;
  const preferences = { ...(req.user.preferences || {}) };

  if (botName !== undefined) preferences.botName = botName.trim();
  if (theme !== undefined) preferences.theme = theme;
  if (category !== undefined) preferences.category = category;

  const user = await store.updateUser(String(req.user._id), { preferences });
  if (!user) return res.status(404).json({ message: 'Account not found.' });
  return res.json({ user: publicUser(user) });
}

module.exports = { register, login, me, updatePreferences };
