import React, { useState, useEffect, useRef } from 'react';
import { X, QrCode, ArrowRight, CheckCircle, ShieldCheck, Upload, AlertCircle, Clock, Loader2 } from 'lucide-react';
import { CURRENCY, MIN_DEPOSIT_AMOUNT } from '../constants';
import { api } from '../services/api';

interface DepositModalProps {
    isOpen: boolean;
    onClose: () => void;
    onDepositSuccess: () => void;
}

export const DepositModal: React.FC<DepositModalProps> = ({ isOpen, onClose, onDepositSuccess }) => {
    const [amount, setAmount] = useState('');
    const [step, setStep] = useState<'INPUT' | 'PAYMENT' | 'SUCCESS'>('INPUT');
    const [systemQr, setSystemQr] = useState<string | null>(null);

    // Slip State
    const [slipFile, setSlipFile] = useState<File | null>(null);
    const [slipPreview, setSlipPreview] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setAmount('');
            setStep('INPUT');
            setSlipFile(null);
            setSlipPreview(null);

            const fetchConfig = async () => {
                try {
                    const config = await api.getSystemConfig();
                    setSystemQr(config.receivingQrCode || null);
                } catch (e) {
                    console.error("Failed to fetch system config", e);
                }
            };
            fetchConfig();
        }
    }, [isOpen]);

    const handleNextStep = () => {
        const val = parseFloat(amount);
        if (!amount || val < MIN_DEPOSIT_AMOUNT) {
            alert(`จำนวนเงินฝากขั้นต่ำ ${MIN_DEPOSIT_AMOUNT} ${CURRENCY}`);
            return;
        }
        setStep('PAYMENT');
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSlipFile(file);

            const reader = new FileReader();
            reader.onloadend = () => {
                setSlipPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleConfirmPayment = async () => {
        if (!slipPreview) {
            alert('กรุณาอัปโหลดสลิปการโอนเงิน');
            return;
        }

        try {
            await api.createDepositRequest(
                parseFloat(amount),
                slipPreview
            );
            setStep('SUCCESS');
            onDepositSuccess();
        } catch (e: any) {
            alert('ส่งคำขอฝากเงินไม่สำเร็จ: ' + e.message);
        }
    };

    const resetUpload = (e: React.MouseEvent) => {
        e.stopPropagation();
        setSlipFile(null);
        setSlipPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4">
            <div className="bg-stone-900 border border-stone-700 w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden relative flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="bg-gradient-to-r from-emerald-900/40 to-stone-900 p-4 border-b border-emerald-900/30 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="bg-emerald-500/10 p-2 rounded text-emerald-500">
                            <QrCode size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white leading-none">ฝากเงิน</h2>
                            <span className="text-[10px] text-emerald-500/70 font-mono uppercase tracking-widest">ต้องรอ Admin อนุมัติ</span>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-stone-500 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 overflow-y-auto custom-scrollbar">

                    {/* STEP 1: INPUT AMOUNT */}
                    {step === 'INPUT' && (
                        <div className="space-y-6 animate-in slide-in-from-right duration-300">
                            <div className="text-center space-y-2">
                                <label className="text-sm font-medium text-stone-400">ระบุจำนวนเงินฝาก</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        placeholder="0.00"
                                        autoFocus
                                        min={MIN_DEPOSIT_AMOUNT}
                                        className="w-full bg-stone-950 border border-stone-800 rounded-xl py-4 px-4 text-center text-3xl font-mono font-bold text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all placeholder:text-stone-800"
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-stone-600 font-bold">{CURRENCY}</span>
                                </div>
                                <p className="text-xs text-stone-500">ขั้นต่ำ {MIN_DEPOSIT_AMOUNT} {CURRENCY}</p>
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                                {[500, 1000, 5000].map(val => (
                                    <button
                                        key={val}
                                        onClick={() => setAmount(val.toString())}
                                        className="py-2 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold border border-stone-700 transition-colors"
                                    >
                                        +{val.toLocaleString()}
                                    </button>
                                ))}
                            </div>

                            <div className="bg-yellow-900/20 border border-yellow-700/30 p-4 rounded-lg flex gap-3 items-start">
                                <Clock className="text-yellow-500 shrink-0 mt-0.5" size={16} />
                                <div className="text-xs text-stone-400">
                                    <span className="font-bold text-yellow-500 block mb-1">หมายเหตุ</span>
                                    หลังจากส่งสลิป Admin จะตรวจสอบและอนุมัติภายใน 5-10 นาที
                                </div>
                            </div>

                            <button
                                onClick={handleNextStep}
                                disabled={!amount || parseFloat(amount) < MIN_DEPOSIT_AMOUNT}
                                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-stone-800 disabled:text-stone-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-emerald-900/20 transition-all flex items-center justify-center gap-2 mt-4"
                            >
                                ดำเนินการชำระเงิน <ArrowRight size={18} />
                            </button>
                        </div>
                    )}

                    {/* STEP 2: SHOW QR & UPLOAD SLIP */}
                    {step === 'PAYMENT' && (
                        <div className="space-y-6 animate-in slide-in-from-right duration-300 text-center">

                            {!systemQr ? (
                                <div className="bg-red-900/20 border border-red-900/50 p-6 rounded-xl">
                                    <AlertCircle className="text-red-500 mx-auto mb-2" size={32} />
                                    <p className="text-red-400 font-bold">ปิดปรับปรุงระบบ</p>
                                    <p className="text-stone-500 text-sm mt-1">ระบบฝากเงินไม่พร้อมใช้งาน กรุณาติดต่อแอดมิน</p>
                                </div>
                            ) : (
                                <>
                                    {/* QR Section */}
                                    <div className="space-y-4">
                                        <div className="bg-white p-4 rounded-xl mx-auto w-48 shadow-[0_0_30px_rgba(16,185,129,0.2)] relative group">
                                            <img src={systemQr} alt="Deposit QR" className="w-full h-full object-contain" />
                                        </div>
                                        <div>
                                            <p className="text-stone-400 text-xs mb-1">สแกน QR แล้วโอนจำนวน</p>
                                            <div className="text-2xl font-mono font-bold text-white">
                                                {parseFloat(amount).toLocaleString(undefined, { minimumFractionDigits: 2 })} {CURRENCY}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="h-px bg-stone-800 w-full"></div>

                                    {/* Upload Section */}
                                    <div
                                        className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-all ${slipFile
                                            ? 'border-emerald-500/50 bg-emerald-900/10'
                                            : 'border-stone-700 hover:border-stone-500 hover:bg-stone-800/50 cursor-pointer'
                                            }`}
                                        onClick={() => !slipFile && fileInputRef.current?.click()}
                                    >
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                        />

                                        {slipFile ? (
                                            <div className="relative w-full">
                                                <div className="w-32 h-40 mx-auto bg-stone-950 rounded-lg overflow-hidden border border-stone-600 mb-4 relative">
                                                    {slipPreview && <img src={slipPreview} alt="Slip" className="w-full h-full object-cover" />}
                                                    <div className="absolute inset-0 bg-emerald-900/60 flex items-center justify-center">
                                                        <div className="bg-emerald-500 rounded-full p-2">
                                                            <CheckCircle className="text-white" size={24} />
                                                        </div>
                                                    </div>
                                                </div>
                                                <p className="text-emerald-400 text-sm font-bold">อัปโหลดสลิปแล้ว</p>
                                                <button
                                                    onClick={resetUpload}
                                                    className="text-xs text-stone-500 hover:text-white mt-2 underline"
                                                >
                                                    ลบและอัปโหลดใหม่
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="w-12 h-12 bg-stone-800 rounded-full flex items-center justify-center mb-3 text-stone-400">
                                                    <Upload size={24} />
                                                </div>
                                                <span className="text-stone-300 font-bold text-sm">อัปโหลดสลิปโอนเงิน</span>
                                                <span className="text-stone-500 text-xs mt-1">รองรับ JPG, PNG</span>
                                            </>
                                        )}
                                    </div>

                                    <button
                                        onClick={handleConfirmPayment}
                                        disabled={!slipFile}
                                        className={`w-full font-bold py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2
                                    ${slipFile
                                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/20'
                                                : 'bg-stone-800 text-stone-500 cursor-not-allowed border border-stone-700'
                                            }
                                `}
                                    >
                                        <CheckCircle size={18} /> ส่งคำขอฝากเงิน
                                    </button>

                                    <button
                                        onClick={() => setStep('INPUT')}
                                        className="text-xs text-stone-500 hover:text-stone-300 underline"
                                    >
                                        ยกเลิก / เปลี่ยนจำนวนเงิน
                                    </button>
                                </>
                            )}
                        </div>
                    )}

                    {/* STEP 3: SUCCESS */}
                    {step === 'SUCCESS' && (
                        <div className="py-8 text-center space-y-6 animate-in zoom-in duration-300">
                            <div className="w-24 h-24 bg-yellow-500 rounded-full mx-auto flex items-center justify-center shadow-[0_0_40px_rgba(234,179,8,0.5)]">
                                <Clock className="text-stone-900 w-12 h-12" />
                            </div>

                            <div>
                                <h3 className="text-2xl font-display font-bold text-white mb-2">ส่งคำขอแล้ว!</h3>
                                <p className="text-yellow-400 text-lg font-mono font-bold">{parseFloat(amount).toLocaleString()} {CURRENCY}</p>
                                <p className="text-stone-500 text-sm mt-2">รอ Admin ตรวจสอบและอนุมัติ</p>
                                <p className="text-stone-600 text-xs mt-1">ปกติใช้เวลา 5-10 นาที</p>
                            </div>

                            <button
                                onClick={onClose}
                                className="w-full bg-stone-800 hover:bg-stone-700 text-white font-bold py-3 rounded-xl border border-stone-600 transition-colors"
                            >
                                ปิด
                            </button>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};