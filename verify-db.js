const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    user: 'postgres',
    password: 'Us@#456piya',
    database: 'Blog',
    port: 5432,
});

async function verify() {
    try {
        console.log('Connecting to database...');
        const client = await pool.connect();
        console.log('Connected successfully!');

        const res = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);

        console.log('Tables found:', res.rows.map(r => r.table_name));

        const requiredTables = ['users', 'posts'];
        const foundTables = res.rows.map(r => r.table_name);

        if (requiredTables.every(t => foundTables.includes(t))) {
            console.log('All required tables exist.');
        } else {
            console.error('Missing tables. Found:', foundTables);
            process.exit(1);
        }

        client.release();
        await pool.end();
    } catch (err) {
        console.error('Verification failed:', err);
        process.exit(1);
    }
}

verify();
