const LOG_LEVELS = { info: '💬', warn: '⚠️', error: '🔴' };

const logger = {
  info: (msg, data) => console.log(`${LOG_LEVELS.info} [${new Date().toISOString()}] ${msg}`, data ?? ''),
  warn: (msg, data) => console.warn(`${LOG_LEVELS.warn} [${new Date().toISOString()}] ${msg}`, data ?? ''),
  error: (msg, err) => console.error(`${LOG_LEVELS.error} [${new Date().toISOString()}] ${msg}`, err ?? ''),
};

/**
 * Express request logger middleware
 */
function requestLogger(req, res, next) {
  logger.info(`${req.method} ${req.path}`);
  next();
}

module.exports = { ...logger, requestLogger };
