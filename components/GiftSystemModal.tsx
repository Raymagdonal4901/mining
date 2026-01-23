import React from 'react';
import { X, Gift, Package, CalendarClock, Zap } from 'lucide-react';

interface GiftSystemModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const GiftSystemModal: React.FC<GiftSystemModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className="bg-stone-950 border border-yellow-600/30 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden relative flex flex-col max-h-[85vh]">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-stone-500 hover:text-white transition-colors z-10 bg-stone-900/50 rounded-full p-1"
                >
                    <X size={24} />
                </button>

                <div className="p-8 overflow-y-auto custom-scrollbar">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-600 mb-2">
                            ระบบกล่องของขวัญ
                        </h2>
                        <p className="text-stone-400">รับอุปกรณ์เสริมฟรีเพื่อเพิ่มกำไร</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        {/* Card 1: Buying */}
                        <div className="bg-stone-900 p-6 rounded-xl border border-stone-800 relative overflow-hidden group hover:border-yellow-600/50 transition-colors">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Package size={80} />
                            </div>
                            <div className="w-12 h-12 bg-yellow-600 rounded-full flex items-center justify-center mb-4 text-stone-900 shadow-lg">
                                <Zap size={24} fill="currentColor" />
                            </div>
                            <h4 className="text-lg font-bold text-white mb-2">1. เมื่อซื้อเครื่องจักร</h4>
                            <p className="text-stone-400 text-sm leading-relaxed">
                                ทันทีที่คุณลงทุนซื้อเครื่องจักรขุดแร่ใหม่ทุกครั้ง คุณจะได้รับ <span className="text-yellow-500 font-bold">กล่องสุ่ม 1 กล่อง</span> ทันที เพื่อลุ้นรับถุงมือเพิ่มโบนัสการขุด
                            </p>
                        </div>

                        {/* Card 2: 30 Days */}
                        <div className="bg-stone-900 p-6 rounded-xl border border-stone-800 relative overflow-hidden group hover:border-emerald-600/50 transition-colors">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <CalendarClock size={80} />
                            </div>
                            <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center mb-4 text-white shadow-lg">
                                <Gift size={24} />
                            </div>
                            <h4 className="text-lg font-bold text-white mb-2">2. ทุกๆ 30 วัน</h4>
                            <p className="text-stone-400 text-sm leading-relaxed">
                                เมื่อเครื่องจักรทำงานครบกำหนด <span className="text-emerald-400 font-bold">ทุกๆ 30 วัน</span> ระบบจะมอบกล่องของขวัญพิเศษให้อีก 1 กล่อง เพื่อเพิ่มประสิทธิภาพเครื่องจักรของคุณอย่างต่อเนื่อง
                            </p>
                        </div>
                    </div>

                    <div className="bg-stone-900/50 p-4 rounded-xl border border-dashed border-stone-700 text-center mb-6">
                        <p className="text-stone-300 text-sm">
                            <span className="text-yellow-500 font-bold">Tip:</span> ยิ่งระดับความหายากของอุปกรณ์สูง ยิ่งได้โบนัสรายวันมาก (สูงสุดระดับ Legendary)
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="w-full py-4 bg-gradient-to-r from-yellow-700 to-yellow-600 hover:from-yellow-600 hover:to-yellow-500 text-stone-950 font-bold text-lg rounded-xl shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.99] font-display uppercase tracking-widest"
                    >
                        รับทราบ
                    </button>
                </div>
            </div>
        </div>
    );
};