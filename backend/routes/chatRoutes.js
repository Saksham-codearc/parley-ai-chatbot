const express = require('express');
const { body } = require('express-validator');
const wrap = require('../middleware/async');
const validate = require('../middleware/validate');
const { auth } = require('../middleware/auth');
const { messageLimiter } = require('../middleware/rateLimit');
const controller = require('../controllers/chatController');

const router = express.Router();
router.use(auth);

router.get('/conversations', wrap(controller.listConversations));

router.post(
  '/conversations',
  [body('category').optional().isIn(['casual', 'professional', 'creative'])],
  validate,
  wrap(controller.createConversation)
);

router.get('/conversations/:id', wrap(controller.getConversation));
router.delete('/conversations/:id', wrap(controller.deleteConversation));

router.post(
  '/conversations/:id/messages',
  messageLimiter,
  [
    body('content')
      .trim()
      .isLength({ min: 1, max: 2000 })
      .withMessage('Message must be between 1 and 2000 characters.')
  ],
  validate,
  wrap(controller.sendMessage)
);

router.patch(
  '/messages/:id/rating',
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('feedback').optional().isLength({ max: 500 }).withMessage('Feedback is too long.')
  ],
  validate,
  wrap(controller.rateMessage)
);

module.exports = router;
