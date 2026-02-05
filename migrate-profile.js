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
        console.log('Starting migration for profile settings...');

        const columns = [
            { name: 'bio', type: 'TEXT' },
            { name: 'avatar_url', type: 'TEXT' },
            { name: 'is_private', type: 'BOOLEAN DEFAULT FALSE' }
        ];

        for (const col of columns) {
            try {
                await client.query(`ALTER TABLE users ADD COLUMN ${col.name} ${col.type}`);
                console.log(`Added ${col.name} column to users table.`);
            } catch (e) {
                if (e.code === '42701') {
                    console.log(`Column ${col.name} already exists in users table.`);
                } else {
                    throw e;
                }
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
