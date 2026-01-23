import React from 'react';
import { X, HelpCircle, PackageOpen } from 'lucide-react';
import { RARITY_SETTINGS, CURRENCY } from '../constants';

interface LootRatesModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const LootRatesModal: React.FC<LootRatesModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    const rates = [
        { key: 'COMMON', chance: '80%', name: 'ถุงมือทำงาน (Work)', ...RARITY_SETTINGS.COMMON },
        { key: 'RARE', chance: '11%', name: 'ถุงมือเสริมแรง (Reinforced)', ...RARITY_SETTINGS.RARE },
        { key: 'SUPER_RARE', chance: '5%', name: 'ถุงมือยุทธวิธี (Tactical)', ...RARITY_SETTINGS.SUPER_RARE },
        { key: 'EPIC', chance: '3%', name: 'ถุงมือพาวเวอร์ (Power)', ...RARITY_SETTINGS.EPIC },
        { key: 'LEGENDARY', chance: '1%', name: 'ถุงมืออินฟินิตี้ (Infinity)', ...RARITY_SETTINGS.LEGENDARY },
    ];

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
            <div className="bg-stone-950 border border-stone-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
                {/* Header */}
                <div className="bg-stone-900 p-5 border-b border-stone-800 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="bg-yellow-900/20 p-2 rounded text-yellow-500">
                            <PackageOpen size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-display font-bold text-white">อัตราการสุ่มกล่องเสบียง</h2>
                            <p className="text-xs text-stone-500 uppercase tracking-wider">โอกาสได้รับอุปกรณ์เสริม</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-stone-500 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 overflow-y-auto custom-scrollbar">
                    <p className="text-stone-400 text-sm mb-6 font-light">
                        การซื้อเครื่องจักรขุดแร่ทุกครั้งจะมาพร้อมกับกล่องเสบียงฟรี ซึ่งบรรจุ
                        <span className="text-yellow-500 font-bold"> ถุงมือเพิ่มประสิทธิภาพ</span>
                        โดยจะช่วยเพิ่มผลผลิตรายวันให้กับเครื่องจักรของคุณอย่างถาวร
                    </p>

                    <div className="space-y-3">
                        {rates.map((tier) => (
                            <div
                                key={tier.key}
                                className={`flex items-center justify-between p-4 rounded-lg border bg-stone-900/50 ${tier.border} border-opacity-30 hover:bg-stone-900 transition-colors`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded bg-stone-950 flex items-center justify-center border ${tier.border} shadow-lg`}>
                                        {/* Simple dot representation of glove color */}
                                        <div className={`w-6 h-6 rounded-full border-2 ${tier.color.replace('text-', 'border-')} ${tier.color.replace('text-', 'bg-').replace('400', '500').replace('500', '600')} opacity-80`}></div>
                                    </div>
                                    <div>
                                        <h3 className={`font-bold font-display uppercase tracking-wide text-sm ${tier.color}`}>
                                            {tier.name}
                                        </h3>
                                        <p className="text-xs text-stone-500">ระดับ {tier.label}</p>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <div className="text-sm font-bold text-stone-300">{tier.chance}</div>
                                    <div className="text-xs font-mono text-green-400">+{tier.bonus} {CURRENCY}/วัน</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 bg-stone-900/50 border-t border-stone-800 text-center">
                    <button onClick={onClose} className="text-sm text-stone-500 hover:text-stone-300 uppercase tracking-widest font-bold">
                        ปิดหน้าต่าง
                    </button>
                </div>
            </div>
        </div>
    );
};