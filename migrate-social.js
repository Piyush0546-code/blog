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
        console.log('Starting migration...');

        // Add image_url to posts
        try {
            await client.query('ALTER TABLE posts ADD COLUMN image_url TEXT');
            console.log('Added image_url column to posts table.');
        } catch (e) {
            if (e.code === '42701') {
                console.log('Column image_url already exists in posts table.');
            } else {
                throw e;
            }
        }

        // Create likes table
        await client.query(`
        CREATE TABLE IF NOT EXISTS likes (
            user_id INTEGER NOT NULL REFERENCES users(id),
            post_id INTEGER NOT NULL REFERENCES posts(id),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (user_id, post_id)
        );
    `);
        console.log('Created likes table.');

        // Create reposts table
        await client.query(`
        CREATE TABLE IF NOT EXISTS reposts (
            user_id INTEGER NOT NULL REFERENCES users(id),
            post_id INTEGER NOT NULL REFERENCES posts(id),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (user_id, post_id)
        );
    `);
        console.log('Created reposts table.');

        // Create comments table
        await client.query(`
        CREATE TABLE IF NOT EXISTS comments (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id),
            post_id INTEGER NOT NULL REFERENCES posts(id),
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `);
        console.log('Created comments table.');

        console.log('Migration completed successfully.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

migrate();
