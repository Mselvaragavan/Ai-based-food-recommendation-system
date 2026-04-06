const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./utils/database');

// Load environment variables
dotenv.config();

// Database will be connected below before starting server

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const doctorRoutes = require('./routes/doctor');
const mealPlanRoutes = require('./routes/mealplan');
const adminRoutes = require('./routes/admin');
const testRoutes = require('./routes/test');
const homeKitchenRoutes = require('./routes/homeKitchen');
const orderRoutes = require('./routes/order');
const chatRoutes = require('./routes/chat');

// Basic route
app.get('/', (req, res) => {
  res.json({
    message: 'Food Recommendation System API',
    status: 'Server is running successfully'
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/patients', doctorRoutes);
app.use('/api/mealplan', mealPlanRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/test', testRoutes);
app.use('/api/homekitchen', homeKitchenRoutes);
app.use('/api/order', orderRoutes);
app.use('/api/chat', chatRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const startServer = async () => {
  // Connect to the database concurrently
  if (process.env.NODE_ENV !== 'test') {
    try {
      await connectDB();
    } catch (err) {
      console.error("Database initialization failed:", err);
    }
  }

  // Vercel Serverless Functions natively handle incoming HTTP requests on the exported 'app'
  // Therefore, we should NOT call app.listen() if we are deployed on Vercel.
  if (!process.env.VERCEL) {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  }
};

startServer();

module.exports = app;