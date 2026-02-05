const { Client } = require('pg');

const client = new Client({
    host: 'localhost',
    user: 'postgres',
    password: 'Us@#456piya',
    database: 'postgres', // Connect to default postgres DB
    port: 5432,
});

async function setup() {
    try {
        await client.connect();

        // Check if database exists
        const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'Blog'");

        if (res.rowCount === 0) {
            console.log('Database "Blog" does not exist. Creating...');
            await client.query('CREATE DATABASE "Blog"');
            console.log('Database "Blog" created successfully.');
        } else {
            console.log('Database "Blog" already exists.');
        }
    } catch (err) {
        console.error('Setup failed:', err);
    } finally {
        await client.end();
    }
}

setup();
