import React, { useEffect, useState, useRef } from 'react';
import { Users, LayoutDashboard, Hammer, Coins, LogOut, Search, ShieldCheck, Bell, CheckCircle, XCircle, FileText, ChevronRight, X, ArrowUpRight, ArrowDownLeft, AlertTriangle, QrCode, Upload, Save, CheckCircle2, AlertCircle as AlertCircleIcon, Download, Image as ImageIcon } from 'lucide-react';
import { api } from '../services/api';
import { User, OilRig, WithdrawalRequest, DepositRequest, Notification } from '../types';
import { CURRENCY } from '../constants';

interface AdminDashboardProps {
    currentUser: User;
    onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser, onLogout }) => {
    const [users, setUsers] = useState<User[]>([]);
    const [rigs, setRigs] = useState<OilRig[]>([]);
    const [pendingDeposits, setPendingDeposits] = useState<DepositRequest[]>([]);
    const [pendingWithdrawals, setPendingWithdrawals] = useState<WithdrawalRequest[]>([]);
    const [search, setSearch] = useState('');

    // Notifications
    const [notifications, setNotifications] = useState<Notification[]>([]);

    // System Config State
    const [systemQr, setSystemQr] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // User Details Modal State
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    // Confirmation Modal State
    const [confirmAction, setConfirmAction] = useState<{
        type: 'DEPOSIT' | 'WITHDRAWAL';
        id: string;
        action: 'APPROVED' | 'REJECTED';
        details: string;
        amount: number;
        slipImage?: string;
    } | null>(null);

    // Initial Load
    useEffect(() => {
        refreshData();
    }, []);

    // Polling for Notifications and Data Updates (Real-time admin alerts)
    useEffect(() => {
        const interval = setInterval(async () => {
            await refreshData(); // Refresh lists

            try {
                // Fetch notifications for Admin
                const msgs = await api.getNotifications();
                if (msgs.length > 0) {
                    msgs.forEach(async (n: Notification) => {
                        await api.markNotificationRead(n.id);
                        // Add to local state toast
                        setNotifications(prev => [...prev, n]);
                        // Auto dismiss
                        setTimeout(() => {
                            setNotifications(prev => prev.filter(x => x.id !== n.id));
                        }, 8000);
                    });
                }
            } catch (error) {
                console.error('Polling error', error);
            }
        }, 5000); // Check every 5 seconds

        return () => clearInterval(interval);
    }, [currentUser.id]);

    const refreshData = async () => {
        try {
            const { users } = await api.getAllUsers();
            setUsers(users || []);

            const { rigs } = await api.getAllRigs();
            setRigs(rigs || []);

            const { deposits } = await api.getPendingDeposits();
            setPendingDeposits(deposits || []);

            const { withdrawals } = await api.getPendingWithdrawals();
            setPendingWithdrawals(withdrawals || []);

            const { config } = await api.getSystemConfig();
            setSystemQr(config?.receivingQrCode || null);
        } catch (error) {
            console.error('Failed to refresh admin data', error);
        }
    };

    // QR Upload Handler
    const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64 = reader.result as string;
                setSystemQr(base64);
                try {
                    await api.updateSystemConfig(base64);
                    alert("อัปเดต QR Code ระบบเรียบร้อยแล้ว");
                } catch (e: any) {
                    alert('อัปเดต QR ไม่สำเร็จ: ' + e.message);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    // Trigger Confirmation for Deposit
    const initiateProcessDeposit = (d: DepositRequest, status: 'APPROVED' | 'REJECTED') => {
        setConfirmAction({
            type: 'DEPOSIT',
            id: d.id,
            action: status,
            details: `คำขอฝากเงินโดย ${d.username}`,
            amount: d.amount,
            slipImage: d.slipImage
        });
    };

    // Trigger Confirmation for Withdrawal
    const initiateProcessWithdrawal = (w: WithdrawalRequest, status: 'APPROVED' | 'REJECTED') => {
        setConfirmAction({
            type: 'WITHDRAWAL',
            id: w.id,
            action: status,
            details: `คำร้องถอนเงินโดย ${w.username}`,
            amount: w.amount
        });
    };

    const handleConfirmAction = async () => {
        if (!confirmAction) return;

        try {
            if (confirmAction.type === 'DEPOSIT') {
                await api.processDeposit(confirmAction.id, confirmAction.action);
            } else {
                await api.processWithdrawal(confirmAction.id, confirmAction.action);
            }

            setConfirmAction(null);
            refreshData();
        } catch (e: any) {
            alert('ดำเนินการไม่สำเร็จ: ' + e.message);
        }
    };

    // Helper to download QR
    const downloadQr = (base64: string, username: string) => {
        const link = document.createElement('a');
        link.href = base64;
        link.download = `QR_Withdraw_${username}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // --- Metrics Calculations ---
    // 1. Total Investment: Sum of all rig prices purchased
    const totalInvestment = rigs.reduce((acc, r) => acc + r.investment, 0);

    // 2. Total Daily Production: Sum of all rigs' daily profit + bonuses
    const totalDailyProduction = rigs.reduce((acc, r) => acc + r.dailyProfit + (r.bonusProfit || 0), 0);

    const filteredUsers = users.filter(u =>
        u.username.toLowerCase().includes(search.toLowerCase())
    );

    const getRigsForUser = (userId: string) => rigs.filter(r => r.ownerId === userId);
    const getDailyProfitForUser = (userId: string) =>
        getRigsForUser(userId).reduce((acc, r) => acc + r.dailyProfit + (r.bonusProfit || 0), 0);

    // --- Render User Details Modal ---
    const UserDetailModal = () => {
        const [userTransactions, setUserTransactions] = useState<any[]>([]);

        useEffect(() => {
            if (selectedUser) {
                const fetchDetails = async () => {
                    try {
                        // Assuming getUserDetails returns { user, rigs, transactions } or similar
                        // If not, we might need a specific endpoint for transactions. 
                        // But api.ts getUserDetails calls /users/:id.
                        const data = await api.getUserDetails(selectedUser.id);
                        if (data.transactions) {
                            setUserTransactions(data.transactions);
                        }
                    } catch (e) {
                        console.error("Failed to fetch user details", e);
                    }
                };
                fetchDetails();
            }
        }, [selectedUser]);

        if (!selectedUser) return null;
        const userRigs = getRigsForUser(selectedUser.id);
        const dailyProfit = getDailyProfitForUser(selectedUser.id);

        const withdrawals = userTransactions.filter(t => t.type === 'WITHDRAWAL');
        const deposits = userTransactions.filter(t => t.type === 'DEPOSIT');

        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
                <div className="bg-stone-950 border border-yellow-900/30 w-full max-w-4xl max-h-[90vh] rounded-xl shadow-2xl overflow-hidden flex flex-col">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-stone-900 to-stone-950 p-6 border-b border-stone-800 flex justify-between items-center shrink-0">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-yellow-900/20 rounded-full flex items-center justify-center border border-yellow-700/50">
                                <FileText size={24} className="text-yellow-500" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-display font-bold text-white tracking-wide">{selectedUser.username}</h2>
                                <p className="text-xs text-stone-500 font-mono uppercase">ID: {selectedUser.id}</p>
                            </div>
                        </div>
                        <button onClick={() => setSelectedUser(null)} className="text-stone-500 hover:text-white transition-colors">
                            <X size={28} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                            <div className="bg-stone-900/80 p-4 border-l-2 border-emerald-500">
                                <div className="text-stone-500 text-[10px] uppercase tracking-widest mb-1">เงินทุนปัจจุบัน</div>
                                <div className="text-2xl font-mono text-emerald-400 font-bold">
                                    {selectedUser.role === 'ADMIN' ? '-' : `${selectedUser.balance.toLocaleString()} ${CURRENCY}`}
                                </div>
                            </div>
                            <div className="bg-stone-900/80 p-4 border-l-2 border-yellow-500">
                                <div className="text-stone-500 text-[10px] uppercase tracking-widest mb-1">จำนวนเครื่องจักร</div>
                                <div className="text-2xl font-display text-white font-bold">{userRigs.length}</div>
                            </div>
                            <div className="bg-stone-900/80 p-4 border-l-2 border-orange-500">
                                <div className="text-stone-500 text-[10px] uppercase tracking-widest mb-1">ผลตอบแทน/วัน โดยประมาณ</div>
                                <div className="text-2xl font-mono text-orange-400 font-bold">+{dailyProfit.toFixed(1)} {CURRENCY}</div>
                            </div>
                        </div>

                        {/* QR Code Section */}
                        <div className="bg-stone-900 border border-stone-800 p-4 rounded-lg mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-4 w-full">
                                <div className="bg-blue-900/20 p-3 rounded-lg border border-blue-900/50 text-blue-400">
                                    <QrCode size={24} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">บัญชีรับเงิน (QR Code)</h3>
                                    <p className="text-xs text-stone-500">สำหรับโอนเงินคืนให้ผู้เล่น</p>
                                </div>
                            </div>

                            {selectedUser.bankQrCode ? (
                                <div className="flex items-center gap-4 bg-black/20 p-2 rounded-lg border border-stone-800">
                                    <div className="w-12 h-12 bg-white rounded overflow-hidden flex-shrink-0">
                                        <img src={selectedUser.bankQrCode} alt="QR" className="w-full h-full object-cover" />
                                    </div>
                                    <button
                                        onClick={() => downloadQr(selectedUser.bankQrCode!, selectedUser.username)}
                                        className="flex items-center gap-2 px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold rounded border border-stone-700 transition-colors whitespace-nowrap"
                                    >
                                        <Download size={14} /> ดาวน์โหลด JPG
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 text-stone-600 text-xs font-bold bg-stone-950 px-3 py-2 rounded border border-stone-800">
                                    <AlertTriangle size={14} /> ยังไม่ได้ผูกบัญชี
                                </div>
                            )}
                        </div>

                        {/* Rigs List */}
                        <h3 className="text-lg font-display font-bold text-stone-400 mb-4 flex items-center gap-2 border-b border-stone-800 pb-2">
                            <Hammer size={18} /> รายการเครื่องจักร
                        </h3>

                        {userRigs.length === 0 ? (
                            <div className="p-8 text-center bg-stone-900/50 border border-stone-800 border-dashed rounded text-stone-600 mb-8">
                                ไม่พบข้อมูลเครื่องจักร
                            </div>
                        ) : (
                            <div className="space-y-3 mb-8">
                                {userRigs.map(rig => (
                                    <div key={rig.id} className="bg-stone-900 border border-stone-800 p-4 rounded-lg flex justify-between items-center group hover:border-stone-700 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded flex items-center justify-center bg-stone-950 font-bold text-stone-600 text-xs`}>
                                                T{rig.dailyProfit > 30 ? '1' : rig.dailyProfit > 25 ? '2' : rig.dailyProfit > 21 ? '5' : '3'}
                                            </div>
                                            <div>
                                                <div className="font-bold text-stone-300 text-sm">{rig.name}</div>
                                                <div className="text-[10px] text-stone-500 font-mono">ซื้อเมื่อ: {new Date(rig.purchasedAt).toLocaleDateString()}</div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-yellow-500 font-mono font-bold text-sm">+{rig.dailyProfit.toFixed(1)}/วัน</div>
                                            {rig.bonusProfit > 0 && <div className="text-xs text-orange-400">+{rig.bonusProfit} โบนัส</div>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Deposit History */}
                        <h3 className="text-lg font-display font-bold text-stone-400 mb-4 flex items-center gap-2 border-b border-stone-800 pb-2 mt-8">
                            <ArrowDownLeft size={18} className="text-emerald-500" /> ประวัติการฝากเงิน
                        </h3>

                        {deposits.length === 0 ? (
                            <div className="p-8 text-center bg-stone-900/50 border border-stone-800 border-dashed rounded text-stone-600 mb-8">
                                ไม่พบประวัติการฝาก
                            </div>
                        ) : (
                            <div className="space-y-2 mb-8">
                                {deposits.map(tx => (
                                    <div key={tx.id} className="flex items-center justify-between p-3 bg-stone-900/30 border border-stone-800 rounded hover:bg-stone-900/60 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-emerald-950/30 p-2 rounded text-emerald-500">
                                                <ArrowDownLeft size={14} />
                                            </div>
                                            <div>
                                                <div className="text-xs text-stone-500 font-mono">{new Date(tx.timestamp).toLocaleString()}</div>
                                                <div className="text-sm font-bold text-stone-300">{tx.description}</div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-mono font-bold text-emerald-400 text-sm">+{Math.abs(tx.amount).toLocaleString()} {CURRENCY}</div>
                                            <span className="text-[10px] px-1.5 py-0.5 rounded border uppercase font-bold bg-emerald-900/20 text-emerald-500 border-emerald-900/50">
                                                {tx.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Withdrawal History */}
                        <h3 className="text-lg font-display font-bold text-stone-400 mb-4 flex items-center gap-2 border-b border-stone-800 pb-2">
                            <ArrowUpRight size={18} className="text-red-500" /> ประวัติการถอนเงิน
                        </h3>

                        {withdrawals.length === 0 ? (
                            <div className="p-8 text-center bg-stone-900/50 border border-stone-800 border-dashed rounded text-stone-600">
                                ไม่พบประวัติการถอน
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {withdrawals.map(tx => (
                                    <div key={tx.id} className="flex items-center justify-between p-3 bg-stone-900/30 border border-stone-800 rounded hover:bg-stone-900/60 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-red-950/30 p-2 rounded text-red-500">
                                                <LogOut size={14} />
                                            </div>
                                            <div>
                                                <div className="text-xs text-stone-500 font-mono">{new Date(tx.timestamp).toLocaleString()}</div>
                                                <div className="text-sm font-bold text-stone-300">{tx.description}</div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-mono font-bold text-white text-sm">{Math.abs(tx.amount).toLocaleString()} {CURRENCY}</div>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded border uppercase font-bold 
                                            ${tx.status === 'COMPLETED' ? 'bg-emerald-900/20 text-emerald-500 border-emerald-900/50' :
                                                    tx.status === 'REJECTED' ? 'bg-red-900/20 text-red-500 border-red-900/50' :
                                                        'bg-yellow-900/20 text-yellow-500 border-yellow-900/50'}`}>
                                                {tx.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-stone-950 text-stone-200 font-sans relative">

            {/* Toast Notifications */}
            <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
                {notifications.map(n => (
                    <div key={n.id} className="pointer-events-auto flex items-start gap-3 p-4 rounded-lg shadow-2xl border backdrop-blur-md animate-in slide-in-from-right duration-500 fade-in w-80 bg-stone-900/90 border-yellow-600/50">
                        <div className="p-1 rounded-full bg-yellow-500/20 text-yellow-400">
                            <Bell size={18} />
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-yellow-400">แจ้งเตือนใหม่</h4>
                            <p className="text-xs text-stone-300 mt-1">{n.message}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Confirmation Modal Overlay */}
            {confirmAction && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-stone-900 border border-stone-700 w-full max-w-sm rounded-xl shadow-2xl overflow-hidden transform transition-all scale-100">
                        <div className="p-6 text-center">
                            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border-4 
                          ${confirmAction.action === 'APPROVED' ? 'bg-emerald-900/30 border-emerald-500/20 text-emerald-500' : 'bg-red-900/30 border-red-500/20 text-red-500'}`}>
                                {confirmAction.action === 'APPROVED' ? <CheckCircle size={32} /> : <XCircle size={32} />}
                            </div>

                            <h3 className="text-xl font-bold text-white mb-2">
                                ยืนยันการ {confirmAction.action === 'APPROVED' ? 'อนุมัติ' : 'ปฏิเสธ'}?
                            </h3>
                            <p className="text-stone-400 text-sm mb-4">
                                {confirmAction.details}
                            </p>

                            <div className="bg-stone-950 p-3 rounded border border-stone-800 mb-6">
                                <div className="text-xs text-stone-500 uppercase tracking-wider">จำนวนเงิน</div>
                                <div className="text-2xl font-mono font-bold text-white">
                                    {confirmAction.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {CURRENCY}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => setConfirmAction(null)}
                                    className="py-3 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold transition-colors"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    onClick={handleConfirmAction}
                                    className={`py-3 rounded font-bold text-white shadow-lg transition-transform hover:scale-[1.02]
                                ${confirmAction.action === 'APPROVED' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'}`}
                                >
                                    ยืนยัน
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Admin Navbar */}
            <nav className="bg-stone-900 border-b border-yellow-900/20 p-4 sticky top-0 z-30">
                <div className="w-full px-6 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="bg-red-900/20 p-2 rounded text-red-500">
                            <ShieldCheck size={24} />
                        </div>
                        <div>
                            <h1 className="text-xl font-display font-bold text-white">แผงควบคุมผู้บริหาร</h1>
                            <span className="text-[10px] text-stone-500 uppercase tracking-widest">ระบบจัดการหลังบ้าน</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-stone-400 font-mono">{currentUser.username}</span>
                        <button
                            onClick={onLogout}
                            className="bg-stone-800 hover:bg-stone-700 p-2 rounded transition-colors text-red-400"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </nav>

            <div className="w-full px-6 py-6 space-y-8 max-w-[1920px] mx-auto">

                {/* === Notification / Approval Center === */}
                {(pendingDeposits.length > 0 || pendingWithdrawals.length > 0) && (
                    <div className="bg-stone-900 border-l-4 border-yellow-500 shadow-2xl overflow-hidden rounded-r-lg animate-in slide-in-from-top-4 duration-500">
                        <div className="bg-yellow-900/20 p-3 flex items-center justify-between border-b border-yellow-900/30">
                            <div className="flex items-center gap-2 text-yellow-500 font-bold uppercase tracking-wider text-sm">
                                <Bell className="animate-pulse" size={16} /> คำร้องที่รอดำเนินการ ({pendingDeposits.length + pendingWithdrawals.length})
                            </div>
                        </div>
                        <div className="max-h-96 overflow-y-auto custom-scrollbar">

                            {/* Deposits First (Green) */}
                            {pendingDeposits.map(d => (
                                <div key={d.id} className="p-4 border-b border-stone-800 flex items-center justify-between hover:bg-emerald-950/10 transition-colors bg-emerald-950/5">
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 bg-emerald-900/20 rounded border border-emerald-900/50 text-emerald-500">
                                            <ArrowDownLeft size={16} />
                                        </div>
                                        <div>
                                            <div className="font-bold text-white text-sm flex items-center gap-2">
                                                <span className="text-yellow-500">{d.username}</span>
                                                <span className="text-xs bg-emerald-900/40 text-emerald-300 px-1.5 rounded">ฝากเงิน</span>
                                            </div>
                                            <div className="text-xs text-stone-500 font-mono mt-0.5">{new Date(d.timestamp).toLocaleString()}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {/* Slip Preview */}
                                        {d.slipImage && (
                                            <div className="w-12 h-16 bg-white rounded overflow-hidden border border-stone-700 cursor-pointer hover:scale-150 hover:z-10 transition-transform">
                                                <img src={d.slipImage} alt="Slip" className="w-full h-full object-cover" />
                                            </div>
                                        )}
                                        <span className="font-mono font-bold text-lg text-emerald-400">{d.amount.toLocaleString()} <span className="text-stone-500 text-xs">{CURRENCY}</span></span>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => initiateProcessDeposit(d, 'REJECTED')}
                                                className="px-3 py-1.5 rounded border border-stone-700 bg-stone-900 text-stone-400 text-xs font-bold uppercase hover:bg-red-900/20 hover:text-red-400 flex items-center gap-1 transition-colors"
                                            >
                                                <XCircle size={14} /> ปฏิเสธ
                                            </button>
                                            <button
                                                onClick={() => initiateProcessDeposit(d, 'APPROVED')}
                                                className="px-3 py-1.5 rounded border border-emerald-500 bg-emerald-600 text-white text-xs font-bold uppercase hover:bg-emerald-500 flex items-center gap-1 transition-colors shadow-lg shadow-emerald-900/20"
                                            >
                                                <CheckCircle size={14} /> อนุมัติ
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Withdrawals (Red) */}
                            {pendingWithdrawals.map(w => (
                                <div key={w.id} className="p-4 border-b border-stone-800 flex items-center justify-between hover:bg-red-950/10 transition-colors bg-red-950/5">
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 bg-red-900/20 rounded border border-red-900/50 text-red-500">
                                            <ArrowUpRight size={16} />
                                        </div>
                                        <div>
                                            <div className="font-bold text-white text-sm flex items-center gap-2">
                                                <span className="text-yellow-500">{w.username}</span>
                                                <span className="text-xs bg-red-900/40 text-red-300 px-1.5 rounded">ถอนเงิน</span>
                                            </div>
                                            <div className="text-xs text-stone-500 font-mono mt-0.5">{new Date(w.timestamp).toLocaleString()}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <span className="font-mono font-bold text-lg text-white">{w.amount.toLocaleString()} <span className="text-stone-500 text-xs">{CURRENCY}</span></span>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => initiateProcessWithdrawal(w, 'REJECTED')}
                                                className="px-3 py-1.5 rounded border border-red-900/50 bg-stone-900 text-stone-400 text-xs font-bold uppercase hover:bg-red-900/20 hover:text-red-400 flex items-center gap-1 transition-colors"
                                            >
                                                <XCircle size={14} /> ปฏิเสธ
                                            </button>
                                            <button
                                                onClick={() => initiateProcessWithdrawal(w, 'APPROVED')}
                                                className="px-3 py-1.5 rounded border border-red-500 bg-red-600 text-white text-xs font-bold uppercase hover:bg-red-500 flex items-center gap-1 transition-colors shadow-lg shadow-red-900/20"
                                            >
                                                <CheckCircle size={14} /> อนุมัติ
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* System Settings: QR Code */}
                <div className="bg-stone-900 border border-stone-800 shadow-xl rounded-lg p-6 flex flex-col md:flex-row items-start md:items-center gap-6">
                    <div className="flex items-center gap-4 flex-1">
                        <div className="bg-blue-900/20 p-3 rounded-lg border border-blue-900/50 text-blue-400">
                            <QrCode size={32} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">ตั้งค่าบัญชีรับเงิน (QR)</h3>
                            <p className="text-sm text-stone-400">ตั้งค่า QR Code สำหรับให้ผู้เล่นโอนเงินเข้ามา</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {systemQr && (
                            <div className="w-16 h-16 bg-white rounded p-1">
                                <img src={systemQr} alt="System QR" className="w-full h-full object-contain" />
                            </div>
                        )}

                        <div
                            className="relative cursor-pointer bg-stone-950 hover:bg-stone-800 border border-stone-700 border-dashed rounded-lg px-6 py-3 flex items-center gap-3 transition-colors"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                ref={fileInputRef}
                                onChange={handleQrUpload}
                            />
                            <Upload size={18} className="text-stone-400" />
                            <span className="text-sm font-bold text-stone-300">อัปโหลด QR ใหม่</span>
                        </div>
                    </div>
                </div>

                {/* System Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-stone-900 p-5 border border-stone-800 shadow-lg">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-stone-500 text-xs uppercase tracking-widest">ผู้ใช้งานทั้งหมด</span>
                            <Users size={16} className="text-blue-400" />
                        </div>
                        <div className="text-3xl font-display font-bold text-white">{users.length}</div>
                    </div>

                    <div className="bg-stone-900 p-5 border border-stone-800 shadow-lg">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-stone-500 text-xs uppercase tracking-widest">เหมืองทั้งหมด</span>
                            <Hammer size={16} className="text-yellow-500" />
                        </div>
                        <div className="text-3xl font-display font-bold text-white">{rigs.length}</div>
                    </div>

                    <div className="bg-stone-900 p-5 border border-stone-800 shadow-lg">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-stone-500 text-xs uppercase tracking-widest">ยอดเงินลงทุนรวม</span>
                            <Coins size={16} className="text-emerald-500" />
                        </div>
                        <div className="text-3xl font-display font-bold text-white tracking-tight">{totalInvestment.toLocaleString()} <span className="text-sm font-sans font-normal text-stone-600">{CURRENCY}</span></div>
                    </div>

                    <div className="bg-stone-900 p-5 border border-stone-800 shadow-lg">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-stone-500 text-xs uppercase tracking-widest">ผลผลิตรายวันรวม</span>
                            <LayoutDashboard size={16} className="text-purple-400" />
                        </div>
                        <div className="text-3xl font-display font-bold text-white">+{totalDailyProduction.toFixed(1)}</div>
                    </div>
                </div>

                {/* Users Table */}
                <div className="bg-stone-900 border border-stone-800 shadow-xl">
                    <div className="p-4 border-b border-stone-800 flex justify-between items-center bg-stone-900/50">
                        <h2 className="font-display font-bold text-lg text-yellow-500/80">ฐานข้อมูลผู้ใช้งาน</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" size={14} />
                            <input
                                type="text"
                                placeholder="ค้นหาไอดี..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="bg-stone-950 border border-stone-700 rounded-sm pl-9 pr-4 py-1.5 text-sm focus:outline-none focus:border-yellow-600 text-stone-200 placeholder:text-stone-700"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-stone-950 text-stone-500 uppercase text-[10px] tracking-wider">
                                <tr>
                                    <th className="p-4 font-normal">รหัสผู้ใช้งาน</th>
                                    <th className="p-4 font-normal">ชื่อผู้ใช้</th>
                                    <th className="p-4 font-normal">บทบาท</th>
                                    <th className="p-4 font-normal">เหมือง</th>
                                    <th className="p-4 text-right font-normal">เงินทุน</th>
                                    <th className="p-4 text-right font-normal">ผลตอบแทน/วัน</th>
                                    <th className="p-4 font-normal">สถานะ</th>
                                    <th className="p-4 font-normal"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-800">
                                {filteredUsers.map(user => (
                                    <tr
                                        key={user.id}
                                        onClick={() => setSelectedUser(user)}
                                        className="hover:bg-stone-800/50 transition-colors group cursor-pointer"
                                    >
                                        <td className="p-4 font-mono text-stone-600 text-xs group-hover:text-stone-400">{user.id}</td>
                                        <td className="p-4 font-bold text-stone-300 group-hover:text-white transition-colors">{user.username}</td>
                                        <td className="p-4">
                                            <span className={`text-[10px] px-2 py-0.5 rounded border ${user.role === 'ADMIN' ? 'bg-red-900/20 text-red-400 border-red-900/30' : 'bg-stone-800 text-stone-400 border-stone-700'}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="p-4 text-stone-400">{getRigsForUser(user.id).length}</td>
                                        <td className="p-4 text-right font-mono text-emerald-500 font-bold">
                                            {user.role === 'ADMIN' ? '-' : user.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="p-4 text-right font-mono text-yellow-600">
                                            +{getDailyProfitForUser(user.id).toFixed(2)}
                                        </td>
                                        <td className="p-4">
                                            <span className="flex items-center gap-2 text-xs text-green-500">
                                                <span className="relative flex h-2 w-2">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                                </span>
                                                ออนไลน์
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <ChevronRight size={16} className="text-stone-600 group-hover:text-yellow-500 transition-colors" />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Detail Modal */}
            <UserDetailModal />
        </div>
    );
};