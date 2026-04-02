'use strict';

const express = require('express');
const path    = require('path');

const config         = require('./config');
const logger         = require('./utils/logger');
const corsMiddleware = require('./middleware/cors.middleware');
const requestLogger  = require('./middleware/logger.middleware');
const errorHandler   = require('./middleware/errorHandler.middleware');
const notFound       = require('./middleware/notFound.middleware');
const { apiLimiter } = require('./middleware/rateLimit.middleware');
const apiRoutes      = require('./routes');
const healthRoutes   = require('./routes/health.routes');

const app = express();

app.use(corsMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(requestLogger);

app.use('/health', healthRoutes);
app.use('/api',    apiLimiter, apiRoutes);

app.use(express.static(path.join(__dirname, 'build')));
app.get('*', (req, res) =>
  res.sendFile(path.join(__dirname, 'build', 'index.html'))
);

app.use(notFound);
app.use(errorHandler);

const server = app.listen(config.port, () => {
  logger.info(`Environment : ${config.env}`);
  logger.info(`Server      : http://localhost:${config.port}`);
  logger.info(`API         : http://localhost:${config.port}/api`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    logger.error(`Port ${config.port} is already in use.`);
    process.exit(1);
  } else {
    throw err;
  }
});

module.exports = app;