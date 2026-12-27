const app = require('./src/app');
const { db } = require('./src/config/database');

const PORT = process.env.PORT || 5000;

async function start() {
    try {
        await db.raw('SELECT 1');
    } catch (error) {
        console.error(`Cannot connect to the database: ${error.message}`);
        process.exit(1);
    }
    app.listen(PORT, () => console.log(`UniMaster API running on http://localhost:${PORT}`));
}

start();
