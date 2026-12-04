import app from './app.js';
import env from './config/env.js';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(env.port, () => {
      console.log(`Server running on http://localhost:${env.port} (${env.nodeEnv})`);
    });

    process.on('SIGINT', () => {
      server.close(async () => {
        await mongoose.disconnect();
        console.log('Server shut down cleanly');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error(error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  }
};

startServer();
