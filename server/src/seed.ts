import { PrismaClient } from '@prisma/client';
import { hashPassword, hashPin } from './utils/hash.js';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create admin user
    const adminExists = await prisma.user.findUnique({ where: { username: 'admin' } });

    if (!adminExists) {
        const passwordHash = await hashPassword('admin');
        const pinHash = await hashPin('1234');

        await prisma.user.create({
            data: {
                username: 'admin',
                passwordHash,
                pinHash,
                role: 'ADMIN',
                balance: 1000000,
            },
        });
        console.log('✅ Admin user created: admin / admin / 1234');
    }

    // Create SUPER admin user (Backup)
    const superAdminExists = await prisma.user.findUnique({ where: { username: 'superadmin' } });
    if (!superAdminExists) {
        const passwordHash = await hashPassword('password');
        const pinHash = await hashPin('8888');

        await prisma.user.create({
            data: {
                username: 'superadmin',
                passwordHash,
                pinHash,
                role: 'ADMIN',
                balance: 9999999,
            },
        });
        console.log('✅ Super Admin created: superadmin / password / 8888');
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
