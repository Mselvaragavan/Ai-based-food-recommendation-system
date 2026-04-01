const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod = null;

const connectDB = async () => {
  try {
    console.log("Setting up a completely automated Local Database for you... (Please wait a few seconds)");
    mongod = await MongoMemoryServer.create();
    const mongoUri = mongod.getUri();

    const conn = await mongoose.connect(mongoUri);

    console.log(`✅ Automated MongoDB Connected Securely: ${conn.connection.host}`);

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
        if (mongod) {
          await mongod.stop();
        }
        console.log('Automated MongoDB shut down securely.');
        process.exit(0);
      } catch (err) {
        console.error('Error during MongoDB disconnection:', err);
        process.exit(1);
      }
    });

    return conn;
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
};

module.exports = connectDB;