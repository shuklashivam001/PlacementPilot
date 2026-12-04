
import app from './app.js';
import env from './config/env.js';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Root route
    app.get('/', (req, res) => {
      res.status(200).json({
        success: true,
        message: 'PlacementPilot Backend is running successfully!',
      });
    });

    // Start server
    const server = app.listen(env.port, '0.0.0.0', () => {
      console.log(
        `Server running on port ${env.port} (${env.nodeEnv})`
      );
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`${signal} received. Shutting down server...`);

      server.close(async () => {
        try {
          await mongoose.disconnect();
          console.log('Server shut down cleanly');
          process.exit(0);
        } catch (error) {
          console.error('Error during shutdown:', error.message);
          process.exit(1);
        }
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

  } catch (error) {
    console.error('Server startup failed:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

startServer();