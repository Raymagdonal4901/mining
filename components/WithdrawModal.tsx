import React, { useState, useRef, useEffect } from 'react';
import { X, Wallet, Send, QrCode, Upload, Image as ImageIcon, AlertTriangle, CheckCircle, ArrowRight, Clock } from 'lucide-react';
import { CURRENCY, MIN_WITHDRAW_AMOUNT, MAX_WITHDRAW_AMOUNT } from '../constants';

interface WithdrawModalProps {
    isOpen: boolean;
    onClose: () => void;
    walletBalance: number;
    onWithdraw: (amount: number) => void;
    savedQrCode?: string;
    onSaveQr: (base64: string) => void;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
    isOpen,
    onClose,
    walletBalance,
    onWithdraw,
    savedQrCode,
    onSaveQr
}) => {
    const [amount, setAmount] = useState<string>('');
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isConfirming, setIsConfirming] = useState(false);
    const [error, setError] = useState<string>('');

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setIsConfirming(false);
            setAmount('');
            setError('');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    // --- Mode 1: Setup QR Code ---
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setUploadedFile(file);

            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveQr = () => {
        if (previewUrl) {
            onSaveQr(previewUrl);
        }
    };

    // --- Mode 2: Withdraw Form ---
    const validateAmount = (val: number): string | null => {
        if (isNaN(val) || val <= 0) return 'กรุณาระบุจำนวนเงิน';
        if (val < MIN_WITHDRAW_AMOUNT) return `ถอนขั้นต่ำ ${MIN_WITHDRAW_AMOUNT} ${CURRENCY}`;
        if (val > MAX_WITHDRAW_AMOUNT) return `ถอนสูงสุด ${MAX_WITHDRAW_AMOUNT.toLocaleString()} ${CURRENCY} ต่อครั้ง`;
        if (val > walletBalance) return 'ยอดเงินไม่เพียงพอ';
        return null;
    };

    const handleWithdrawClick = () => {
        const val = parseFloat(amount);
        const validationError = validateAmount(val);

        if (validationError) {
            setError(validationError);
            return;
        }

        setError('');
        setIsConfirming(true);
    };

    const handleConfirmWithdraw = () => {
        const val = parseFloat(amount);
        const validationError = validateAmount(val);

        if (!validationError) {
            onWithdraw(val);
            setAmount('');
            setIsConfirming(false);
            onClose();
        }
    };

    const isSetupMode = !savedQrCode;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <div className="bg-slate-800 border border-slate-700 w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden relative flex flex-col max-h-[85vh]">

                {/* Header */}
                <div className="bg-slate-900 p-4 border-b border-slate-700 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        {isSetupMode ? <QrCode className="text-yellow-500" /> : <Wallet className="text-emerald-500" />}
                        {isSetupMode ? 'ตั้งค่าบัญชีรับเงิน' : isConfirming ? 'ยืนยันรายการ' : 'ถอนเงิน'}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 space-y-6 flex-1 overflow-y-auto custom-scrollbar">

                    {isSetupMode ? (
                        // --- VIEW 1: Upload QR ---
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                            <div className="bg-yellow-900/20 border border-yellow-700/30 p-4 rounded-lg flex gap-3">
                                <AlertTriangle className="text-yellow-500 shrink-0" size={20} />
                                <div className="text-xs text-yellow-200/80 leading-relaxed">
                                    <span className="font-bold text-yellow-500 block mb-1">ต้องดำเนินการ</span>
                                    เพื่อรับเงิน คุณต้องอัปโหลด QR Code บัญชีธนาคารของคุณ การตั้งค่านี้ทำเพียงครั้งเดียว
                                </div>
                            </div>

                            <div
                                className="border-2 border-dashed border-slate-600 hover:border-slate-500 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-900/50"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                />

                                {previewUrl ? (
                                    <div className="relative w-32 h-32">
                                        <img src={previewUrl} alt="QR Preview" className="w-full h-full object-cover rounded-lg shadow-lg" />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity rounded-lg">
                                            <Upload size={24} className="text-white" />
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-3 text-slate-400">
                                            <ImageIcon size={32} />
                                        </div>
                                        <span className="text-slate-300 font-bold text-sm">แตะเพื่ออัปโหลดรูป QR</span>
                                        <span className="text-slate-500 text-xs mt-1">รองรับ JPG, PNG</span>
                                    </>
                                )}
                            </div>

                            <button
                                onClick={handleSaveQr}
                                disabled={!previewUrl}
                                className="w-full bg-yellow-600 hover:bg-yellow-500 disabled:bg-slate-700 disabled:text-slate-500 text-stone-900 font-bold py-3 rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all font-display tracking-wide"
                            >
                                <CheckCircle size={18} /> บันทึกบัญชีรับเงิน
                            </button>
                        </div>
                    ) : isConfirming ? (
                        // --- VIEW 3: Confirmation ---
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300 text-center">
                            <div className="w-16 h-16 bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
                                <ArrowRight size={32} className="text-emerald-500" />
                            </div>

                            <h3 className="text-stone-300 font-medium mb-1">คุณกำลังส่งคำร้องขอถอนเงิน</h3>
                            <div className="text-4xl font-mono font-bold text-white mb-6">
                                {parseFloat(amount).toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-sm text-stone-500">{CURRENCY}</span>
                            </div>

                            <div className="bg-slate-900 p-4 rounded-lg border border-slate-700 mb-6 flex items-center gap-3 text-left">
                                <div className="w-12 h-12 bg-white p-0.5 rounded flex items-center justify-center overflow-hidden shrink-0">
                                    <img src={savedQrCode} alt="Saved QR" className="w-full h-full object-cover" />
                                </div>
                                <div>
                                    <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">ปลายทางโอนเงิน</div>
                                    <div className="text-sm text-white font-bold">บัญชีธนาคารที่คุณผูกไว้</div>
                                </div>
                            </div>

                            <div className="bg-yellow-900/20 border border-yellow-700/30 p-3 rounded-lg mb-4 flex gap-2 items-center text-left">
                                <Clock className="text-yellow-500 shrink-0" size={16} />
                                <p className="text-xs text-yellow-200/80">Admin จะตรวจสอบและโอนเงินภายใน 5-10 นาที</p>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => setIsConfirming(false)}
                                    className="py-3 rounded-lg border border-slate-600 text-slate-400 font-bold hover:bg-slate-700 hover:text-white transition-colors"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    onClick={handleConfirmWithdraw}
                                    className="py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-900/20"
                                >
                                    ยืนยัน
                                </button>
                            </div>
                        </div>
                    ) : (
                        // --- VIEW 2: Withdraw Form ---
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="text-center space-y-1 mb-6">
                                <span className="text-sm text-slate-400">เงินทุนที่ถอนได้</span>
                                <div className="text-3xl font-bold text-white font-mono">{walletBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })} {CURRENCY}</div>
                            </div>

                            <div className="space-y-4">
                                <div className="bg-slate-900 p-3 rounded-lg border border-slate-700 flex items-center gap-3">
                                    <div className="w-10 h-10 bg-white p-0.5 rounded flex items-center justify-center overflow-hidden shrink-0">
                                        <img src={savedQrCode} alt="Saved QR" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">บัญชีรับเงิน</div>
                                        <div className="text-sm text-emerald-400 flex items-center gap-1 font-bold truncate">
                                            <CheckCircle size={12} /> เชื่อมต่อ QR แล้ว
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300">จำนวนเงินที่ต้องการถอน</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={amount}
                                            onChange={(e) => {
                                                setAmount(e.target.value);
                                                setError('');
                                            }}
                                            placeholder="0.00"
                                            min={MIN_WITHDRAW_AMOUNT}
                                            max={MAX_WITHDRAW_AMOUNT}
                                            className={`w-full bg-slate-900 border rounded-lg py-3 px-4 text-white focus:border-emerald-500 outline-none transition-colors ${error ? 'border-red-500' : 'border-slate-600'}`}
                                        />
                                        <button
                                            onClick={() => setAmount(Math.min(walletBalance, MAX_WITHDRAW_AMOUNT).toString())}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs bg-slate-700 hover:bg-slate-600 text-emerald-400 px-2 py-1 rounded"
                                        >
                                            สูงสุด
                                        </button>
                                    </div>
                                    {error && (
                                        <p className="text-xs text-red-400">{error}</p>
                                    )}
                                    <p className="text-[10px] text-slate-500">ขั้นต่ำ {MIN_WITHDRAW_AMOUNT} {CURRENCY} | สูงสุด {MAX_WITHDRAW_AMOUNT.toLocaleString()} {CURRENCY}</p>
                                </div>
                            </div>

                            <button
                                onClick={handleWithdrawClick}
                                disabled={!amount || parseFloat(amount) <= 0}
                                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold py-3 rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all mt-6"
                            >
                                ถอนเงิน <Send size={18} />
                            </button>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};