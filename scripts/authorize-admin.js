const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

// Manually load .env to avoid environment loading issues in this shell
const envPath = path.join(__dirname, '..', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const dbUrlMatch = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);
const dbUrl = dbUrlMatch ? dbUrlMatch[1] : null;

if (!dbUrl) {
    console.error('DATABASE_URL not found in .env');
    process.exit(1);
}

process.env.DATABASE_URL = dbUrl;
const prisma = new PrismaClient();

async function main() {
    const email = 'alvarez926@gmail.com'

    console.log(`Checking user: ${email}...`)

    try {
        const user = await prisma.user.upsert({
            where: { email },
            update: { role: 'ADMIN' },
            create: {
                email,
                passwordHash: '$2b$10$R9h/lYyVv.L/8g9n5gG/OuYQeR.W0F.R.R.R.R.R.R.R.R.R.R.', // Placeholder hash for '123456' - USER SHOULD CHANGE
                role: 'ADMIN'
            }
        })

        console.log(`User ${email} authorized as ADMIN. ID: ${user.id}`)

        // Update Profile if exists
        const profile = await prisma.profile.findFirst({ where: { userId: user.id } })
        if (profile) {
            await prisma.profile.update({
                where: { id: profile.id },
                data: { status: 'ACTIVE' }
            })
            console.log('Profile updated to ACTIVE.')
        }
    } catch (error) {
        console.error('Error authorizing admin:', error)
        process.exit(1)
    } finally {
        await prisma.$disconnect()
    }
}

main()
