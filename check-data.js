const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    user: 'postgres',
    password: 'Us@#456piya',
    database: 'Blog',
    port: 5432,
});

async function check() {
    const client = await pool.connect();
    try {
        console.log('Checking posts data...');
        const res = await client.query('SELECT id, title, image_urls FROM posts LIMIT 5');
        console.log('Posts:', JSON.stringify(res.rows, null, 2));
    } catch (err) {
        console.error('Error:', err);
    } finally {
        client.release();
        pool.end();
    }
}

check();
