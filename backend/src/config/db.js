import mongoose from 'mongoose';
import env from './env.js';

const safeErrorMessage = (error) => {
  const message = error?.message || 'Unknown MongoDB connection error';
  return message.replaceAll(env.mongoUri, '[REDACTED]');
};

mongoose.connection.on('connected', () => {
  console.log('MongoDB connected');
});

mongoose.connection.on('error', (error) => {
  console.error(`MongoDB connection error: ${safeErrorMessage(error)}`);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

export const connectDB = async () => {
  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
  } catch (error) {
    throw new Error(safeErrorMessage(error));
  }
};
