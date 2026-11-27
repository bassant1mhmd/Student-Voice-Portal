
const jwt = require('jsonwebtoken');
const config = require('../config/env');

const generateToken = (userId) =>
  jwt.sign({ id: userId }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
    algorithm: 'HS256'
  });

module.exports = generateToken;
