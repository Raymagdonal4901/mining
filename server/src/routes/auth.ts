import { Router } from 'express';
import { prisma } from '../index.js';
import { hashPassword, comparePassword, hashPin, comparePin } from '../utils/hash.js';
import { generateToken } from '../utils/jwt.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Register
router.post('/register', async (req, res) => {
    try {
        const { username, password, pin } = req.body;

        // Validation
        if (!username || !password || !pin) {
            return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
        }

        if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
            return res.status(400).json({ error: 'ชื่อผู้ใช้ต้องมี 3-20 ตัวอักษร (a-z, 0-9, _)' });
        }

        if (password.length < 4) {
            return res.status(400).json({ error: 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร' });
        }

        if (!/^\d{4}$/.test(pin)) {
            return res.status(400).json({ error: 'PIN ต้องเป็นตัวเลข 4 หลัก' });
        }

        // Check duplicate
        const existing = await prisma.user.findUnique({ where: { username } });
        if (existing) {
            return res.status(400).json({ error: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว' });
        }

        // Create user
        const passwordHash = await hashPassword(password);
        const pinHash = await hashPin(pin);

        const user = await prisma.user.create({
            data: {
                username,
                passwordHash,
                pinHash,
                role: 'USER',
                balance: 0,
            },
        });

        const token = generateToken({ userId: user.id, username: user.username, role: user.role });

        res.json({
            message: 'สมัครสมาชิกสำเร็จ',
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                balance: user.balance,
            },
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาด กรุณาลองใหม่' });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        let { pin } = req.body;

        // Ensure pin is string format
        if (pin) pin = pin.toString().trim();

        if (!username || !password || !pin) {
            return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
        }

        const user = await prisma.user.findUnique({ where: { username } });
        if (!user) {
            return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
        }

        const passwordMatch = await comparePassword(password, user.passwordHash);
        if (!passwordMatch) {
            return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
        }

        const pinMatch = await comparePin(pin, user.pinHash);
        if (!pinMatch) {
            return res.status(401).json({ error: 'PIN ไม่ถูกต้อง' });
        }

        const token = generateToken({ userId: user.id, username: user.username, role: user.role });

        res.json({
            message: 'เข้าสู่ระบบสำเร็จ',
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                balance: user.balance,
                bankQrCode: user.bankQrCode,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาด กรุณาลองใหม่' });
    }
});

// Get current user
router.get('/me', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user!.userId },
            select: {
                id: true,
                username: true,
                role: true,
                balance: true,
                bankQrCode: true,
                createdAt: true,
            },
        });

        if (!user) {
            return res.status(404).json({ error: 'ไม่พบผู้ใช้งาน' });
        }

        res.json({ user });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Change password
router.post('/change-password', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
        }

        if (newPassword.length < 4) {
            return res.status(400).json({ error: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 4 ตัวอักษร' });
        }

        const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
        if (!user) {
            return res.status(404).json({ error: 'ไม่พบผู้ใช้งาน' });
        }

        const match = await comparePassword(currentPassword, user.passwordHash);
        if (!match) {
            return res.status(401).json({ error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' });
        }

        const newHash = await hashPassword(newPassword);
        await prisma.user.update({
            where: { id: req.user!.userId },
            data: { passwordHash: newHash },
        });

        res.json({ message: 'เปลี่ยนรหัสผ่านสำเร็จ' });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Change PIN
router.post('/change-pin', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { currentPin, newPin } = req.body;

        if (!currentPin || !newPin) {
            return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
        }

        if (!/^\d{4}$/.test(newPin)) {
            return res.status(400).json({ error: 'PIN ใหม่ต้องเป็นตัวเลข 4 หลัก' });
        }

        const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
        if (!user) {
            return res.status(404).json({ error: 'ไม่พบผู้ใช้งาน' });
        }

        const match = await comparePin(currentPin, user.pinHash);
        if (!match) {
            return res.status(401).json({ error: 'PIN ปัจจุบันไม่ถูกต้อง' });
        }

        const newHash = await hashPin(newPin);
        await prisma.user.update({
            where: { id: req.user!.userId },
            data: { pinHash: newHash },
        });

        res.json({ message: 'เปลี่ยน PIN สำเร็จ' });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

// Update bank QR code
router.post('/update-qr', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { qrCode } = req.body;

        await prisma.user.update({
            where: { id: req.user!.userId },
            data: { bankQrCode: qrCode },
        });

        res.json({ message: 'บันทึก QR Code สำเร็จ' });
    } catch (error) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
    }
});

export default router;
