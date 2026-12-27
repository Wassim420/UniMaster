const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

/**
 * Read a signing secret. Production must set it; in development a random one is
 * used, so tokens stop working whenever the server restarts.
 */
const readSecret = (name) => {
    if (process.env[name]) return process.env[name];
    if (process.env.NODE_ENV === 'production') throw new Error(`Set ${name} in the environment.`);
    console.warn(`${name} is not set. Using a temporary one.`);
    return crypto.randomBytes(32).toString('hex');
};

// JWT Configuration
const JWT_SECRET = readSecret('JWT_SECRET');
const JWT_REFRESH_SECRET = readSecret('JWT_REFRESH_SECRET');
const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';
const JWT_REFRESH_EXPIRE = process.env.JWT_REFRESH_EXPIRE || '30d';
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS) || 12;

// Generate JWT Token
const generateToken = (payload) => {
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: JWT_EXPIRE,
        issuer: 'unimaster.edu'
    });
};

// Generate Refresh Token
const generateRefreshToken = (payload) => {
    return jwt.sign(payload, JWT_REFRESH_SECRET, {
        expiresIn: JWT_REFRESH_EXPIRE,
        issuer: 'unimaster.edu'
    });
};

// Verify JWT Token
const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        throw new Error('Invalid or expired token');
    }
};

// Verify Refresh Token
const verifyRefreshToken = (token) => {
    try {
        return jwt.verify(token, JWT_REFRESH_SECRET);
    } catch (error) {
        throw new Error('Invalid or expired refresh token');
    }
};

// Hash Password
const hashPassword = async (password) => {
    try {
        return await bcrypt.hash(password, BCRYPT_ROUNDS);
    } catch (error) {
        throw new Error('Password hashing failed');
    }
};

// Compare Password
const comparePassword = async (password, hashedPassword) => {
    try {
        return await bcrypt.compare(password, hashedPassword);
    } catch (error) {
        throw new Error('Password comparison failed');
    }
};

// Token payload structure
const createTokenPayload = (user) => {
    return {
        id: user.id,
        role: user.role,
        tokenVersion: user.token_version
    };
};

// Refresh token payload
const createRefreshTokenPayload = (user) => {
    return {
        id: user.id,
        email: user.email,
        tokenVersion: user.token_version
    };
};

module.exports = {
    generateToken,
    generateRefreshToken,
    verifyToken,
    verifyRefreshToken,
    hashPassword,
    comparePassword,
    createTokenPayload,
    createRefreshTokenPayload
};