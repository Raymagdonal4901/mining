import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware, adminMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

const MIN_WITHDRAW = 100;
const MAX_WITHDRAW = 100000;

// Create withdrawal request
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { amount } = req.body;

        if (!amount || amount < MIN_WITHDRAW) {
            return res.status(400).json({ error: `ถอนขั้นต่ำ ${MIN_WITHDRAW} บาท` });
        }
        if (amount > MAX_WITHDRAW) {
            return res.status(400).json({ error: `ถอนสูงสุด ${MAX_WITHDRAW.toLocaleString()} บาท ต่อครั้ง` });
        }

        const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
        if (!user) return res.status(404).json({ error: 'ไม่พบผู้ใช้งาน' });

        if (user.balance < amount) {
            return res.status(400).json({ error: 'ยอดเงินไม่เพียงพอ' });
        }

        if (!user.bankQrCode) {
            return res.status(400).json({ error: 'กรุณาผูกบัญชีรับเงินก่อน' });
        }

        // Deduct balance immediately
        await prisma.user.update({
            where: { id: req.user!.userId },
            data: { balance: { decrement: amount } },
        });

        const withdrawal = await prisma.withdrawalRequest.create({
            data: {
                userId: req.user!.userId,
                amount,
                status: 'PENDING',
            },
        });

        await prisma.transaction.create({
            data: {
                userId: req.user!.userId,
                type: 'WITHDRAWAL',
                amount: -amount,
                status: 'PENDING',
                description: 'แจ้งถอนเงิน',
            },
        });

        // Notify admins
        const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
        for (const admin of admins) {
            await prisma.notification.create({
                data: {
                    userId: admin.id,
                    message: `ผู้ใช้ ${user.username} แจ้งถอนเงิน ${amount.toLocaleString()} บาท`,
                    type: 'INFO',
                },
            });
        }

        res.json({ message: 'ส่งคำขอถอนเงินสำเร็จ', withdrawal });
    } catch (error) {
        console.error('Withdrawal error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Get pending withdrawals (admin)
router.get('/pending', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        const withdrawals = await prisma.withdrawalRequest.findMany({
            where: { status: 'PENDING' },
            include: { user: { select: { id: true, username: true, bankQrCode: true } } },
            orderBy: { timestamp: 'desc' },
        });

        res.json({ withdrawals });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Process withdrawal (admin)
router.put('/:id', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // APPROVED or REJECTED

        const withdrawal = await prisma.withdrawalRequest.findUnique({ where: { id } });
        if (!withdrawal) {
            return res.status(404).json({ error: 'ไม่พบคำขอ' });
        }

        if (withdrawal.status !== 'PENDING') {
            return res.status(400).json({ error: 'คำขอนี้ถูกดำเนินการแล้ว' });
        }

        await prisma.withdrawalRequest.update({
            where: { id },
            data: { status },
        });

        if (status === 'APPROVED') {
            await prisma.transaction.updateMany({
                where: { userId: withdrawal.userId, type: 'WITHDRAWAL', status: 'PENDING' },
                data: { status: 'COMPLETED', description: 'ถอนเงินสำเร็จ' },
            });

            await prisma.notification.create({
                data: {
                    userId: withdrawal.userId,
                    message: `ถอนเงิน ${withdrawal.amount.toLocaleString()} บาท สำเร็จ`,
                    type: 'SUCCESS',
                },
            });
        } else {
            // Refund
            await prisma.user.update({
                where: { id: withdrawal.userId },
                data: { balance: { increment: withdrawal.amount } },
            });

            await prisma.transaction.updateMany({
                where: { userId: withdrawal.userId, type: 'WITHDRAWAL', status: 'PENDING' },
                data: { status: 'REJECTED', description: 'การถอนถูกปฏิเสธ' },
            });

            await prisma.transaction.create({
                data: {
                    userId: withdrawal.userId,
                    type: 'REFUND',
                    amount: withdrawal.amount,
                    status: 'COMPLETED',
                    description: 'คืนเงิน: การถอนถูกปฏิเสธ',
                },
            });

            await prisma.notification.create({
                data: {
                    userId: withdrawal.userId,
                    message: `การถอน ${withdrawal.amount.toLocaleString()} บาท ถูกปฏิเสธ (เงินคืนแล้ว)`,
                    type: 'ERROR',
                },
            });
        }

        res.json({ message: status === 'APPROVED' ? 'อนุมัติสำเร็จ' : 'ปฏิเสธสำเร็จ' });
    } catch (error) {
        console.error('Process withdrawal error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

export default router;
