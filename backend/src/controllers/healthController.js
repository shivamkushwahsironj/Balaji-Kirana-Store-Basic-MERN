import mongoose from 'mongoose';

export const healthCheck = async (req, res) => {
  try {
    const dbStatus = mongoose.connection.readyState;
    const dbStatusText = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    }[dbStatus] || 'unknown';

    res.json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      database: {
        status: dbStatusText,
        name: mongoose.connection.name,
        host: mongoose.connection.host,
        port: mongoose.connection.port
      },
      uptime: process.uptime(),
      memory: process.memoryUsage()
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
};

export const deepHealthCheck = async (req, res) => {
  try {
    // Test database connection with a simple query
    const dbTest = await mongoose.connection.db.admin().ping();
    
    // Get some stats
    const userCount = await mongoose.connection.db.collection('users').countDocuments();
    const productCount = await mongoose.connection.db.collection('products').countDocuments();

    res.json({
      status: 'OK',
      database: {
        connected: dbStatus === 1,
        ping: dbTest,
        collections: await mongoose.connection.db.listCollections().toArray(),
        stats: {
          users: userCount,
          products: productCount
        }
      },
      system: {
        platform: process.platform,
        nodeVersion: process.version,
        uptime: process.uptime()
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      error: error.message
    });
  }
};

