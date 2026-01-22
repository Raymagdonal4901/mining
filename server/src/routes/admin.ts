import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware, adminMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get all users (admin)
router.get('/users', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                username: true,
                role: true,
                balance: true,
                bankQrCode: true,
                createdAt: true,
                _count: { select: { rigs: true } },
            },
            orderBy: { createdAt: 'desc' },
        });

        res.json({ users });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Get all rigs (admin)
router.get('/rigs', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        const rigs = await prisma.oilRig.findMany({
            include: { owner: { select: { id: true, username: true } } },
            orderBy: { purchasedAt: 'desc' },
        });

        res.json({ rigs });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Get user details (admin)
router.get('/users/:id', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;

        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                username: true,
                role: true,
                balance: true,
                bankQrCode: true,
                createdAt: true,
                rigs: true,
            },
        });

        if (!user) return res.status(404).json({ error: 'ไม่พบผู้ใช้งาน' });

        const transactions = await prisma.transaction.findMany({
            where: { userId: id },
            orderBy: { timestamp: 'desc' },
            take: 50,
        });

        res.json({ user, transactions });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Get/Update system config (admin)
router.get('/config', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        let config = await prisma.systemConfig.findUnique({ where: { id: 'system' } });
        if (!config) {
            config = await prisma.systemConfig.create({ data: { id: 'system' } });
        }
        res.json({ config });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

router.put('/config', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        const { receivingQrCode } = req.body;

        await prisma.systemConfig.upsert({
            where: { id: 'system' },
            update: { receivingQrCode },
            create: { id: 'system', receivingQrCode },
        });

        res.json({ message: 'บันทึกสำเร็จ' });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Get notifications
router.get('/notifications', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const notifications = await prisma.notification.findMany({
            where: { userId: req.user!.userId, read: false },
            orderBy: { timestamp: 'desc' },
        });

        res.json({ notifications });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Mark notification as read
router.put('/notifications/:id/read', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;

        await prisma.notification.update({
            where: { id },
            data: { read: true },
        });

        res.json({ message: 'success' });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Get transactions
router.get('/transactions', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const transactions = await prisma.transaction.findMany({
            where: { userId: req.user!.userId },
            orderBy: { timestamp: 'desc' },
            take: 100,
        });

        res.json({ transactions });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Get stats (admin)
router.get('/stats', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        const totalUsers = await prisma.user.count({ where: { role: 'USER' } });
        const totalRigs = await prisma.oilRig.count();

        const rigsData = await prisma.oilRig.aggregate({
            _sum: { investment: true, dailyProfit: true, bonusProfit: true },
        });

        res.json({
            totalUsers,
            totalRigs,
            totalInvestment: rigsData._sum.investment || 0,
            totalDailyProduction: (rigsData._sum.dailyProfit || 0) + (rigsData._sum.bonusProfit || 0),
        });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

export default router;
