
const crypto = require('crypto');
const config = require('../config/env');

const computeOwnerKey = (userId) =>
  crypto
    .createHmac('sha256', config.privacySecret)
    .update(String(userId))
    .digest('hex');

module.exports = { computeOwnerKey };
