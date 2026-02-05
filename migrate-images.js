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
        console.log('Starting migration for multiple images...');

        // 1. Add new column
        await client.query(`ALTER TABLE posts ADD COLUMN IF NOT EXISTS image_urls TEXT[] DEFAULT '{}'`);
        console.log('Added image_urls column.');

        // 2. Migrate data
        await client.query(`
        UPDATE posts 
        SET image_urls = ARRAY[image_url] 
        WHERE image_url IS NOT NULL AND image_url != ''
    `);
        console.log('Migrated existing image URLs.');

        // 3. Drop old column (optional, but cleaner)
        await client.query(`ALTER TABLE posts DROP COLUMN IF EXISTS image_url`);
        console.log('Dropped old image_url column.');

        console.log('Migration completed successfully.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

migrate();
