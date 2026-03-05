const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require("@prisma/adapter-pg");
const pg = require("pg");
require('dotenv').config({ path: './.env' });

async function main() {
    console.log('--- DATABASE DIAGNOSTICS ---');
    console.log('URL found:', process.env.DATABASE_URL ? 'YES' : 'NO');

    // Try both ports
    const ports = [51214, 5130, 5432, 54321];

    for (const port of ports) {
        console.log(`\nTesting connection to port ${port}...`);
        const url = process.env.DATABASE_URL.replace(/:[0-9]+\//, `:${port}/`);

        const pool = new pg.Pool({ connectionString: url, connectionTimeoutMillis: 2000 });
        const adapter = new PrismaPg(pool);
        const prisma = new PrismaClient({ adapter });

        try {
            const tables = await prisma.$queryRawUnsafe(`
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public'
                ORDER BY table_name;
            `);
            console.log(`SUCCESS on port ${port}!`);
            console.table(tables);

            // If found profiles table, show columns
            if (tables.some(t => t.table_name === 'profiles')) {
                const columns = await prisma.$queryRawUnsafe(`
                    SELECT column_name, data_type 
                    FROM information_schema.columns 
                    WHERE table_name = 'profiles'
                    ORDER BY ordinal_position;
                `);
                console.table(columns);
            }

            console.log(`USE THIS PORT: ${port}`);
            break; // Stop if success
        } catch (e) {
            console.error(`FAILED on port ${port}:`, e.message);
        } finally {
            await pool.end();
        }
    }
}

main();
