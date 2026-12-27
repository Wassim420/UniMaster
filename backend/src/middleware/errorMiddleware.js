const fs = require('fs');
const path = require('path');
const winston = require('winston');
const { ValidationError, UniqueViolationError, ForeignKeyViolationError, DataError } = require('objection');

const LOG_DIR = path.join(__dirname, '../../logs');
fs.mkdirSync(LOG_DIR, { recursive: true });

// Configure Winston logger
const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
    ),
    defaultMeta: { service: 'unimaster-api' },
    silent: process.env.NODE_ENV === 'test',
    transports: [
        new winston.transports.File({ filename: path.join(LOG_DIR, 'error.log'), level: 'error' }),
        new winston.transports.File({ filename: path.join(LOG_DIR, 'combined.log') }),
    ],
});

// Add console transport in development
if (process.env.NODE_ENV === 'development') {
    logger.add(new winston.transports.Console({
        format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
        )
    }));
}

// Error handling middleware
const errorHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);
    const reply = (status, error, message) => res.status(status).json({ error, message });

    if (err instanceof ValidationError) return reply(400, 'Validation failed', err.message);
    if (err instanceof UniqueViolationError) return reply(409, 'Duplicate entry', `${err.columns.join(', ')} already exists`);
    if (err instanceof ForeignKeyViolationError) return reply(400, 'Bad request', 'A referenced record does not exist');
    // For example an id that is not a UUID
    if (err instanceof DataError) return reply(400, 'Bad request', 'Invalid value');
    if (err.name === 'MulterError') return reply(400, 'File upload error', err.message);

    const status = err.statusCode || err.status || 500;
    if (status < 500) return reply(status, 'Bad request', err.message);

    logger.error({
        message: err.message,
        stack: err.stack,
        method: req.method,
        url: req.originalUrl,
        userId: req.user?.id
    });
    return reply(status, 'Internal server error', 'Something went wrong');
};

// 404 Not Found middleware
const notFound = (req, res) => {
    res.status(404).json({
        error: 'Not found',
        message: `Cannot ${req.method} ${req.originalUrl}`
    });
};

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = { errorHandler, notFound, asyncHandler, logger };
