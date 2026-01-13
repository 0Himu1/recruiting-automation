import mongoose from 'mongoose';
import { env } from './env';

const MONGO_URI = env.MONGO_URI;

class Database {
  private static instance: mongoose.Connection;

  public static getConnection(): mongoose.Connection {
    if (!Database.instance) {
      mongoose.connect(MONGO_URI);
      
      Database.instance = mongoose.connection;

      Database.instance.on('connected', () => {
        console.log('🍀 MongoDB connected successfully');
      });

      Database.instance.on('error', (err) => {
        console.error(`MongoDB connection error: ${err}`);
      });
    }
    return Database.instance;
  }
}

export default Database;
