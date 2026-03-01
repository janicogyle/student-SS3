// Load environment variables FIRST (before any other imports)
import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { testConnection } from './config/db';

const PORT = process.env.PORT || 5000;

/**
 * Start the server
 */
const startServer = async () => {
  try {
    // Test database connection
    await testConnection();

    // Start Express server
    app.listen(PORT, () => {
      console.log('==========================================');
      console.log('  GC-GMS SS3 Backend Server');
      console.log('==========================================');
      console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`  Server:      http://localhost:${PORT}`);
      console.log(`  Health:      http://localhost:${PORT}/health`);
      console.log('==========================================');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
