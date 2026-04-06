// Test setup file
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables for tests
dotenv.config();

// Increase timeout for database operations
jest.setTimeout(30000);

// Global test setup
beforeAll(async () => {
  // Set test environment variables
  process.env.NODE_ENV = 'test';
  
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing';
  }
  process.env.JWT_EXPIRES_IN = '1h';
  
  // Close any existing connections
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  
  const mongoUri = process.env.MONGODB_TEST_URI;
  if (!mongoUri) {
    console.error('MONGODB_TEST_URI is not defined in the environment variables.');
    process.exit(1);
  }
  
  // Connect to the test database
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  // Clean up database connection
  if (mongoose.connection.readyState !== 0) {
    // Optionally clear collections here if needed
    // const collections = mongoose.connection.collections;
    // for (const key in collections) {
    //   const collection = collections[key];
    //   await collection.deleteMany();
    // }
    
    await mongoose.connection.close();
  }
});