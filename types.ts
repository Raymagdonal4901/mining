
export type Rarity = 'COMMON' | 'RARE' | 'SUPER_RARE' | 'EPIC' | 'LEGENDARY';

export interface RigConfig {
  investment: number;
  durationMonths: number;
}

export interface OilRig {
  id: string;
  ownerId: string;
  name: string; // New: Display name of the rig model
  investment: number;
  durationMonths: number;
  dailyProfit: number;
  ratePerSecond: number;
  purchasedAt: number;
  lastClaimAt: number;
  lastGiftAt?: number; // New: Track when the last 30-day gift was claimed
  // New: Loot box bonus
  bonusProfit: number;
  rarity: Rarity;
}

export interface WalletState {
  balance: number;
}

export type UserRole = 'USER' | 'ADMIN';

export interface User {
  id: string;
  username: string;
  password: string; // In real app, this should be hashed
  pin: string; // New: 4-digit PIN
  role: UserRole;
  balance: number;
  createdAt: number;
  bankQrCode?: string; // New: Base64 string of the Bank QR
}

export interface ClaimRequest {
  id: string;
  userId: string;
  username: string;
  rigId: string;
  rigName: string;
  amount: number;
  timestamp: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  transactionId?: string; // Link to the transaction log
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  username: string;
  amount: number;
  timestamp: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  transactionId?: string; // Link to the transaction log
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'SUCCESS' | 'ERROR' | 'INFO';
  read: boolean;
  timestamp: number;
}

export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'MINING_CLAIM' | 'ASSET_PURCHASE' | 'REFUND';

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  timestamp: number;
  status: 'PENDING' | 'COMPLETED' | 'REJECTED';
  description: string;
}

// New: System Configuration for Admin settings
export interface SystemConfig {
  receivingQrCode?: string; // Base64 of the Admin/System Receiving QR
}

// Deposit Request (Admin approval flow)
export interface DepositRequest {
  id: string;
  userId: string;
  username: string;
  amount: number;
  slipImage?: string; // Base64 of the uploaded slip
  timestamp: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  transactionId?: string;
}