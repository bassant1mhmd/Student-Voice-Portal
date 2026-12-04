
require('dotenv').config();

const requiredEnvVars = [
  'DB_SERVER',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'JWT_SECRET',
  'PRIVACY_SECRET',
  'CLIENT_URL'
];

requiredEnvVars.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
});

if (process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long');
}

if (process.env.PRIVACY_SECRET.length < 32) {
  throw new Error('PRIVACY_SECRET must be at least 32 characters long');
}

if (process.env.JWT_SECRET === process.env.PRIVACY_SECRET) {
  throw new Error('JWT_SECRET and PRIVACY_SECRET must be different');
}

const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL,
  db: {
    server: process.env.DB_SERVER,
    port: Number(process.env.DB_PORT || 1433),
    instanceName: process.env.DB_INSTANCE || '',
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
  },
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  privacySecret: process.env.PRIVACY_SECRET,
  adminName: process.env.ADMIN_NAME,
  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD
};

module.exports = config;
