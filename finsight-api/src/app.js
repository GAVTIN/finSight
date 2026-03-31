const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const config = require('./config/env');
const connectDB = require('./config/db');
const rateLimiter = require('./middlewares/rateLimiter.middleware');
const errorHandler = require('./middlewares/errorHandler.middleware');
const v1Routes = require('./routes/v1/index');
const { startHealthCheckJob } = require('./jobs/portfolioHealthCheck.job');
const logger = require('./utils/logger');

const app = express();

// --- Security & parsing middleware (Session 4: order matters) ---
app.use(helmet());
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// --- Rate limiting (Session 2: closure-based) ---
app.use('/api', rateLimiter(100, 60 * 1000));

// --- API routes ---
app.use('/api/v1', v1Routes);

// --- Health check endpoint ---
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), env: config.nodeEnv });
});

// --- 404 handler ---
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// --- Global error handler (must be last — Session 4) ---
app.use(errorHandler);

// --- Unhandled promise rejections safety net (Session 8) ---
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason);
  process.exit(1);
});

// --- Boot ---
const start = async () => {
  await connectDB();
  startHealthCheckJob();
  app.listen(config.port, () => {
    logger.info(`FinSight API running on port ${config.port} [${config.nodeEnv}]`);
  });
};

start();

module.exports = app;
