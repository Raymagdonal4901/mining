import React from 'react';
import { X, AlertCircle, CheckCircle2, Pickaxe, Sparkles, Gem, Hammer, HelpCircle, Coins, Lock, Hexagon, Cable, TowerControl } from 'lucide-react';
import { CURRENCY, RIG_PRESETS, RigPreset } from '../constants';

interface InvestmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (preset: RigPreset) => void;
    onOpenRates: () => void;
    walletBalance: number;
    currentRigCount: number;
    maxRigs: number;
}

export const InvestmentModal: React.FC<InvestmentModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    onOpenRates,
    walletBalance,
    currentRigCount,
    maxRigs
}) => {
    if (!isOpen) return null;

    const isLimitReached = currentRigCount >= maxRigs;

    const handleBuy = (preset: RigPreset) => {
        if (isLimitReached) {
            alert("คุณมีเครื่องจักรครบตามจำนวนที่กำหนดแล้ว");
            return;
        }
        if (walletBalance >= preset.price) {
            onConfirm(preset);
            onClose();
        }
    };

    // Helper to render premium icons based on tier ID (Materials)
    const renderTierIcon = (id: number) => {
        const baseClass = "relative flex items-center justify-center transition-transform group-hover:scale-110 duration-500";

        switch (id) {
            case 1: // Tier 1: Coal -> Shovel/Pickaxe
                return (
                    <div className={`${baseClass} w-24 h-24 rounded-full border-4 bg-gradient-to-br from-stone-800 to-black border-stone-600 text-stone-400 shadow-2xl shadow-black/50`}>
                        <Pickaxe size={48} strokeWidth={1.5} />
                        <div className="absolute -bottom-2 -right-2 bg-stone-900 p-2 rounded-full border border-stone-700 shadow-lg">
                            <Hexagon size={20} className="text-stone-500 fill-stone-600" />
                        </div>
                    </div>
                );
            case 2: // Tier 2: Copper -> Copper Wire
                return (
                    <div className={`${baseClass} w-24 h-24 rounded-full border-4 bg-gradient-to-br from-orange-900 to-stone-900 border-orange-600 text-orange-500 shadow-2xl shadow-orange-900/40`}>
                        <Cable size={48} strokeWidth={2} />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-8 h-8 bg-orange-500/20 rounded-full blur-sm"></div>
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-stone-900 p-2 rounded-full border border-orange-800 shadow-lg">
                            <div className="w-5 h-5 rounded-full border-2 border-orange-600 bg-orange-900"></div>
                        </div>
                    </div>
                );
            case 3: // Tier 3: Iron -> Mill/Hammer
                return (
                    <div className={`${baseClass} w-28 h-28 rounded-full border-4 bg-gradient-to-br from-slate-600 to-slate-900 border-slate-400 text-slate-200 shadow-2xl shadow-slate-500/40`}>
                        <Hammer size={56} strokeWidth={1.5} />
                        <div className="absolute -bottom-2 -right-2 bg-stone-900 p-2 rounded-full border border-slate-600 shadow-lg">
                            <div className="w-5 h-5 bg-slate-400 transform rotate-45"></div>
                        </div>
                    </div>
                );
            case 4: // Tier 4: Gold -> Gold Bars
                return (
                    <div className={`${baseClass} w-28 h-28 rounded-full border-4 bg-gradient-to-br from-yellow-700 via-yellow-900 to-stone-900 border-yellow-500 text-yellow-400 shadow-2xl shadow-yellow-600/40`}>
                        <div className="absolute inset-0 bg-yellow-500/10 rounded-full blur-md animate-pulse"></div>
                        {/* Custom Gold Bars SVG */}
                        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M4 14H20L18 18H6L4 14Z" fill="currentColor" fillOpacity="0.4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                            <path d="M6 10H18L20 14H4L6 10Z" fill="currentColor" fillOpacity="0.6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                            <path d="M8 6H16L18 10H6L8 6Z" fill="currentColor" fillOpacity="0.8" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                        </svg>
                        <div className="absolute -bottom-2 -right-2 bg-stone-900 p-2 rounded-full border border-yellow-600 shadow-lg">
                            <Coins size={20} className="text-yellow-500 fill-yellow-600" />
                        </div>
                    </div>
                );
            case 5: // Tier 5: Diamond -> Large Mining Rig
                return (
                    <div className={`${baseClass} w-32 h-32 rounded-full border-4 bg-gradient-to-br from-cyan-900 via-blue-900 to-stone-900 border-cyan-400 text-cyan-300 shadow-2xl shadow-cyan-500/50`}>
                        <div className="absolute inset-0 bg-cyan-400/20 rounded-full blur-xl animate-pulse"></div>
                        <TowerControl size={64} strokeWidth={1.5} />
                        <Sparkles className="absolute top-2 right-4 text-white animate-spin" size={24} />
                        <div className="absolute -bottom-2 -right-2 bg-stone-900 p-2 rounded-full border border-cyan-500 shadow-lg">
                            <Gem size={24} className="text-cyan-300 fill-cyan-400" />
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    const getTierStyles = (id: number) => {
        switch (id) {
            case 1: return {
                border: "border-stone-600",
                shadow: "shadow-[0_0_15px_rgba(87,83,78,0.2)] hover:shadow-[0_0_30px_rgba(87,83,78,0.4)]",
                text: "text-stone-400"
            };
            case 2: return {
                border: "border-orange-600",
                shadow: "shadow-[0_0_20px_rgba(234,88,12,0.3)] hover:shadow-[0_0_40px_rgba(234,88,12,0.5)]",
                text: "text-orange-500"
            };
            case 3: return {
                border: "border-slate-400",
                shadow: "shadow-[0_0_20px_rgba(148,163,184,0.3)] hover:shadow-[0_0_40px_rgba(148,163,184,0.5)]",
                text: "text-slate-300"
            };
            case 4: return {
                border: "border-yellow-500",
                shadow: "shadow-[0_0_25px_rgba(234,179,8,0.4)] hover:shadow-[0_0_50px_rgba(234,179,8,0.6)]",
                text: "text-yellow-400"
            };
            case 5: return {
                border: "border-cyan-400",
                shadow: "shadow-[0_0_30px_rgba(34,211,238,0.5)] hover:shadow-[0_0_60px_rgba(34,211,238,0.7)]",
                text: "text-cyan-300"
            };
            default: return { border: "border-stone-800", shadow: "", text: "text-stone-400" };
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-stone-950 flex flex-col">
            {/* Full Screen Modal */}

            {/* Header - Fixed Top */}
            <div className="p-6 border-b border-stone-800 flex flex-col sm:flex-row justify-between items-center bg-stone-950 shrink-0 gap-4 shadow-xl z-20">
                <div className="flex flex-col gap-2">
                    <h2 className="text-3xl md:text-5xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-600 drop-shadow-lg">
                        ร้านค้าเครื่องจักร
                    </h2>
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-emerald-400 font-mono text-lg font-bold bg-emerald-950/30 px-4 py-2 rounded-lg border border-emerald-900/50 flex items-center gap-2">
                            <Coins size={20} /> ทุน: {walletBalance.toLocaleString()} {CURRENCY}
                        </span>
                        <span className={`text-lg font-bold px-4 py-2 rounded-lg border flex items-center gap-2 ${isLimitReached ? 'bg-red-950/30 text-red-400 border-red-900/50' : 'bg-stone-800 text-stone-400 border-stone-700'}`}>
                            <Lock size={20} /> พื้นที่: {currentRigCount}/{maxRigs}
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={onOpenRates}
                        className="flex items-center gap-2 px-6 py-3 rounded-full bg-stone-800 text-purple-400 hover:bg-purple-900/20 hover:text-purple-300 transition-colors border border-stone-700 hover:border-purple-500/30 shadow-lg group"
                    >
                        <HelpCircle size={24} className="group-hover:animate-bounce" />
                        <span className="text-base font-bold uppercase tracking-wide hidden sm:inline">โอกาสโบนัส</span>
                    </button>
                    <button onClick={onClose} className="p-4 rounded-full bg-stone-800 hover:bg-red-900/20 hover:text-red-400 transition-colors border border-stone-700">
                        <X size={32} />
                    </button>
                </div>
            </div>

            {/* Content Grid - Scrollable Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-10 custom-scrollbar bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]">
                <div className="flex flex-col md:grid md:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-6 max-w-[120rem] mx-auto">
                    {RIG_PRESETS.map((preset) => {
                        const isAffordable = walletBalance >= preset.price;
                        const canBuy = isAffordable && !isLimitReached;

                        const totalRevenue = preset.dailyProfit * 30 * preset.durationMonths;
                        const totalReturn = totalRevenue;
                        const netProfit = totalRevenue - preset.price;

                        const styles = getTierStyles(preset.id);

                        return (
                            <div key={preset.id} className={`bg-stone-900/80 backdrop-blur border rounded-2xl overflow-hidden flex flex-row md:flex-col transition-all duration-300 group relative shadow-2xl ${styles.border} ${styles.shadow}`}>

                                {/* Header / Icon Area */}
                                <div className="p-4 md:p-10 flex justify-center items-center bg-gradient-to-b from-stone-800/50 to-stone-950/80 relative border-r md:border-r-0 md:border-b border-stone-800/50 w-24 md:w-auto shrink-0">
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-stone-700/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                    <div className="scale-50 md:scale-100">{renderTierIcon(preset.id)}</div>
                                    <div className="absolute top-2 right-2 md:top-4 md:right-4 text-[10px] md:text-xs font-bold text-stone-500 uppercase tracking-widest border border-stone-800 px-1 md:px-2 py-0.5 md:py-1 rounded bg-stone-900">
                                        Lvl {preset.id}
                                    </div>
                                </div>

                                {/* Info Area */}
                                <div className="p-3 md:p-6 flex-1 flex flex-col gap-2 md:gap-4 bg-stone-950/40">
                                    <div className="md:text-center md:mb-2">
                                        <h3 className={`font-display font-bold text-base md:text-2xl leading-tight ${styles.text}`}>
                                            {preset.name}
                                        </h3>
                                    </div>

                                    <div className="space-y-1 md:space-y-3 bg-stone-900/80 p-2 md:p-5 rounded-xl border border-stone-800/80 shadow-inner text-xs md:text-sm">
                                        <div className="flex justify-between items-center">
                                            <span className="text-stone-500 font-medium">ผลผลิต</span>
                                            <span className="text-yellow-500 font-bold font-mono">+{preset.dailyProfit}/วัน</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-stone-500 font-medium">สัญญา</span>
                                            <span className="text-stone-300 font-mono">{preset.durationMonths} เดือน</span>
                                        </div>

                                        <div className="h-px bg-stone-800/80 my-1 md:my-2"></div>

                                        {/* Total Return + Net Profit */}
                                        <div className="flex flex-col gap-0.5 md:gap-1">
                                            <span className="text-stone-400 text-[10px] md:text-xs font-medium uppercase tracking-wide">ยอดรับรวม</span>
                                            <div className="flex flex-col items-end">
                                                <span className="text-emerald-400 font-bold font-mono text-sm md:text-xl text-right leading-none">
                                                    {totalReturn.toLocaleString()} {CURRENCY}
                                                </span>
                                                <span className="text-[8px] md:text-[10px] font-bold text-emerald-600 mt-0.5 md:mt-1 bg-emerald-950/50 px-1 md:px-1.5 py-0.5 rounded border border-emerald-900/30">
                                                    (กำไร +{netProfit.toLocaleString()})
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Area - Hidden on mobile, shown in row on desktop */}
                                <div className="hidden md:block p-6 pt-0 bg-stone-950/40 mt-auto">
                                    <button
                                        onClick={() => handleBuy(preset)}
                                        disabled={!canBuy}
                                        className={`w-full py-5 rounded-xl font-bold font-display uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg text-lg
                                        ${!isLimitReached
                                                ? isAffordable
                                                    ? 'bg-gradient-to-r from-yellow-700 to-yellow-600 hover:from-yellow-600 hover:to-yellow-500 text-white shadow-yellow-900/20 hover:shadow-yellow-600/30 hover:scale-[1.02]'
                                                    : 'bg-stone-800 text-stone-500 cursor-not-allowed border border-stone-700'
                                                : 'bg-stone-800 text-stone-600 cursor-not-allowed border border-stone-700'
                                            }
                                    `}
                                    >
                                        {isLimitReached ? (
                                            <span className="text-sm">พื้นที่เต็ม</span>
                                        ) : (
                                            <>
                                                {isAffordable ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
                                                <span className="font-mono text-2xl">{preset.price.toLocaleString()}</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                                {/* Mobile Buy Button - Compact */}
                                <div className="md:hidden p-2 bg-stone-950/40 flex items-center justify-center border-t border-stone-800">
                                    <button
                                        onClick={() => handleBuy(preset)}
                                        disabled={!canBuy}
                                        className={`w-full py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-1 transition-all
                                        ${!isLimitReached
                                                ? isAffordable
                                                    ? 'bg-yellow-600 hover:bg-yellow-500 text-white'
                                                    : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                                : 'bg-stone-800 text-stone-600 cursor-not-allowed'
                                            }
                                    `}
                                    >
                                        {isLimitReached ? 'เต็ม' : (
                                            <><span className="font-mono">{preset.price.toLocaleString()}</span></>
                                        )}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};