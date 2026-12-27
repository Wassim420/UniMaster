const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { types } = require('pg');

// PostgreSQL returns NUMERIC as text by default; GPA and scores need real numbers
types.setTypeParser(types.builtins.NUMERIC, parseFloat);

const config = {
    client: 'pg',
    connection: {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 5432,
        database: process.env.DB_NAME || 'unimaster_db',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
        ssl: process.env.DB_SSL === 'true',
    },
    migrations: { directory: path.join(__dirname, 'migrations'), tableName: 'knex_migrations' },
    seeds: { directory: path.join(__dirname, 'seeds') },
    pool: { min: 0, max: 10 },
};

module.exports = { development: config, test: config, production: config };
