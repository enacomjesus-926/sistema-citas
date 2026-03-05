const { Client } = require('pg');
const net = require('net');

async function probe() {
    console.log('--- SCANNING ALL LOCAL PORTS ---');

    // Get all listening ports from netstat
    const cp = require('child_process');
    const output = cp.execSync('netstat -ano | findstr LISTENING').toString();
    const ports = [...new Set(output.match(/:[0-9]+/g).map(p => parseInt(p.substring(1))))];

    console.log(`Found ${ports.length} potential ports:`, ports.join(', '));

    for (const port of ports) {
        if (port === 3002) continue; // Skip dev server

        console.log(`\nProbing port ${port}...`);

        const client = new Client({
            host: 'localhost',
            port: port,
            user: 'postgres',
            password: 'postgres', // Based on .env
            database: 'postgres',
            connectionTimeoutMillis: 1000,
        });

        try {
            await client.connect();
            const res = await client.query('SELECT version()');
            console.log(`!!! FOUND POSTGRES ON PORT ${port} !!!`);
            console.log(res.rows[0].version);
            console.log(`USE THIS PORT: ${port}`);
            await client.end();
            process.exit(0);
        } catch (e) {
            // console.log(`Not Postgres or wrong credentials on ${port}: ${e.message.split('\n')[0]}`);
        } finally {
            try { await client.end(); } catch (e) { }
        }
    }
    console.log('\nScan complete. No Postgres found.');
}

probe();
