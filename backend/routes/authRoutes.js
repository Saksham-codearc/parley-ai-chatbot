const express = require('express');
const { body } = require('express-validator');
const wrap = require('../middleware/async');
const validate = require('../middleware/validate');
const { auth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');
const controller = require('../controllers/authController');

const router = express.Router();

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 40 }).withMessage('Name must be 2-40 characters.'),
    body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
    body('password').isLength({ min: 6, max: 72 }).withMessage('Password must be at least 6 characters.')
  ],
  validate,
  wrap(controller.register)
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.')
  ],
  validate,
  wrap(controller.login)
);

router.get('/me', auth, wrap(controller.me));

router.patch(
  '/preferences',
  auth,
  [
    body('botName').optional().trim().isLength({ min: 1, max: 24 }).withMessage('Bot name must be 1-24 characters.'),
    body('theme').optional().isIn(['dawn', 'midnight']).withMessage('Choose a valid theme.'),
    body('category').optional().isIn(['casual', 'professional', 'creative']).withMessage('Choose a valid category.')
  ],
  validate,
  wrap(controller.updatePreferences)
);

module.exports = router;
