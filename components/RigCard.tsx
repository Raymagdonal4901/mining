import React, { useEffect, useState, useRef } from 'react';
import { OilRig } from '../types';
import { OilRigAnimation } from './OilRigAnimation';
import { BASE_CLAIM_AMOUNT, CURRENCY, RARITY_SETTINGS, GIFT_CYCLE_DAYS } from '../constants';
import { Pickaxe, Clock, Coins, Sparkles, Zap, Timer, Crown, Hexagon, Check, X, Gift } from 'lucide-react';

interface RigCardProps {
  rig: OilRig;
  onClaim: (id: string, amount: number) => void;
  onClaimGift: (id: string) => void;
}

export const RigCard: React.FC<RigCardProps> = ({ rig, onClaim, onClaimGift }) => {
  const [currentAmount, setCurrentAmount] = useState(BASE_CLAIM_AMOUNT);
  const [isConfirming, setIsConfirming] = useState(false);
  
  const lastUpdateRef = useRef<number>(Date.now());
  const requestRef = useRef<number | null>(null);

  const rarityConfig = RARITY_SETTINGS[rig.rarity || 'COMMON'];
  const totalDailyProfit = rig.dailyProfit + (rig.bonusProfit || 0);
  const totalRatePerSecond = totalDailyProfit / 86400;

  // Determine Investment Tier (1-5) based on price
  const getTier = (investment: number) => {
      if (investment >= 5000) return 5;
      if (investment >= 4000) return 4;
      if (investment >= 3000) return 3;
      if (investment >= 2000) return 2;
      return 1;
  };
  const tier = getTier(rig.investment);

  // Get Resource Name based on Tier
  const getResourceName = () => {
      switch (tier) {
          case 5: return 'เพชร';
          case 4: return 'ทองคำ';
          case 3: return 'เหล็ก';
          case 2: return 'ทองแดง';
          default: return 'ถ่านหิน';
      }
  };

  // Calculate Expiry
  const durationMs = rig.durationMonths * 30 * 24 * 60 * 60 * 1000;
  const expiryTime = rig.purchasedAt + durationMs;
  
  // Real-time calculation for display
  const now = Date.now();
  const timeLeftMs = Math.max(0, expiryTime - now);
  const isExpired = timeLeftMs <= 0;

  // Gift Box Calculation
  const giftIntervalMs = GIFT_CYCLE_DAYS * 24 * 60 * 60 * 1000;
  const lastGiftTime = rig.lastGiftAt || rig.purchasedAt;
  const nextGiftTime = lastGiftTime + giftIntervalMs;
  const isGiftAvailable = !isExpired && (now >= nextGiftTime);
  const timeUntilGift = Math.max(0, nextGiftTime - now);
  const nextGiftProgress = Math.min(100, ((now - lastGiftTime) / giftIntervalMs) * 100);

  // Format Time Remaining with detailed countdown
  const formatTimeLeft = (ms: number) => {
      if (ms <= 0) return 'หมดสัญญา';
      const days = Math.floor(ms / (1000 * 60 * 60 * 24));
      const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((ms % (1000 * 60)) / 1000);
      
      return `${days}วัน ${hours.toString().padStart(2,'0')}:${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}`;
  };

  // Format Gift Cooldown (Short)
  const formatGiftCooldown = (ms: number) => {
      const days = Math.floor(ms / (1000 * 60 * 60 * 24));
      const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      if (days > 0) return `${days}วัน`;
      if (hours > 0) return `${hours}ชม.`;
      const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
      return `${minutes}น.`;
  };

  const animate = () => {
    const now = Date.now();
    const timeElapsedSeconds = (now - rig.lastClaimAt) / 1000;
    
    if (!isExpired) {
        const minedValue = timeElapsedSeconds * totalRatePerSecond;
        const total = BASE_CLAIM_AMOUNT + minedValue;
        setCurrentAmount(total);
    }
    
    lastUpdateRef.current = now;
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [rig.lastClaimAt, totalRatePerSecond, isExpired]);

  const handleClaimClick = () => {
    if (isExpired && currentAmount <= 0) return;
    setIsConfirming(true);
  };

  const confirmClaim = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent bubbling if needed
    onClaim(rig.id, currentAmount);
    setCurrentAmount(BASE_CLAIM_AMOUNT);
    setIsConfirming(false);
  };

  const cancelClaim = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsConfirming(false);
  };

  const handleGiftClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isGiftAvailable) {
          onClaimGift(rig.id);
      }
  };

  // Luxury Styling based on Tier (Not just rarity)
  const getTierStyles = () => {
      switch (tier) {
          case 5: // PRO - Gold
              return {
                  container: 'bg-stone-950 border-yellow-500 shadow-[0_0_25px_rgba(234,179,8,0.3)] hover:shadow-[0_0_40px_rgba(234,179,8,0.5)]',
                  headerBg: 'bg-gradient-to-r from-yellow-900/50 via-stone-900 to-stone-900',
                  accentColor: 'text-yellow-400',
                  icon: <Crown size={14} className="text-yellow-400 fill-yellow-400/20" />
              };
          case 4: // QUARRY - Orange
              return {
                  container: 'bg-stone-950 border-orange-700 shadow-[0_0_20px_rgba(194,65,12,0.2)] hover:shadow-[0_0_30px_rgba(194,65,12,0.4)]',
                  headerBg: 'bg-gradient-to-r from-orange-950 via-stone-900 to-stone-900',
                  accentColor: 'text-orange-500',
                  icon: <Hexagon size={14} className="text-orange-500" />
              };
          case 3: // CREEK - Blue (Sky)
              return {
                  container: 'bg-stone-950 border-sky-600 shadow-[0_0_20px_rgba(2,132,199,0.25)] hover:shadow-[0_0_30px_rgba(2,132,199,0.4)]',
                  headerBg: 'bg-gradient-to-r from-sky-950 via-stone-900 to-stone-900',
                  accentColor: 'text-sky-400',
                  icon: <Pickaxe size={14} className="text-sky-500" />
              };
          case 2: // RIVER - Green (Emerald)
              return {
                  container: 'bg-stone-950 border-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)]',
                  headerBg: 'bg-gradient-to-r from-emerald-950 via-stone-900 to-stone-900',
                  accentColor: 'text-emerald-400',
                  icon: <Pickaxe size={14} className="text-emerald-500" />
              };
          default: // BASIC
              return {
                  container: 'bg-stone-950 border-stone-800 shadow-md hover:border-stone-700',
                  headerBg: 'bg-stone-900',
                  accentColor: 'text-stone-400',
                  icon: <Pickaxe size={14} className="text-stone-600" />
              };
      }
  };

  const styles = getTierStyles();

  return (
    <div className={`relative rounded-xl p-0.5 transition-all duration-300 hover:-translate-y-1 group overflow-hidden border ${styles.container.replace('bg-stone-950', '').replace('shadow-', '')} ${styles.container}`}>
      
      {/* Background Texture/Gradient */}
      <div className={`absolute inset-0 bg-stone-950`}></div>
      
      {/* Tier Glow Effect (Top Right) */}
      <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-[40px] opacity-20 ${
          tier >= 5 ? 'bg-yellow-500' : 
          tier === 4 ? 'bg-orange-500' : 
          tier === 3 ? 'bg-sky-500' :
          tier === 2 ? 'bg-emerald-500' :
          'bg-stone-700'
      }`}></div>

      {/* Rarity Shine (Diagonal) */}
      {(rig.rarity === 'EPIC' || rig.rarity === 'LEGENDARY') && (
         <div className="absolute inset-0 -translate-x-[150%] animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 pointer-events-none"></div>
      )}

      {/* CONFIRMATION OVERLAY */}
      {isConfirming && (
         <div className="absolute inset-0 z-50 bg-stone-950/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 animate-in fade-in duration-200 text-center">
             <div className="bg-yellow-500/10 p-3 rounded-full mb-3">
                 <Coins className="text-yellow-500 animate-pulse" size={24} />
             </div>
             
             <h4 className="text-stone-400 text-[10px] uppercase tracking-[0.2em] font-bold mb-1">ยืนยันการเก็บเกี่ยว</h4>
             
             <div className="text-2xl font-mono font-bold text-white mb-1 tabular-nums">
                {currentAmount.toFixed(4)}
             </div>
             <div className="text-xs text-stone-500 mb-6">{CURRENCY} ที่จะได้รับ</div>

             <div className="grid grid-cols-2 gap-3 w-full">
                <button 
                  onClick={cancelClaim}
                  className="py-2.5 rounded border border-stone-700 bg-stone-900 text-stone-400 hover:bg-stone-800 hover:text-white transition-colors text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <X size={14} /> ยกเลิก
                </button>
                <button 
                  onClick={confirmClaim}
                  className="py-2.5 rounded bg-gradient-to-r from-emerald-600 to-emerald-500 text-white hover:brightness-110 shadow-lg shadow-emerald-900/30 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <Check size={14} /> ยืนยัน
                </button>
             </div>
         </div>
      )}

      <div className="relative rounded-[10px] h-full flex flex-col">
          
          {/* Header Info */}
          <div className={`flex justify-between items-start z-10 p-4 border-b border-stone-800 ${styles.headerBg}`}>
            <div className="flex flex-col">
              <span className={`text-sm font-display font-bold uppercase tracking-widest flex items-center gap-2 drop-shadow-sm ${styles.accentColor}`}>
                {styles.icon}
                {rig.name || `Mine #${rig.id.slice(-4)}`}
              </span>
              
              <div className="flex items-center gap-2 mt-1">
                 <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-900 border border-stone-800 ${rarityConfig.color} uppercase tracking-wider`}>
                    {rarityConfig.label}
                 </span>
                 <span className="text-[10px] text-stone-600 font-mono">ระดับ {tier}</span>
              </div>
              
              {/* Countdown Display */}
              <div className={`text-[10px] flex items-center gap-1.5 mt-2 font-mono font-medium ${isExpired ? 'text-red-500' : 'text-stone-400'}`}>
                <Timer size={10} />
                <span>{formatTimeLeft(timeLeftMs)}</span>
              </div>
            </div>
            
            <div className="flex flex-col items-end gap-1">
                 <div className="bg-emerald-950/30 px-2 py-1 rounded border border-emerald-900/50 text-[10px] text-emerald-400 flex items-center gap-1 shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                    <Clock size={10} />
                    <span>+{totalDailyProfit.toFixed(1)}/วัน</span>
                 </div>
                 {rig.bonusProfit > 0 && (
                     <div className={`text-[9px] ${rarityConfig.color} flex items-center gap-1 font-bold`}>
                        <Zap size={8} />
                        โบนัส +{rig.bonusProfit.toFixed(1)}
                     </div>
                 )}
            </div>
          </div>

          {/* Animation Container */}
          <div className={`p-4 z-10 ${isExpired ? 'opacity-50 grayscale' : ''} relative`}>
            <OilRigAnimation isActive={!isExpired} rarity={rig.rarity} tier={tier} />

            {/* Gift Box System */}
            {!isExpired && (
                isGiftAvailable ? (
                    // Active Gift (Claimable)
                    <div
                        onClick={handleGiftClick}
                        className="absolute bottom-4 right-4 z-20 cursor-pointer animate-[bounce_1s_infinite] group-hover:scale-110 transition-transform"
                        title="รับของขวัญฟรี!"
                    >
                        <div className="relative">
                            <div className="absolute inset-0 bg-yellow-400/50 rounded-full blur-lg animate-pulse"></div>
                            <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-2.5 rounded-xl border-2 border-white shadow-lg relative">
                                 <Gift size={20} className="text-white fill-yellow-200" />
                            </div>
                            <div className="absolute -top-1 -right-1 bg-red-500 w-3 h-3 rounded-full border border-white"></div>
                        </div>
                    </div>
                ) : (
                    // Cooldown Gift (Grayed out + Countdown)
                    <div className="absolute bottom-4 right-4 z-10 group/gift">
                        <div className="relative">
                            {/* Gray Box */}
                            <div className="bg-stone-800 p-2 rounded-xl border border-stone-600 shadow-inner relative flex flex-col items-center justify-center w-12 h-12 opacity-80 group-hover/gift:opacity-100 transition-opacity">
                                 <Gift size={16} className="text-stone-500 mb-0.5" />
                                 <span className="text-[9px] font-mono text-stone-400 font-bold leading-none tracking-tighter">
                                    {formatGiftCooldown(timeUntilGift)}
                                 </span>
                            </div>
                            
                            {/* Circular Progress Overlay */}
                            <svg className="absolute -inset-1 w-[56px] h-[56px] -rotate-90 pointer-events-none">
                                <circle cx="28" cy="28" r="26" fill="none" className="stroke-stone-800/50" strokeWidth="2" />
                                <circle cx="28" cy="28" r="26" fill="none" className="stroke-emerald-500/30 transition-all duration-1000" strokeWidth="2" strokeDasharray="163" strokeDashoffset={163 - (163 * nextGiftProgress / 100)} strokeLinecap="round" />
                            </svg>
                        </div>
                        {/* Tooltip */}
                        <div className="absolute bottom-full right-0 mb-2 w-max px-2 py-1 bg-stone-900 border border-stone-700 text-[10px] text-stone-300 rounded opacity-0 group-hover/gift:opacity-100 transition-opacity pointer-events-none z-30 shadow-xl">
                            ของขวัญถัดไปในอีก {formatTimeLeft(timeUntilGift)}
                        </div>
                    </div>
                )
            )}
          </div>

          {/* Ticker & Action */}
          <div className="mt-auto z-10 p-4 pt-0 space-y-3">
            <div className="flex justify-between items-end px-1 border-t border-stone-800/50 pt-3">
              <span className="text-stone-500 text-[10px] uppercase tracking-widest font-bold">
                {getResourceName()}ที่รอเก็บเกี่ยว
              </span>
              <div className="text-right">
                <div className={`text-2xl font-mono font-bold tabular-nums flex items-center justify-end gap-1 text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.1)]`}>
                   {currentAmount.toFixed(4)} <Sparkles size={12} className={!isExpired ? "animate-pulse text-yellow-500" : "hidden"} />
                </div>
              </div>
            </div>
            
            <button
              onClick={handleClaimClick}
              disabled={isExpired && currentAmount <= 0}
              className={`w-full font-bold py-3 rounded border transition-all active:scale-[0.98] flex items-center justify-center gap-2 font-display uppercase tracking-wider
                ${isExpired 
                    ? 'bg-stone-800 text-stone-600 border-stone-700 cursor-not-allowed' 
                    : tier >= 5 
                        ? 'bg-gradient-to-r from-yellow-600 via-yellow-500 to-yellow-600 text-black border-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.4)] hover:shadow-[0_0_25px_rgba(234,179,8,0.6)]'
                        : tier === 4
                        ? 'bg-gradient-to-r from-orange-700 to-orange-600 text-white border-orange-500 hover:brightness-110'
                        : tier === 3
                        ? 'bg-gradient-to-r from-sky-700 to-sky-600 text-white border-sky-500 hover:brightness-110 shadow-[0_0_15px_rgba(2,132,199,0.3)]'
                        : tier === 2
                        ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white border-emerald-500 hover:brightness-110 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                        : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-600'
                }
              `}
            >
              <Coins size={18} strokeWidth={2.5} />
              {isExpired ? 'หมดอายุ' : 'เก็บผลผลิต'}
            </button>
          </div>
      </div>
      
      <style>{`
        @keyframes shimmer {
            100% { transform: translateX(150%) skewX(12deg); }
        }
      `}</style>
    </div>
  );
};