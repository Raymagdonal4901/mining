import { PrismaClient } from '@prisma/client';
import { hashPassword, hashPin } from './utils/hash.js';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create admin user
    const adminExists = await prisma.user.findUnique({ where: { username: 'ray' } });

    if (!adminExists) {
        const passwordHash = await hashPassword('ray');
        const pinHash = await hashPin('4901');

        await prisma.user.create({
            data: {
                username: 'ray',
                passwordHash,
                pinHash,
                role: 'ADMIN',
                balance: 1000000,
            },
        });
        console.log('✅ Admin user created: ray / ray / 4901');
    } else {
        console.log('ℹ️ Admin user already exists');
    }

    // Create system config
    await prisma.systemConfig.upsert({
        where: { id: 'system' },
        update: {},
        create: { id: 'system' },
    });

    console.log('✅ Seeding complete!');
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
