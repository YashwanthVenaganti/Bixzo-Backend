const dotenv = require('dotenv');
dotenv.config();

const http = require('http');
const app = require('./app');
const db = require('./models');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const startServer = async () => {
  try {
    await db.connectDB();

await db.sequelize.sync({ alter: true });

    console.log('Database models synchronized successfully');

    server.listen(PORT, () => {
      console.log('BIXZO BACKEND API');
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log(`Port: ${PORT}`);
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Health: http://localhost:${PORT}/health`);
      console.log(`API Base: http://localhost:${PORT}/api/v1`);
    });
  } catch (error) {
    console.error('Server startup failed:', error);
    process.exit(1);
  }
};

startServer();