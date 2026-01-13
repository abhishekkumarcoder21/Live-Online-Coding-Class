const mongoose = require('mongoose');

/**
 * Establishes connection to MongoDB
 * Uses environment variable for connection string
 * Includes graceful error handling for production readiness
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // Modern MongoDB driver doesn't need these options but we keep them
      // for compatibility with older versions
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Exit process with failure in production
    // In development, we might want to keep trying
    process.exit(1);
  }
};

module.exports = connectDB;
