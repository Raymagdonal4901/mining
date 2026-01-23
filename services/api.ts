// API Service - Replace MockDB with real backend calls

const envUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const API_BASE = envUrl.replace(/\/$/, '').replace(/\/api$/, '') + '/api';

// Token storage
let authToken: string | null = localStorage.getItem('gold_rush_token');

export const setAuthToken = (token: string | null) => {
    authToken = token;
    if (token) {
        localStorage.setItem('gold_rush_token', token);
    } else {
        localStorage.removeItem('gold_rush_token');
    }
};

export const getAuthToken = () => authToken;

// Fetch wrapper
const fetchApi = async (endpoint: string, options: RequestInit = {}) => {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
    };

    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
    });

    let data;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.indexOf("application/json") !== -1) {
        data = await response.json();
    } else {
        const text = await response.text();
        // If not JSON, it's likely an error page (HTML)
        if (!response.ok) {
            throw new Error(`Server Error (${response.status}): ${text.slice(0, 100)}...`);
        }
        // If ok but not JSON? unexpected.
        data = null;
    }

    if (!response.ok) {
        throw new Error((data && data.error) || 'เกิดข้อผิดพลาด');
    }

    return data;
};

// ============ AUTH ============
export const api = {
    // Auth
    async register(username: string, password: string, pin: string) {
        const data = await fetchApi('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, password, pin }),
        });
        setAuthToken(data.token);
        return data;
    },

    async login(username: string, password: string, pin: string) {
        const data = await fetchApi('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password, pin }),
        });
        setAuthToken(data.token);
        return data;
    },

    async logout() {
        setAuthToken(null);
    },

    async getMe() {
        return fetchApi('/auth/me');
    },

    async changePassword(currentPassword: string, newPassword: string) {
        return fetchApi('/auth/change-password', {
            method: 'POST',
            body: JSON.stringify({ currentPassword, newPassword }),
        });
    },

    async changePin(currentPin: string, newPin: string) {
        return fetchApi('/auth/change-pin', {
            method: 'POST',
            body: JSON.stringify({ currentPin, newPin }),
        });
    },

    async updateBankQr(qrCode: string) {
        return fetchApi('/auth/update-qr', {
            method: 'POST',
            body: JSON.stringify({ qrCode }),
        });
    },

    // ============ RIGS ============
    async getRigs() {
        return fetchApi('/rigs');
    },

    async purchaseRig(name: string, price: number, dailyProfit: number, durationMonths: number) {
        return fetchApi('/rigs', {
            method: 'POST',
            body: JSON.stringify({ name, price, dailyProfit, durationMonths }),
        });
    },

    async claimProfit(rigId: string, amount: number) {
        return fetchApi(`/rigs/${rigId}/claim`, {
            method: 'POST',
            body: JSON.stringify({ amount }),
        });
    },

    async claimGift(rigId: string) {
        return fetchApi(`/rigs/${rigId}/gift`, {
            method: 'POST',
        });
    },

    async deleteRig(rigId: string) {
        return fetchApi(`/rigs/${rigId}`, {
            method: 'DELETE',
        });
    },

    // ============ DEPOSITS ============
    async createDepositRequest(amount: number, slipImage?: string) {
        return fetchApi('/deposits', {
            method: 'POST',
            body: JSON.stringify({ amount, slipImage }),
        });
    },

    async getPendingDeposits() {
        return fetchApi('/deposits/pending');
    },

    async processDeposit(id: string, status: 'APPROVED' | 'REJECTED') {
        return fetchApi(`/deposits/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ status }),
        });
    },

    // ============ WITHDRAWALS ============
    async createWithdrawalRequest(amount: number) {
        return fetchApi('/withdrawals', {
            method: 'POST',
            body: JSON.stringify({ amount }),
        });
    },

    async getPendingWithdrawals() {
        return fetchApi('/withdrawals/pending');
    },

    async processWithdrawal(id: string, status: 'APPROVED' | 'REJECTED') {
        return fetchApi(`/withdrawals/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ status }),
        });
    },

    // ============ NOTIFICATIONS ============
    async getNotifications() {
        return fetchApi('/notifications');
    },

    async markNotificationRead(id: string) {
        return fetchApi(`/notifications/${id}/read`, {
            method: 'PUT',
        });
    },

    // ============ TRANSACTIONS ============
    async getTransactions() {
        return fetchApi('/transactions');
    },

    // ============ ADMIN ============
    async getAllUsers() {
        return fetchApi('/users');
    },

    async getAllRigs() {
        return fetchApi('/rigs');
    },

    async getUserDetails(userId: string) {
        return fetchApi(`/users/${userId}`);
    },

    async getSystemConfig() {
        return fetchApi('/config');
    },

    async updateSystemConfig(receivingQrCode: string) {
        return fetchApi('/config', {
            method: 'PUT',
            body: JSON.stringify({ receivingQrCode }),
        });
    },

    async getStats() {
        return fetchApi('/stats');
    },
};

// Check if we have a stored token and validate it
export const initAuth = async () => {
    const token = localStorage.getItem('gold_rush_token');
    if (token) {
        authToken = token;
        try {
            const { user } = await api.getMe();
            return user;
        } catch {
            setAuthToken(null);
            return null;
        }
    }
    return null;
};
