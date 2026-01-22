import React, { useState, useEffect } from 'react';
import { Package, Sparkles, Hand } from 'lucide-react';
import { Rarity } from '../types';
import { RARITY_SETTINGS, CURRENCY } from '../constants';

interface LootBoxModalProps {
  isOpen: boolean;
  onClose: () => void;
  rarity: Rarity;
  bonus: number;
}

// Custom Glove Icon Component with luxury tiers
const GloveIcon: React.FC<{ rarity: Rarity, className?: string }> = ({ rarity, className }) => {
  const getFillColor = () => {
    switch (rarity) {
      case 'COMMON': return '#a8a29e'; // Stone 400
      case 'RARE': return '#60a5fa'; // Blue 400
      case 'SUPER_RARE': return '#c084fc'; // Purple 400
      case 'EPIC': return '#fb923c'; // Orange 400
      case 'LEGENDARY': return '#facc15'; // Yellow 400
      default: return '#a8a29e';
    }
  };

  const getStrokeColor = () => {
    switch (rarity) {
      case 'COMMON': return '#57534e'; 
      case 'RARE': return '#2563eb';
      case 'SUPER_RARE': return '#7e22ce';
      case 'EPIC': return '#c2410c';
      case 'LEGENDARY': return '#854d0e';
      default: return '#57534e';
    }
  };

  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
       <g filter={rarity === 'LEGENDARY' ? "url(#glow)" : ""}>
          {/* Main Glove Shape */}
          <path 
            d="M18 13.5V6C18 4.89543 17.1046 4 16 4C14.8954 4 14 4.89543 14 6V8H13V5C13 3.89543 12.1046 3 11 3C9.89543 3 9 3.89543 9 5V8H8V6C8 4.89543 7.10457 4 6 4C4.89543 4 4 4.89543 4 6V14C4 18.4183 7.58172 22 12 22C15.5362 22 18.5282 19.7095 19.5938 16.5" 
            stroke={getStrokeColor()} 
            strokeWidth="1.5" 
            fill={getFillColor()}
            fillOpacity="0.2"
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
          <path 
            d="M19.5 16.5C19.8 15.5 20 14.5 20 13.5V9C20 7.89543 19.1046 7 18 7C16.8954 7 16 7.89543 16 9V12" 
            stroke={getStrokeColor()} 
            strokeWidth="1.5"
            fill={getFillColor()} 
            fillOpacity="0.2"
            strokeLinecap="round" 
            strokeLinejoin="round"
          />

          {/* Details based on rarity */}
          {rarity === 'COMMON' && (
             <path d="M4 14H20" stroke={getStrokeColor()} strokeWidth="1" strokeDasharray="2 2" opacity="0.5" />
          )}

          {(rarity === 'RARE' || rarity === 'SUPER_RARE' || rarity === 'EPIC' || rarity === 'LEGENDARY') && (
            <>
               <circle cx="6" cy="10" r="1" fill={getStrokeColor()} />
               <circle cx="9" cy="9" r="1" fill={getStrokeColor()} />
               <circle cx="12" cy="9" r="1" fill={getStrokeColor()} />
               <circle cx="15" cy="10" r="1" fill={getStrokeColor()} />
            </>
          )}

          {(rarity === 'SUPER_RARE' || rarity === 'EPIC' || rarity === 'LEGENDARY') && (
            <rect x="7" y="17" width="10" height="3" rx="1" fill={getStrokeColor()} fillOpacity="0.5" stroke="white" strokeWidth="0.5" />
          )}

          {(rarity === 'EPIC' || rarity === 'LEGENDARY') && (
            <path d="M12 12V17" stroke="white" strokeWidth="1" strokeOpacity="0.8" />
          )}

          {rarity === 'LEGENDARY' && (
             <>
                <circle cx="12" cy="14" r="2.5" fill="white" className="animate-pulse" />
                <circle cx="12" cy="14" r="1.5" fill="#ef4444" />
             </>
          )}
       </g>
       
       <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
       </defs>
    </svg>
  );
};

export const LootBoxModal: React.FC<LootBoxModalProps> = ({ isOpen, onClose, rarity, bonus }) => {
  const [stage, setStage] = useState<'idle' | 'shaking' | 'opening' | 'revealed'>('idle');

  useEffect(() => {
    if (isOpen) {
      setStage('idle');
    }
  }, [isOpen]);

  const handleBoxClick = () => {
      if (stage !== 'idle') return;

      setStage('shaking');
      // Sequence: Shaking -> Opening -> Revealed
      setTimeout(() => setStage('opening'), 800);
      setTimeout(() => setStage('revealed'), 1500);
  };

  if (!isOpen) return null;

  const config = RARITY_SETTINGS[rarity];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-xl">
      <div className="relative flex flex-col items-center justify-center w-full max-w-md p-8">
        
        {/* Background Rays for Legendary/Epic */}
        {(rarity === 'LEGENDARY' || rarity === 'EPIC') && stage === 'revealed' && (
          <div className="absolute inset-0 z-0 animate-[spin_10s_linear_infinite]">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200vw] h-[200vw] bg-gradient-to-r from-transparent via-yellow-500/10 to-transparent" style={{ clipPath: 'polygon(50% 50%, 0 0, 100% 0)' }}></div>
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200vw] h-[200vw] bg-gradient-to-r from-transparent via-yellow-500/10 to-transparent rotate-90" style={{ clipPath: 'polygon(50% 50%, 0 0, 100% 0)' }}></div>
          </div>
        )}

        <div className="relative z-10 text-center space-y-8 w-full">
            
            {/* Title */}
            <div className={`transition-all duration-500 ${stage === 'revealed' ? 'opacity-100' : 'opacity-0'}`}>
                <h2 className={`text-4xl font-display font-bold uppercase tracking-widest ${config.color} drop-shadow-lg`}>
                    {config.label} Gloves
                </h2>
                <p className="text-stone-400 text-sm mt-2">ได้รับอุปกรณ์เสริม</p>
            </div>

            {/* The Box / Item Container */}
            <div className="relative h-72 w-full flex flex-col items-center justify-center">
                {stage !== 'revealed' ? (
                   <div 
                      onClick={handleBoxClick}
                      className={`
                          cursor-pointer transition-all duration-100 flex flex-col items-center justify-center
                          ${stage === 'idle' ? 'hover:scale-105 animate-[float-gold_3s_ease-in-out_infinite]' : ''}
                          ${stage === 'shaking' ? 'animate-[shake_0.5s_ease-in-out_infinite]' : ''}
                          ${stage === 'opening' ? 'scale-125 brightness-150 opacity-0 duration-500' : ''}
                      `}
                   >
                       <Package size={140} className="text-yellow-600 drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]" strokeWidth={1} />
                       
                       {stage === 'idle' && (
                           <div className="mt-6 flex flex-col items-center gap-2 animate-pulse">
                               <Hand size={24} className="text-stone-400" />
                               <span className="text-sm font-bold text-stone-300 uppercase tracking-widest bg-stone-900/50 px-3 py-1 rounded-full border border-stone-700">แตะเพื่อเปิด</span>
                           </div>
                       )}

                       {stage === 'shaking' && (
                          <div className="absolute inset-0 bg-yellow-400/20 blur-xl animate-pulse rounded-full"></div>
                       )}
                   </div>
                ) : (
                   <div className={`animate-in zoom-in spin-in-12 duration-700`}>
                      <div className={`w-56 h-56 rounded-2xl border-4 ${config.border} bg-stone-900 flex items-center justify-center shadow-[0_0_50px_rgba(0,0,0,0.5)] ${config.shadow} relative overflow-hidden`}>
                         <div className={`absolute inset-0 bg-gradient-to-br ${config.bgGradient} opacity-20`}></div>
                         
                         {/* Sparkles for high tier */}
                         {(rarity === 'EPIC' || rarity === 'LEGENDARY') && (
                            <div className="absolute inset-0 z-0">
                                <Sparkles className="absolute top-2 right-2 text-white animate-pulse" size={16} />
                                <Sparkles className="absolute bottom-4 left-4 text-white animate-pulse delay-75" size={12} />
                            </div>
                         )}

                         <div className="w-36 h-36 relative z-10">
                            <GloveIcon rarity={rarity} className="w-full h-full drop-shadow-lg" />
                         </div>
                      </div>
                   </div>
                )}
            </div>

            {/* Info & Button */}
            <div className={`transition-all duration-700 transform ${stage === 'revealed' ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
                <div className="bg-stone-900/80 border border-stone-700 p-6 rounded-xl backdrop-blur-sm mb-8">
                    <p className="text-stone-400 text-sm uppercase tracking-widest mb-2">โบนัสประสิทธิภาพ</p>
                    <p className={`text-3xl font-mono font-bold ${config.color}`}>
                        +{bonus.toFixed(1)} {CURRENCY}<span className="text-sm text-stone-500">/วัน</span>
                    </p>
                </div>

                <button 
                    onClick={onClose}
                    className="bg-yellow-600 hover:bg-yellow-500 text-black font-bold py-4 px-12 rounded-full shadow-[0_0_20px_rgba(234,179,8,0.4)] transition-all hover:scale-105 font-display text-xl uppercase tracking-wider"
                >
                    สวมใส่และดำเนินการต่อ
                </button>
            </div>
        </div>

      </div>
      
      <style>{`
        @keyframes shake {
            0% { transform: translate(1px, 1px) rotate(0deg); }
            10% { transform: translate(-1px, -2px) rotate(-1deg); }
            20% { transform: translate(-3px, 0px) rotate(1deg); }
            30% { transform: translate(3px, 2px) rotate(0deg); }
            40% { transform: translate(1px, -1px) rotate(1deg); }
            50% { transform: translate(-1px, 2px) rotate(-1deg); }
            60% { transform: translate(-3px, 1px) rotate(0deg); }
            70% { transform: translate(3px, 1px) rotate(-1deg); }
            80% { transform: translate(-1px, -1px) rotate(1deg); }
            90% { transform: translate(1px, 2px) rotate(0deg); }
            100% { transform: translate(1px, -2px) rotate(-1deg); }
        }
      `}</style>
    </div>
  );
};