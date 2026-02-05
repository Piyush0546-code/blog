const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    user: 'postgres',
    password: 'Us@#456piya',
    database: 'Blog',
    port: 5432,
});

async function migrate() {
    const client = await pool.connect();
    try {
        console.log('Starting migration for follow system and visibility...');

        // Create follows table
        await client.query(`
        CREATE TABLE IF NOT EXISTS follows (
            follower_id INTEGER NOT NULL REFERENCES users(id),
            following_id INTEGER NOT NULL REFERENCES users(id),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (follower_id, following_id)
        );
    `);
        console.log('Created follows table.');

        // Add is_hidden to posts
        try {
            await client.query(`ALTER TABLE posts ADD COLUMN is_hidden BOOLEAN DEFAULT FALSE`);
            console.log('Added is_hidden column to posts table.');
        } catch (e) {
            if (e.code === '42701') {
                console.log('Column is_hidden already exists in posts table.');
            } else {
                throw e;
            }
        }

        console.log('Migration completed successfully.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

migrate();
