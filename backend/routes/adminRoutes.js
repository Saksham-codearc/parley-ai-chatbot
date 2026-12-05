const express = require('express');
const wrap = require('../middleware/async');
const { auth, admin } = require('../middleware/auth');
const controller = require('../controllers/adminController');

const router = express.Router();
router.use(auth, admin);

router.get('/analytics', wrap(controller.analytics));

module.exports = router;
