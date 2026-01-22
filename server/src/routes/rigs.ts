import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Rarity settings (same as frontend)
const RARITY_SETTINGS = {
    COMMON: { chance: 80, bonus: 0.1 },
    RARE: { chance: 11, bonus: 0.5 },
    SUPER_RARE: { chance: 5, bonus: 1.5 },
    EPIC: { chance: 3, bonus: 5.0 },
    LEGENDARY: { chance: 1, bonus: 15.0 },
};

const calculateLoot = (): { rarity: string; bonus: number } => {
    const rand = Math.random() * 100;
    if (rand < 80) return { rarity: 'COMMON', bonus: RARITY_SETTINGS.COMMON.bonus };
    if (rand < 91) return { rarity: 'RARE', bonus: RARITY_SETTINGS.RARE.bonus };
    if (rand < 96) return { rarity: 'SUPER_RARE', bonus: RARITY_SETTINGS.SUPER_RARE.bonus };
    if (rand < 99) return { rarity: 'EPIC', bonus: RARITY_SETTINGS.EPIC.bonus };
    return { rarity: 'LEGENDARY', bonus: RARITY_SETTINGS.LEGENDARY.bonus };
};

// Get my rigs
router.get('/', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const rigs = await prisma.oilRig.findMany({
            where: { ownerId: req.user!.userId },
            orderBy: { purchasedAt: 'desc' },
        });

        res.json({ rigs });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Purchase new rig
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { name, price, dailyProfit, durationMonths } = req.body;

        // Get user balance
        const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
        if (!user) {
            return res.status(404).json({ error: 'ไม่พบผู้ใช้งาน' });
        }

        if (user.balance < price) {
            return res.status(400).json({ error: 'ยอดเงินไม่เพียงพอ' });
        }

        // Check rig limit
        const rigCount = await prisma.oilRig.count({ where: { ownerId: req.user!.userId } });
        if (rigCount >= 5) {
            return res.status(400).json({ error: 'พื้นที่สัมปทานเต็มแล้ว (สูงสุด 5 เครื่อง)' });
        }

        // Calculate loot
        const loot = calculateLoot();
        const totalDailyProfit = dailyProfit + loot.bonus;
        const ratePerSecond = totalDailyProfit / 86400;

        // Create rig and deduct balance
        const [rig] = await prisma.$transaction([
            prisma.oilRig.create({
                data: {
                    ownerId: req.user!.userId,
                    name,
                    investment: price,
                    durationMonths,
                    dailyProfit,
                    bonusProfit: loot.bonus,
                    rarity: loot.rarity,
                    ratePerSecond,
                },
            }),
            prisma.user.update({
                where: { id: req.user!.userId },
                data: { balance: { decrement: price } },
            }),
            prisma.transaction.create({
                data: {
                    userId: req.user!.userId,
                    type: 'ASSET_PURCHASE',
                    amount: -price,
                    status: 'COMPLETED',
                    description: `ซื้อ: ${name}`,
                },
            }),
        ]);

        res.json({
            message: 'ซื้อเครื่องจักรสำเร็จ',
            rig,
            loot,
        });
    } catch (error) {
        console.error('Purchase error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Claim profit
router.post('/:id/claim', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;
        const { amount } = req.body;

        const rig = await prisma.oilRig.findFirst({
            where: { id, ownerId: req.user!.userId },
        });

        if (!rig) {
            return res.status(404).json({ error: 'ไม่พบเครื่องจักร' });
        }

        // Update rig and add balance
        await prisma.$transaction([
            prisma.oilRig.update({
                where: { id },
                data: { lastClaimAt: new Date() },
            }),
            prisma.user.update({
                where: { id: req.user!.userId },
                data: { balance: { increment: amount } },
            }),
            prisma.transaction.create({
                data: {
                    userId: req.user!.userId,
                    type: 'MINING_CLAIM',
                    amount,
                    status: 'COMPLETED',
                    description: `เก็บผลผลิต: ${rig.name}`,
                },
            }),
        ]);

        res.json({ message: 'เก็บเกี่ยวสำเร็จ', amount });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Claim gift (30-day bonus)
router.post('/:id/gift', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;

        const rig = await prisma.oilRig.findFirst({
            where: { id, ownerId: req.user!.userId },
        });

        if (!rig) {
            return res.status(404).json({ error: 'ไม่พบเครื่องจักร' });
        }

        const loot = calculateLoot();

        await prisma.oilRig.update({
            where: { id },
            data: {
                bonusProfit: { increment: loot.bonus },
                rarity: loot.rarity,
                lastGiftAt: new Date(),
            },
        });

        res.json({ message: 'รับของขวัญสำเร็จ', loot });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Delete expired rig
router.delete('/:id', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { id } = req.params;

        await prisma.oilRig.deleteMany({
            where: { id, ownerId: req.user!.userId },
        });

        res.json({ message: 'ลบเครื่องจักรสำเร็จ' });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

export default router;
