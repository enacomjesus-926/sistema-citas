
import prisma from '../lib/prisma';

async function main() {
    try {
        const models = await prisma.user.findMany({
            where: { role: 'MODEL' },
            take: 5,
            select: { email: true }
        });
        console.log('---MODELS_START---');
        console.log(JSON.stringify(models));
        console.log('---MODELS_END---');
    } catch (error) {
        console.error('Error finding models:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
