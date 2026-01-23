import React, { useState } from 'react';
import { X, Settings, Key, Shield, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import { MockDB } from '../services/db';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    userId: string;
    onSuccess: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, userId, onSuccess }) => {
    const [activeTab, setActiveTab] = useState<'PASSWORD' | 'PIN'>('PASSWORD');

    // Password State
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // PIN State
    const [currentPin, setCurrentPin] = useState('');
    const [newPin, setNewPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');

    // Feedback State
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const resetForm = () => {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setCurrentPin('');
        setNewPin('');
        setConfirmPin('');
        setError('');
        setSuccess('');
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const handleChangePassword = async () => {
        setError('');
        setSuccess('');

        if (!currentPassword || !newPassword || !confirmPassword) {
            setError('กรุณากรอกข้อมูลให้ครบถ้วน');
            return;
        }

        if (newPassword.length < 4) {
            setError('รหัสผ่านใหม่ต้องมีอย่างน้อย 4 ตัวอักษร');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('รหัสผ่านใหม่ไม่ตรงกัน');
            return;
        }

        setLoading(true);
        try {
            MockDB.changePassword(userId, currentPassword, newPassword);
            setSuccess('เปลี่ยนรหัสผ่านสำเร็จ!');
            onSuccess();
            setTimeout(() => {
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setSuccess('');
            }, 2000);
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาด');
        } finally {
            setLoading(false);
        }
    };

    const handleChangePin = async () => {
        setError('');
        setSuccess('');

        if (!currentPin || !newPin || !confirmPin) {
            setError('กรุณากรอกข้อมูลให้ครบถ้วน');
            return;
        }

        if (!/^\d{4}$/.test(newPin)) {
            setError('PIN ใหม่ต้องเป็นตัวเลข 4 หลัก');
            return;
        }

        if (newPin !== confirmPin) {
            setError('PIN ใหม่ไม่ตรงกัน');
            return;
        }

        setLoading(true);
        try {
            MockDB.changePin(userId, currentPin, newPin);
            setSuccess('เปลี่ยน PIN สำเร็จ!');
            onSuccess();
            setTimeout(() => {
                setCurrentPin('');
                setNewPin('');
                setConfirmPin('');
                setSuccess('');
            }, 2000);
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาด');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <div className="bg-stone-900 border border-stone-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">

                {/* Header */}
                <div className="bg-stone-950 p-4 border-b border-stone-800 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="bg-stone-800 p-2 rounded text-stone-400">
                            <Settings size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">ตั้งค่าความปลอดภัย</h2>
                            <span className="text-[10px] text-stone-500 uppercase tracking-widest">Security Settings</span>
                        </div>
                    </div>
                    <button onClick={handleClose} className="text-stone-500 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-stone-800">
                    <button
                        onClick={() => { setActiveTab('PASSWORD'); setError(''); setSuccess(''); }}
                        className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-colors
              ${activeTab === 'PASSWORD'
                                ? 'text-yellow-500 border-b-2 border-yellow-500 bg-yellow-900/10'
                                : 'text-stone-500 hover:text-stone-300'}`}
                    >
                        <Key size={16} /> เปลี่ยนรหัสผ่าน
                    </button>
                    <button
                        onClick={() => { setActiveTab('PIN'); setError(''); setSuccess(''); }}
                        className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-colors
              ${activeTab === 'PIN'
                                ? 'text-yellow-500 border-b-2 border-yellow-500 bg-yellow-900/10'
                                : 'text-stone-500 hover:text-stone-300'}`}
                    >
                        <Shield size={16} /> เปลี่ยน PIN
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar">

                    {/* Error/Success Messages */}
                    {error && (
                        <div className="bg-red-900/20 border border-red-900/50 p-3 rounded-lg flex items-center gap-2 text-red-400 text-sm animate-in slide-in-from-top duration-200">
                            <AlertCircle size={16} /> {error}
                        </div>
                    )}

                    {success && (
                        <div className="bg-emerald-900/20 border border-emerald-900/50 p-3 rounded-lg flex items-center gap-2 text-emerald-400 text-sm animate-in slide-in-from-top duration-200">
                            <CheckCircle size={16} /> {success}
                        </div>
                    )}

                    {activeTab === 'PASSWORD' ? (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right duration-200">
                            <div className="space-y-2">
                                <label className="text-xs text-stone-500 uppercase tracking-wider font-bold">รหัสผ่านปัจจุบัน</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-600" size={16} />
                                    <input
                                        type="password"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-stone-950 border border-stone-800 rounded-lg py-3 pl-10 pr-4 text-white focus:border-yellow-600 outline-none transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs text-stone-500 uppercase tracking-wider font-bold">รหัสผ่านใหม่</label>
                                <div className="relative">
                                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-600" size={16} />
                                    <input
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="อย่างน้อย 4 ตัวอักษร"
                                        className="w-full bg-stone-950 border border-stone-800 rounded-lg py-3 pl-10 pr-4 text-white focus:border-yellow-600 outline-none transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs text-stone-500 uppercase tracking-wider font-bold">ยืนยันรหัสผ่านใหม่</label>
                                <div className="relative">
                                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-600" size={16} />
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="ยืนยันรหัสผ่าน"
                                        className="w-full bg-stone-950 border border-stone-800 rounded-lg py-3 pl-10 pr-4 text-white focus:border-yellow-600 outline-none transition-colors"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={handleChangePassword}
                                disabled={loading}
                                className="w-full bg-yellow-600 hover:bg-yellow-500 disabled:bg-stone-800 disabled:text-stone-600 text-stone-900 font-bold py-3 rounded-lg shadow-lg transition-all mt-4"
                            >
                                {loading ? 'กำลังดำเนินการ...' : 'เปลี่ยนรหัสผ่าน'}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right duration-200">
                            <div className="space-y-2">
                                <label className="text-xs text-stone-500 uppercase tracking-wider font-bold">PIN ปัจจุบัน (4 หลัก)</label>
                                <div className="relative">
                                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-600" size={16} />
                                    <input
                                        type="password"
                                        value={currentPin}
                                        onChange={(e) => setCurrentPin(e.target.value.slice(0, 4))}
                                        placeholder="••••"
                                        maxLength={4}
                                        inputMode="numeric"
                                        className="w-full bg-stone-950 border border-stone-800 rounded-lg py-3 pl-10 pr-4 text-white text-center font-mono text-2xl tracking-[0.5em] focus:border-yellow-600 outline-none transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs text-stone-500 uppercase tracking-wider font-bold">PIN ใหม่ (4 หลัก)</label>
                                <div className="relative">
                                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-600" size={16} />
                                    <input
                                        type="password"
                                        value={newPin}
                                        onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                        placeholder="••••"
                                        maxLength={4}
                                        inputMode="numeric"
                                        className="w-full bg-stone-950 border border-stone-800 rounded-lg py-3 pl-10 pr-4 text-white text-center font-mono text-2xl tracking-[0.5em] focus:border-yellow-600 outline-none transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs text-stone-500 uppercase tracking-wider font-bold">ยืนยัน PIN ใหม่</label>
                                <div className="relative">
                                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-600" size={16} />
                                    <input
                                        type="password"
                                        value={confirmPin}
                                        onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                        placeholder="••••"
                                        maxLength={4}
                                        inputMode="numeric"
                                        className="w-full bg-stone-950 border border-stone-800 rounded-lg py-3 pl-10 pr-4 text-white text-center font-mono text-2xl tracking-[0.5em] focus:border-yellow-600 outline-none transition-colors"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={handleChangePin}
                                disabled={loading}
                                className="w-full bg-yellow-600 hover:bg-yellow-500 disabled:bg-stone-800 disabled:text-stone-600 text-stone-900 font-bold py-3 rounded-lg shadow-lg transition-all mt-4"
                            >
                                {loading ? 'กำลังดำเนินการ...' : 'เปลี่ยน PIN'}
                            </button>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};
