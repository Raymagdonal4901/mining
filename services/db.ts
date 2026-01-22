import { User, OilRig, ClaimRequest, WithdrawalRequest, DepositRequest, Notification, Transaction, SystemConfig } from '../types';
import { STORAGE_KEYS, SESSION_EXPIRY_MS } from '../constants';

// --- Helper to get/set data ---
const getStore = <T>(key: string): T[] => JSON.parse(localStorage.getItem(key) || '[]');
const setStore = <T>(key: string, data: T[]) => localStorage.setItem(key, JSON.stringify(data));
const getObject = <T>(key: string): T | null => {
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : null;
};
const setObject = <T>(key: string, data: T) => localStorage.setItem(key, JSON.stringify(data));

// --- Simple Hash Function (for demo - in production use bcrypt on server) ---
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return 'h_' + Math.abs(hash).toString(16);
};

// --- Generate ID ---
const generateId = (): string => {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
};

// --- Initial Data Setup ---
const initDefaultData = () => {
  const users = getStore<User>(STORAGE_KEYS.USERS);

  // Check for Admin 'ray'
  const adminIndex = users.findIndex(u => u.username === 'ray');

  if (adminIndex === -1) {
    const adminUser: User = {
      id: 'admin-ray-permanent',
      username: 'ray',
      password: simpleHash('ray'),
      pin: simpleHash('4901'),
      role: 'ADMIN',
      balance: 1000000,
      createdAt: Date.now()
    };
    users.push(adminUser);
  } else {
    // Migrate password if not hashed
    if (!users[adminIndex].password.startsWith('h_')) {
      users[adminIndex].password = simpleHash(users[adminIndex].password);
      users[adminIndex].pin = simpleHash('4901');
    }
  }

  setStore(STORAGE_KEYS.USERS, users);
};

// Run initialization
initDefaultData();

// --- Input Validation ---
const validateUsername = (username: string): boolean => {
  return /^[a-zA-Z0-9_]{3,20}$/.test(username);
};

const validatePin = (pin: string): boolean => {
  return /^\d{4}$/.test(pin);
};

const sanitizeInput = (input: string): string => {
  return input.replace(/[<>'"&]/g, '');
};

export const MockDB = {
  // --- Auth ---
  register: (username: string, password: string, pin: string): User => {
    const users = getStore<User>(STORAGE_KEYS.USERS);
    const cleanUsername = sanitizeInput(username.trim());

    // Validation
    if (!validateUsername(cleanUsername)) {
      throw new Error("ชื่อผู้ใช้ต้องมี 3-20 ตัวอักษร (a-z, 0-9, _)");
    }
    if (password.length < 4) {
      throw new Error("รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร");
    }
    if (!validatePin(pin)) {
      throw new Error("PIN ต้องเป็นตัวเลข 4 หลัก");
    }

    // Check duplicate
    if (users.find(u => u.username.toLowerCase() === cleanUsername.toLowerCase())) {
      throw new Error("ชื่อผู้ใช้นี้ถูกใช้งานแล้ว");
    }

    const newUser: User = {
      id: generateId(),
      username: cleanUsername,
      password: simpleHash(password),
      pin: simpleHash(pin),
      role: 'USER',
      balance: 0,
      createdAt: Date.now()
    };

    users.push(newUser);
    setStore(STORAGE_KEYS.USERS, users);

    return newUser;
  },

  login: (username: string, password: string, pin: string): User => {
    const users = getStore<User>(STORAGE_KEYS.USERS);
    const cleanUsername = sanitizeInput(username.trim().toLowerCase());

    const user = users.find(u => u.username.toLowerCase() === cleanUsername);
    if (!user) throw new Error("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");

    // Check password (handle both hashed and legacy plain text)
    const passwordMatch = user.password.startsWith('h_')
      ? user.password === simpleHash(password)
      : user.password === password;

    if (!passwordMatch) throw new Error("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");

    // Check PIN
    const pinMatch = user.pin.startsWith('h_')
      ? user.pin === simpleHash(pin)
      : user.pin === pin;

    if (!pinMatch) throw new Error("รหัส PIN ไม่ถูกต้อง");

    // Save session with timestamp
    setObject(STORAGE_KEYS.CURRENT_USER, user);
    localStorage.setItem(STORAGE_KEYS.SESSION_TIMESTAMP, Date.now().toString());

    return user;
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.SESSION_TIMESTAMP);
  },

  getSession: (): User | null => {
    const session = getObject<User>(STORAGE_KEYS.CURRENT_USER);
    if (!session) return null;

    // Check session expiry
    const timestamp = localStorage.getItem(STORAGE_KEYS.SESSION_TIMESTAMP);
    if (timestamp) {
      const sessionAge = Date.now() - parseInt(timestamp);
      if (sessionAge > SESSION_EXPIRY_MS) {
        MockDB.logout();
        return null;
      }
    }

    // Refresh session timestamp on activity
    localStorage.setItem(STORAGE_KEYS.SESSION_TIMESTAMP, Date.now().toString());

    return session;
  },

  // --- Password/PIN Management ---
  changePassword: (userId: string, currentPassword: string, newPassword: string): boolean => {
    const users = getStore<User>(STORAGE_KEYS.USERS);
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) throw new Error("ไม่พบผู้ใช้งาน");

    const user = users[index];
    const passwordMatch = user.password.startsWith('h_')
      ? user.password === simpleHash(currentPassword)
      : user.password === currentPassword;

    if (!passwordMatch) throw new Error("รหัสผ่านปัจจุบันไม่ถูกต้อง");
    if (newPassword.length < 4) throw new Error("รหัสผ่านใหม่ต้องมีอย่างน้อย 4 ตัวอักษร");

    users[index].password = simpleHash(newPassword);
    setStore(STORAGE_KEYS.USERS, users);

    return true;
  },

  changePin: (userId: string, currentPin: string, newPin: string): boolean => {
    const users = getStore<User>(STORAGE_KEYS.USERS);
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) throw new Error("ไม่พบผู้ใช้งาน");
    if (!validatePin(newPin)) throw new Error("PIN ใหม่ต้องเป็นตัวเลข 4 หลัก");

    const user = users[index];
    const pinMatch = user.pin.startsWith('h_')
      ? user.pin === simpleHash(currentPin)
      : user.pin === currentPin;

    if (!pinMatch) throw new Error("PIN ปัจจุบันไม่ถูกต้อง");

    users[index].pin = simpleHash(newPin);
    setStore(STORAGE_KEYS.USERS, users);

    return true;
  },

  // --- System Config ---
  getSystemConfig: (): SystemConfig => {
    return getObject<SystemConfig>(STORAGE_KEYS.SYSTEM_CONFIG) || {};
  },

  updateSystemQr: (base64Qr: string) => {
    const config = MockDB.getSystemConfig();
    config.receivingQrCode = base64Qr;
    setObject(STORAGE_KEYS.SYSTEM_CONFIG, config);
  },

  // --- User Actions ---
  getUserBalance: (userId: string): number => {
    const users = getStore<User>(STORAGE_KEYS.USERS);
    const user = users.find(u => u.id === userId);
    return user ? user.balance : 0;
  },

  getUser: (userId: string): User | null => {
    const users = getStore<User>(STORAGE_KEYS.USERS);
    return users.find(u => u.id === userId) || null;
  },

  updateBalance: (userId: string, amount: number) => {
    const users = getStore<User>(STORAGE_KEYS.USERS);
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index].balance = Math.max(0, amount); // Prevent negative balance
      setStore(STORAGE_KEYS.USERS, users);

      const current = MockDB.getSession();
      if (current && current.id === userId) {
        current.balance = users[index].balance;
        setObject(STORAGE_KEYS.CURRENT_USER, current);
      }
    }
  },

  updateUserQr: (userId: string, qrBase64: string) => {
    const users = getStore<User>(STORAGE_KEYS.USERS);
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index].bankQrCode = qrBase64;
      setStore(STORAGE_KEYS.USERS, users);

      const current = MockDB.getSession();
      if (current && current.id === userId) {
        current.bankQrCode = qrBase64;
        setObject(STORAGE_KEYS.CURRENT_USER, current);
      }
    }
  },

  // --- Transactions ---
  logTransaction: (tx: Omit<Transaction, 'id' | 'timestamp'>): string => {
    const transactions = getStore<Transaction>(STORAGE_KEYS.TRANSACTIONS);
    const newTx: Transaction = {
      ...tx,
      id: generateId(),
      timestamp: Date.now()
    };
    transactions.push(newTx);
    setStore(STORAGE_KEYS.TRANSACTIONS, transactions);
    return newTx.id;
  },

  getTransactions: (userId: string): Transaction[] => {
    const transactions = getStore<Transaction>(STORAGE_KEYS.TRANSACTIONS);
    return transactions.filter(t => t.userId === userId).sort((a, b) => b.timestamp - a.timestamp);
  },

  getAllTransactions: (): Transaction[] => {
    return getStore<Transaction>(STORAGE_KEYS.TRANSACTIONS).sort((a, b) => b.timestamp - a.timestamp);
  },

  updateTransactionStatus: (txId: string, status: 'COMPLETED' | 'REJECTED') => {
    const transactions = getStore<Transaction>(STORAGE_KEYS.TRANSACTIONS);
    const index = transactions.findIndex(t => t.id === txId);
    if (index !== -1) {
      transactions[index].status = status;
      setStore(STORAGE_KEYS.TRANSACTIONS, transactions);
    }
  },

  // --- Rigs ---
  getMyRigs: (userId: string): OilRig[] => {
    const rigs = getStore<OilRig>(STORAGE_KEYS.RIGS);
    return rigs.filter(r => r.ownerId === userId);
  },

  addRig: (rig: OilRig) => {
    const rigs = getStore<OilRig>(STORAGE_KEYS.RIGS);
    const newRig = { ...rig, lastGiftAt: rig.lastGiftAt || Date.now() };
    rigs.push(newRig);
    setStore(STORAGE_KEYS.RIGS, rigs);
  },

  updateRig: (updatedRig: OilRig) => {
    const rigs = getStore<OilRig>(STORAGE_KEYS.RIGS);
    const index = rigs.findIndex(r => r.id === updatedRig.id);
    if (index !== -1) {
      rigs[index] = updatedRig;
      setStore(STORAGE_KEYS.RIGS, rigs);
    }
  },

  deleteRig: (rigId: string) => {
    const rigs = getStore<OilRig>(STORAGE_KEYS.RIGS);
    const filtered = rigs.filter(r => r.id !== rigId);
    setStore(STORAGE_KEYS.RIGS, filtered);
  },

  // --- Notifications ---
  createNotification: (userId: string, message: string, type: 'SUCCESS' | 'ERROR' | 'INFO') => {
    const notifs = getStore<Notification>(STORAGE_KEYS.NOTIFICATIONS);
    notifs.push({
      id: generateId(),
      userId,
      message: sanitizeInput(message),
      type,
      read: false,
      timestamp: Date.now()
    });
    setStore(STORAGE_KEYS.NOTIFICATIONS, notifs);
  },

  getUserNotifications: (userId: string): Notification[] => {
    const notifs = getStore<Notification>(STORAGE_KEYS.NOTIFICATIONS);
    return notifs.filter(n => n.userId === userId && !n.read).sort((a, b) => b.timestamp - a.timestamp);
  },

  markNotificationRead: (id: string) => {
    const notifs = getStore<Notification>(STORAGE_KEYS.NOTIFICATIONS);
    const index = notifs.findIndex(n => n.id === id);
    if (index !== -1) {
      notifs[index].read = true;
      setStore(STORAGE_KEYS.NOTIFICATIONS, notifs);
    }
  },

  // --- Deposit (Admin Approval Flow) ---
  createDepositRequest: (userId: string, username: string, amount: number, slipImage?: string) => {
    const deposits = getStore<DepositRequest>(STORAGE_KEYS.DEPOSITS);

    const txId = MockDB.logTransaction({
      userId,
      type: 'DEPOSIT',
      amount: amount,
      status: 'PENDING',
      description: 'รอตรวจสอบการฝากเงิน'
    });

    const req: DepositRequest = {
      id: generateId(),
      userId,
      username,
      amount,
      slipImage,
      timestamp: Date.now(),
      status: 'PENDING',
      transactionId: txId
    };

    deposits.push(req);
    setStore(STORAGE_KEYS.DEPOSITS, deposits);

    // Notify Admins
    const users = getStore<User>(STORAGE_KEYS.USERS);
    users.filter(u => u.role === 'ADMIN').forEach(admin => {
      MockDB.createNotification(admin.id, `ผู้ใช้ ${username} แจ้งฝากเงิน ${amount.toLocaleString()} บาท`, 'INFO');
    });
  },

  getPendingDeposits: (): DepositRequest[] => {
    const deposits = getStore<DepositRequest>(STORAGE_KEYS.DEPOSITS);
    return deposits.filter(d => d.status === 'PENDING').sort((a, b) => b.timestamp - a.timestamp);
  },

  processDeposit: (depositId: string, status: 'APPROVED' | 'REJECTED') => {
    const deposits = getStore<DepositRequest>(STORAGE_KEYS.DEPOSITS);
    const index = deposits.findIndex(d => d.id === depositId);

    if (index !== -1) {
      const d = deposits[index];
      deposits[index].status = status;
      setStore(STORAGE_KEYS.DEPOSITS, deposits);

      if (d.transactionId) {
        MockDB.updateTransactionStatus(d.transactionId, status === 'APPROVED' ? 'COMPLETED' : 'REJECTED');
      }

      if (status === 'APPROVED') {
        // Add balance
        const users = getStore<User>(STORAGE_KEYS.USERS);
        const userIdx = users.findIndex(u => u.id === d.userId);
        if (userIdx !== -1) {
          users[userIdx].balance += d.amount;
          setStore(STORAGE_KEYS.USERS, users);

          const current = MockDB.getSession();
          if (current && current.id === d.userId) {
            current.balance = users[userIdx].balance;
            setObject(STORAGE_KEYS.CURRENT_USER, current);
          }
        }
        MockDB.createNotification(d.userId, `ฝากเงินสำเร็จ ${d.amount.toLocaleString()} บาท`, 'SUCCESS');
      } else {
        MockDB.createNotification(d.userId, `การฝากเงิน ${d.amount.toLocaleString()} บาท ถูกปฏิเสธ`, 'ERROR');
      }
    }
  },

  // --- Claims (Instant - no admin approval needed) ---
  createClaimRequest: (request: Omit<ClaimRequest, 'id' | 'timestamp' | 'status'>) => {
    const users = getStore<User>(STORAGE_KEYS.USERS);
    const index = users.findIndex(u => u.id === request.userId);

    if (index !== -1) {
      users[index].balance += request.amount;
      setStore(STORAGE_KEYS.USERS, users);

      const current = MockDB.getSession();
      if (current && current.id === request.userId) {
        current.balance = users[index].balance;
        setObject(STORAGE_KEYS.CURRENT_USER, current);
      }
    }

    MockDB.logTransaction({
      userId: request.userId,
      type: 'MINING_CLAIM',
      amount: request.amount,
      status: 'COMPLETED',
      description: `เก็บผลผลิต: ${request.rigName}`
    });
  },

  // --- Withdrawals (Admin Approval) ---
  createWithdrawalRequest: (userId: string, username: string, amount: number) => {
    const withdrawals = getStore<WithdrawalRequest>(STORAGE_KEYS.WITHDRAWALS);

    const users = getStore<User>(STORAGE_KEYS.USERS);
    const userIdx = users.findIndex(u => u.id === userId);

    if (userIdx === -1) throw new Error("ไม่พบผู้ใช้งาน");
    if (users[userIdx].balance < amount) throw new Error("ยอดเงินไม่เพียงพอ");

    // Deduct immediately (will refund if rejected)
    users[userIdx].balance -= amount;
    setStore(STORAGE_KEYS.USERS, users);

    const current = MockDB.getSession();
    if (current && current.id === userId) {
      current.balance = users[userIdx].balance;
      setObject(STORAGE_KEYS.CURRENT_USER, current);
    }

    const txId = MockDB.logTransaction({
      userId,
      type: 'WITHDRAWAL',
      amount: -amount,
      status: 'PENDING',
      description: 'แจ้งถอนเงิน'
    });

    const req: WithdrawalRequest = {
      id: generateId(),
      userId,
      username,
      amount,
      timestamp: Date.now(),
      status: 'PENDING',
      transactionId: txId
    };

    withdrawals.push(req);
    setStore(STORAGE_KEYS.WITHDRAWALS, withdrawals);

    // Notify Admins
    users.filter(u => u.role === 'ADMIN').forEach(admin => {
      MockDB.createNotification(admin.id, `ผู้ใช้ ${username} แจ้งถอนเงิน ${amount.toLocaleString()} บาท`, 'INFO');
    });
  },

  getPendingWithdrawals: (): WithdrawalRequest[] => {
    const withdrawals = getStore<WithdrawalRequest>(STORAGE_KEYS.WITHDRAWALS);
    return withdrawals.filter(w => w.status === 'PENDING').sort((a, b) => b.timestamp - a.timestamp);
  },

  processWithdrawal: (withdrawId: string, status: 'APPROVED' | 'REJECTED') => {
    const withdrawals = getStore<WithdrawalRequest>(STORAGE_KEYS.WITHDRAWALS);
    const index = withdrawals.findIndex(w => w.id === withdrawId);

    if (index !== -1) {
      const w = withdrawals[index];
      withdrawals[index].status = status;
      setStore(STORAGE_KEYS.WITHDRAWALS, withdrawals);

      if (w.transactionId) {
        const txStatus = status === 'APPROVED' ? 'COMPLETED' : 'REJECTED';
        MockDB.updateTransactionStatus(w.transactionId, txStatus);
      }

      if (status === 'APPROVED') {
        MockDB.createNotification(w.userId, `ถอนเงิน ${w.amount.toLocaleString()} บาท สำเร็จ`, 'SUCCESS');
      } else {
        // Refund
        const users = getStore<User>(STORAGE_KEYS.USERS);
        const userIdx = users.findIndex(u => u.id === w.userId);
        if (userIdx !== -1) {
          users[userIdx].balance += w.amount;
          setStore(STORAGE_KEYS.USERS, users);

          MockDB.logTransaction({
            userId: w.userId,
            type: 'REFUND',
            amount: w.amount,
            status: 'COMPLETED',
            description: 'คืนเงิน: การถอนถูกปฏิเสธ'
          });

          MockDB.createNotification(w.userId, `การถอน ${w.amount.toLocaleString()} บาท ถูกปฏิเสธ (เงินคืนแล้ว)`, 'ERROR');
        }
      }
    }
  },

  // --- Admin ---
  getAllUsers: (): User[] => {
    return getStore<User>(STORAGE_KEYS.USERS);
  },

  getAllRigs: (): OilRig[] => {
    return getStore<OilRig>(STORAGE_KEYS.RIGS);
  },

  deleteUser: (userId: string) => {
    // Delete user's rigs first
    const rigs = getStore<OilRig>(STORAGE_KEYS.RIGS);
    setStore(STORAGE_KEYS.RIGS, rigs.filter(r => r.ownerId !== userId));

    // Delete user
    const users = getStore<User>(STORAGE_KEYS.USERS);
    setStore(STORAGE_KEYS.USERS, users.filter(u => u.id !== userId));
  },

  updateUserBalance: (userId: string, newBalance: number) => {
    MockDB.updateBalance(userId, Math.max(0, newBalance));
  }
};