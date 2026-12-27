require('./config/database');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

const app = express();

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const courseRoutes = require('./routes/courseRoutes');
const quizRoutes = require('./routes/quizRoutes');
const aiRoutes = require('./routes/aiRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Import middleware
const { errorHandler, notFound } = require('./middleware/errorMiddleware');
const authMiddleware = require('./middleware/authMiddleware');

// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
}));

// Rate limiting, stricter for sign-in attempts
const limiter = (max) => rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max,
    message: { error: 'Too many requests', message: 'Please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test',
});

app.use('/api/', limiter(Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 100));
app.use(['/api/auth/login', '/api/auth/register'], limiter(20));

// CORS configuration
app.use(cors({
    origin: [process.env.CLIENT_URL, 'http://localhost:3000'].filter(Boolean),
    credentials: true,
}));

// Body parsing middleware
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV !== 'test') {
    app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'UniMaster API is running',
        timestamp: new Date().toISOString()
    });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware.authenticate, userRoutes);
app.use('/api/courses', authMiddleware.authenticate, courseRoutes);
app.use('/api/quizzes', authMiddleware.authenticate, quizRoutes);
app.use('/api/ai', authMiddleware.authenticate, aiRoutes);
app.use('/api/admin', authMiddleware.authenticate, authMiddleware.requireAdmin, adminRoutes);

// Uploaded course materials, for signed-in users only
app.use('/uploads', authMiddleware.authenticate, express.static(path.join(__dirname, '../uploads')));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
