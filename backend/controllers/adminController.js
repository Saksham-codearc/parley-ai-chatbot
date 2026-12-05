const store = require('../config/store');

async function analytics(req, res) {
  const data = await store.analytics();
  return res.json(data);
}

module.exports = { analytics };
