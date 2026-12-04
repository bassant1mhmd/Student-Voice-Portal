// Load environment variables
const config = require('./config/env');

// Import database connection
const { connectDB } = require('./config/db');

// Import Express app
const app = require('./app');

// Start server
const startServer = async () => {
  try {
    // Connect to SQL Server first
    await connectDB();

    // Start listening for requests
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
      console.log(`Environment: ${config.nodeEnv}`);
    });

  } catch (error) {
    console.error('Server startup error:', error.message);
    process.exit(1);
  }
};

startServer();