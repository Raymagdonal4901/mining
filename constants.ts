
export const CURRENCY = "บาท";

// ===== Validation Constants =====
export const MIN_WITHDRAW_AMOUNT = 100;  // Minimum 100 THB to withdraw
export const MIN_DEPOSIT_AMOUNT = 100;   // Minimum 100 THB to deposit
export const MAX_WITHDRAW_AMOUNT = 100000; // Maximum per transaction

// ===== Time Constants (in milliseconds) =====
export const MS_PER_SECOND = 1000;
export const MS_PER_MINUTE = 60 * MS_PER_SECOND;
export const MS_PER_HOUR = 60 * MS_PER_MINUTE;
export const MS_PER_DAY = 24 * MS_PER_HOUR;
export const SECONDS_PER_DAY = 86400;

// ===== Session & Security =====
export const SESSION_EXPIRY_HOURS = 24;
export const SESSION_EXPIRY_MS = SESSION_EXPIRY_HOURS * MS_PER_HOUR;

// ===== localStorage Keys (centralized) =====
export const STORAGE_KEYS = {
  USERS: 'oil_baron_users',
  RIGS: 'oil_baron_rigs',
  CLAIMS: 'oil_baron_claims',
  WITHDRAWALS: 'oil_baron_withdrawals',
  DEPOSITS: 'oil_baron_deposits',
  NOTIFICATIONS: 'oil_baron_notifications',
  TRANSACTIONS: 'oil_baron_transactions',
  CURRENT_USER: 'oil_baron_session',
  SESSION_TIMESTAMP: 'oil_baron_session_ts',
  SYSTEM_CONFIG: 'oil_baron_system_config',
} as const;

// Maximum rigs allowed per user
export const MAX_RIGS_PER_USER = 5; 

// Gift Box Cycle (Days)
export const GIFT_CYCLE_DAYS = 30;

export interface RigPreset {
  id: number;
  name: string;
  price: number;
  dailyProfit: number;
  durationMonths: number;
}

// Predefined Mine Models (Thai Names) - Updated to Material Tiers
export const RIG_PRESETS: RigPreset[] = [
  { id: 1, name: "พรั่วขุด (ถ่านหิน)", price: 1000, dailyProfit: 36, durationMonths: 1 },
  { id: 2, name: "ถาดร่อนแร่ (ทองแดง)", price: 2000, dailyProfit: 26, durationMonths: 3 },
  { id: 3, name: "โรงโม่หิน (เหล็ก)", price: 3000, dailyProfit: 20, durationMonths: 6 },
  { id: 4, name: "เตาหลอม (ทองคำ)", price: 4000, dailyProfit: 21, durationMonths: 9 },
  { id: 5, name: "ลิฟต์ขุดเจาะ (เพชร)", price: 5000, dailyProfit: 22, durationMonths: 12 },
];

export const BASE_CLAIM_AMOUNT = 0; 

// Rarity Definitions (Thai)
export const RARITY_SETTINGS = {
  COMMON: { 
    label: "ทั่วไป", 
    bonus: 0.3, 
    color: "text-stone-400", 
    border: "border-stone-600",
    shadow: "shadow-stone-900",
    bgGradient: "from-stone-700 to-stone-900"
  },
  RARE: { 
    label: "หายาก", 
    bonus: 0.5, 
    color: "text-blue-400", 
    border: "border-blue-500",
    shadow: "shadow-blue-500/50",
    bgGradient: "from-blue-900 to-stone-900"
  },
  SUPER_RARE: { 
    label: "หายากมาก", 
    bonus: 1.0, 
    color: "text-purple-400", 
    border: "border-purple-500",
    shadow: "shadow-purple-500/50",
    bgGradient: "from-purple-900 to-stone-900"
  },
  EPIC: { 
    label: "มหากาพย์", 
    bonus: 1.5, 
    color: "text-orange-500", 
    border: "border-orange-500",
    shadow: "shadow-orange-500/50",
    bgGradient: "from-orange-900 to-stone-900"
  },
  LEGENDARY: { 
    label: "ตำนาน", 
    bonus: 2.0, 
    color: "text-yellow-400", 
    border: "border-yellow-400",
    shadow: "shadow-yellow-500/50",
    bgGradient: "from-yellow-700 via-yellow-500 to-yellow-200"
  }
};