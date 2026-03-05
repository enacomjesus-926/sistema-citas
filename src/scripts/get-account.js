
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const pg = require('pg');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env.local') });
dotenv.config({ path: path.join(__dirname, '../../.env') });

async function main() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
        console.error('DATABASE_URL not found');
        process.exit(1);
    }

    const pool = new pg.Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    const prisma = new PrismaClient({ adapter });

    try {
        const models = await prisma.user.findMany({
            where: { role: 'MODEL' },
            take: 1,
            select: { email: true }
        });

        if (models.length > 0) {
            console.log('---MODEL_ACCOUNT---');
            console.log(`Email: ${models[0].email}`);
            console.log('Password: (Usa la contraseña que definiste en el registro o prueba con 123456 si es seed)');
        } else {
            console.log('No se encontraron modelos. ¿Quieres que cree una de prueba?');
        }
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
