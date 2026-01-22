import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware, adminMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

const MIN_DEPOSIT = 100;

// Create deposit request
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { amount, slipImage } = req.body;

        if (!amount || amount < MIN_DEPOSIT) {
            return res.status(400).json({ error: `ฝากขั้นต่ำ ${MIN_DEPOSIT} บาท` });
        }

        const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
        if (!user) return res.status(404).json({ error: 'ไม่พบผู้ใช้งาน' });

        const deposit = await prisma.depositRequest.create({
            data: {
                userId: req.user!.userId,
                amount,
                slipImage,
                status: 'PENDING',
            },
        });

        // Create pending transaction
        await prisma.transaction.create({
            data: {
                userId: req.user!.userId,
                type: 'DEPOSIT',
                amount,
                status: 'PENDING',
                description: 'รอตรวจสอบการฝากเงิน',
            },
        });

        // Notify admins
        const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
        for (const admin of admins) {
            await prisma.notification.create({
                data: {
                    userId: admin.id,
                    message: `ผู้ใช้ ${user.username} แจ้งฝากเงิน ${amount.toLocaleString()} บาท`,
                    type: 'INFO',
                },
            });
        }

        res.json({ message: 'ส่งคำขอฝากเงินสำเร็จ', deposit });
    } catch (error) {
        console.error('Deposit error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Get pending deposits (admin)
router.get('/pending', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        const deposits = await prisma.depositRequest.findMany({
            where: { status: 'PENDING' },
            include: { user: { select: { id: true, username: true } } },
            orderBy: { timestamp: 'desc' },
        });

        res.json({ deposits });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Process deposit (admin)
router.put('/:id', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // APPROVED or REJECTED

        const deposit = await prisma.depositRequest.findUnique({ where: { id } });
        if (!deposit) {
            return res.status(404).json({ error: 'ไม่พบคำขอ' });
        }

        if (deposit.status !== 'PENDING') {
            return res.status(400).json({ error: 'คำขอนี้ถูกดำเนินการแล้ว' });
        }

        // Update deposit status
        await prisma.depositRequest.update({
            where: { id },
            data: { status },
        });

        if (status === 'APPROVED') {
            // Add balance
            await prisma.user.update({
                where: { id: deposit.userId },
                data: { balance: { increment: deposit.amount } },
            });

            // Update transaction to completed
            await prisma.transaction.updateMany({
                where: { userId: deposit.userId, type: 'DEPOSIT', status: 'PENDING' },
                data: { status: 'COMPLETED', description: 'ฝากเงินสำเร็จ' },
            });

            await prisma.notification.create({
                data: {
                    userId: deposit.userId,
                    message: `ฝากเงินสำเร็จ ${deposit.amount.toLocaleString()} บาท`,
                    type: 'SUCCESS',
                },
            });
        } else {
            // Rejected
            await prisma.transaction.updateMany({
                where: { userId: deposit.userId, type: 'DEPOSIT', status: 'PENDING' },
                data: { status: 'REJECTED', description: 'การฝากเงินถูกปฏิเสธ' },
            });

            await prisma.notification.create({
                data: {
                    userId: deposit.userId,
                    message: `การฝากเงิน ${deposit.amount.toLocaleString()} บาท ถูกปฏิเสธ`,
                    type: 'ERROR',
                },
            });
        }

        res.json({ message: status === 'APPROVED' ? 'อนุมัติสำเร็จ' : 'ปฏิเสธสำเร็จ' });
    } catch (error) {
        console.error('Process deposit error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

export default router;
