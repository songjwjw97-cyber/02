import React, { useState, useEffect, useRef } from 'react';
import { ItemState, ItemType, ForgeStatus, EnhancementResult } from './types';
import { getStarforceConfig, INITIAL_ITEMS, MAX_STARS, calculateNewStat } from './constants';
import { 
  Star, TrendingUp, Zap, AlertCircle, Shield, User, Trophy,
  Sword, Crown, Shirt, Scissors, Footprints, Wind
} from 'lucide-react';

const App: React.FC = () => {
  // State
  const [activeTab, setActiveTab] = useState<ItemType>('WEAPON');
  const [items, setItems] = useState<Record<ItemType, ItemState>>(INITIAL_ITEMS);
  const [status, setStatus] = useState<ForgeStatus>(ForgeStatus.IDLE);
  const [feedback, setFeedback] = useState<string>("");
  const [autoEnhance, setAutoEnhance] = useState(false);
  
  // Refs
  const autoIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentItem = items[activeTab];
  const config = getStarforceConfig(currentItem.level);

  // Auto Enhance Logic
  useEffect(() => {
    if (autoEnhance && status === ForgeStatus.IDLE) {
      if (currentItem.level >= MAX_STARS) {
        setAutoEnhance(false);
        return;
      }
      autoIntervalRef.current = setTimeout(() => {
        handleEnhance();
      }, 150); // Speed up for better feel
    }
    return () => {
      if (autoIntervalRef.current) clearTimeout(autoIntervalRef.current);
    };
  });

  const handleEnhance = () => {
    if (currentItem.level >= MAX_STARS) return;

    setStatus(ForgeStatus.ENHANCING);
    
    // Instant calculation
    const success = Math.random() < config.successRate;
    let resultStatus = ForgeStatus.SUCCESS;
    let newLevel = currentItem.level;
    let msg = "";

    if (success) {
      newLevel++;
      msg = "SUCCESS!!";
      resultStatus = ForgeStatus.SUCCESS;
    } else {
      if (!config.keepOnFail && currentItem.level > 0) {
        newLevel--;
        msg = "DROPPED";
        resultStatus = ForgeStatus.DROP;
      } else {
        msg = "FAILED";
        resultStatus = ForgeStatus.FAILURE;
      }
    }

    setFeedback(msg);
    setStatus(resultStatus);

    setItems(prev => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        level: newLevel,
        currentStat: calculateNewStat(prev[activeTab].baseStat, newLevel)
      }
    }));

    // Reset status quickly for next click
    setTimeout(() => {
      setStatus(ForgeStatus.IDLE);
    }, 100);
  };

  // Helper to render the item icon
  const getIcon = (type: ItemType, className: string) => {
    switch (type) {
      case 'WEAPON': return <Sword className={className} />;
      case 'HAT': return <Crown className={className} />;
      case 'TOP': return <Shirt className={className} />;
      case 'BOTTOM': return <Scissors className={className} />; // Abstract pants representation
      case 'SHOES': return <Footprints className={className} />;
      case 'CAPE': return <Wind className={className} />;
      default: return <Sword className={className} />;
    }
  };

  // Visual Effects Calculation
  const getGlowColor = (level: number) => {
    if (level < 5) return 'drop-shadow-[0_0_0px_rgba(0,0,0,0)]';
    if (level < 10) return 'drop-shadow-[0_0_10px_rgba(59,130,246,0.6)] border-blue-500/50 text-blue-400'; // Blue
    if (level < 15) return 'drop-shadow-[0_0_15px_rgba(168,85,247,0.6)] border-purple-500/50 text-purple-400'; // Purple
    if (level < 20) return 'drop-shadow-[0_0_20px_rgba(234,179,8,0.8)] border-yellow-500/80 text-yellow-400'; // Gold
    if (level < 22) return 'drop-shadow-[0_0_25px_rgba(239,68,68,0.9)] border-red-500 text-red-500'; // Red
    return 'drop-shadow-[0_0_35px_rgba(255,255,255,1)] border-white text-white animate-pulse'; // Mythic
  };

  const getTextColor = (level: number) => {
    if (level < 10) return 'text-slate-200';
    if (level < 15) return 'text-blue-400';
    if (level < 20) return 'text-yellow-400';
    return 'text-red-500';
  }

  // Dynamic styling for the star number on the character slot
  const getNumberStyle = (level: number) => {
      if (level >= 22) return "text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-yellow-300 font-black text-2xl drop-shadow-sm animate-pulse"; // Mythic
      if (level >= 20) return "text-red-500 font-black text-2xl drop-shadow-sm"; // Red
      if (level >= 15) return "text-yellow-400 font-extrabold text-xl drop-shadow-sm"; // Gold
      return "text-slate-300 font-bold text-lg"; // Standard
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 0; i < MAX_STARS; i++) {
      const active = i < currentItem.level;
      const isSpecial = i >= 15;
      stars.push(
        <div key={i} className="relative w-3 h-3 md:w-5 md:h-5 flex items-center justify-center">
           <Star 
             size={16} 
             className={`transition-all duration-200 ${
               active 
                 ? isSpecial ? 'fill-yellow-400 text-yellow-500 animate-pulse' : 'fill-yellow-200 text-yellow-400'
                 : 'fill-slate-800 text-slate-700'
             }`} 
             strokeWidth={1}
           />
        </div>
      );
    }
    const rows = [];
    for (let i = 0; i < stars.length; i += 5) {
        rows.push(<div key={i} className="flex gap-1 justify-center">{stars.slice(i, i + 5)}</div>);
    }
    return <div className="flex flex-col gap-1 mb-6">{rows}</div>;
  };

  const totalStars = Object.values(items).reduce((acc, item) => acc + item.level, 0);
  const totalAttack = Object.values(items).reduce((acc, item) => acc + item.currentStat, 0);

  // Position styles for equipment slots
  const getSlotStyle = (type: ItemType) => {
    switch (type) {
      case 'HAT': return { top: '5%', left: '50%', transform: 'translateX(-50%)' };
      case 'CAPE': return { top: '15%', left: '15%' };
      case 'WEAPON': return { top: '35%', right: '5%' }; // Right hand
      case 'TOP': return { top: '25%', left: '50%', transform: 'translateX(-50%)' };
      case 'BOTTOM': return { top: '50%', left: '50%', transform: 'translateX(-50%)' };
      case 'SHOES': return { top: '75%', left: '50%', transform: 'translateX(-50%)' };
      default: return {};
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1115] text-slate-200 font-sans flex flex-col lg:flex-row overflow-hidden selection:bg-yellow-500/30">
      
      {/* LEFT: Character Status Board */}
      <div className="w-full lg:w-1/2 bg-[#141517] relative flex flex-col items-center justify-center p-6 border-b lg:border-b-0 lg:border-r border-[#2c2e33]">
         
         {/* Background Grid */}
         <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

         <div className="absolute top-6 left-6 z-10">
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-600 tracking-tighter mb-3">
              MY CHARACTER
            </h1>
            <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-2 text-yellow-500 font-mono bg-yellow-900/20 px-3 py-1 rounded border border-yellow-700/50">
                <Trophy size={16} />
                <span className="font-bold">STARS: {totalStars}</span>
              </div>
              <div className="flex items-center gap-2 text-red-400 font-mono bg-red-900/20 px-3 py-1 rounded border border-red-700/50">
                <Sword size={16} />
                <span className="font-bold">ATK: {totalAttack}</span>
              </div>
            </div>
         </div>

         {/* Character Silhouette Area */}
         <div className="relative w-full max-w-md aspect-[3/4] mt-10">
            
            {/* Body Base (SVG) */}
            <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
               <svg viewBox="0 0 200 400" className="h-full w-full fill-slate-700">
                  <circle cx="100" cy="50" r="30" /> {/* Head */}
                  <path d="M70,90 Q100,120 130,90 L140,150 L160,250 L140,260 L125,180 L125,280 L140,380 L100,390 L60,380 L75,280 L75,180 L60,260 L40,250 L60,150 Z" /> {/* Body & Limbs */}
               </svg>
            </div>

            {/* Equipment Slots */}
            {(Object.keys(items) as ItemType[]).map((type) => {
               const item = items[type];
               const isActive = activeTab === type;
               const glow = getGlowColor(item.level);
               
               // Dynamic scaling for high levels
               const boxScale = isActive ? 'scale-110' : item.level >= 22 ? 'scale-105' : 'scale-100';
               const borderColor = isActive 
                    ? 'border-yellow-500' 
                    : item.level >= 22 ? 'border-white animate-pulse' 
                    : item.level >= 15 ? 'border-yellow-600/70' 
                    : 'border-slate-700';

               return (
                 <button
                   key={type}
                   onClick={() => { setActiveTab(type); setAutoEnhance(false); }}
                   style={getSlotStyle(type)}
                   className={`absolute w-24 h-24 md:w-28 md:h-28 flex flex-col items-center justify-center rounded-xl border-2 transition-all duration-300 z-10 group
                     ${boxScale} ${borderColor}
                     ${isActive 
                       ? 'bg-slate-800 shadow-[0_0_20px_rgba(234,179,8,0.3)]' 
                       : 'bg-slate-900/90 hover:border-slate-500 hover:bg-slate-800'
                     }
                   `}
                 >
                    {/* Level Badge (The "Large Letters") */}
                    <div className={`absolute -top-4 -right-4 z-20 bg-black/90 rounded-full w-12 h-12 flex items-center justify-center border border-slate-700 shadow-xl transition-transform duration-200
                      ${isActive ? 'scale-110' : ''}
                      ${item.level >= 22 ? 'border-red-500 shadow-red-500/50' : item.level >= 15 ? 'border-yellow-500' : ''}
                    `}>
                       <span className={getNumberStyle(item.level)}>{item.level}</span>
                    </div>

                    {/* Item Icon */}
                    <div className={`relative w-full h-full p-4 flex items-center justify-center transition-all ${glow}`}>
                        {getIcon(item.type, "w-10 h-10 md:w-12 md:h-12")}
                    </div>
                    
                    {/* Label */}
                    <div className="absolute -bottom-6 text-[10px] md:text-xs font-bold text-slate-500 bg-black/50 px-2 py-0.5 rounded tracking-widest uppercase">
                       {type}
                    </div>
                 </button>
               );
            })}
         </div>
      </div>

      {/* RIGHT: Enhancement Console */}
      <div className="w-full lg:w-1/2 relative flex items-center justify-center p-6 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
        
        {/* Background Ambient Glow */}
        <div className={`absolute inset-0 transition-all duration-500 pointer-events-none opacity-30
          ${currentItem.level > 20 ? 'bg-gradient-to-tl from-red-900 via-purple-900 to-black' : 
            currentItem.level > 15 ? 'bg-gradient-to-tl from-yellow-900/50 to-black' : 
            'bg-slate-950'
          }
        `}></div>

        <div className="relative w-full max-w-md bg-[#25262b] border border-[#373a40] rounded-xl shadow-2xl overflow-hidden flex flex-col z-20">
          
          {/* Header */}
          <div className="bg-[#1a1b1e] p-3 border-b border-[#373a40] flex justify-between items-center">
             <div className="flex flex-col">
                <span className="font-bold text-slate-200 uppercase tracking-wider">Starforce Lab</span>
                <span className="text-xs text-slate-500">Infinite Mesos Enabled</span>
             </div>
             <button onClick={() => setAutoEnhance(!autoEnhance)} className={`text-xs font-bold px-3 py-1.5 rounded border transition-colors ${autoEnhance ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse' : 'bg-slate-800 border-slate-600 text-slate-400 hover:bg-slate-700'}`}>
                {autoEnhance ? "STOP AUTO" : "AUTO ENHANCE"}
             </button>
          </div>

          {/* Visualization Area */}
          <div className="p-8 flex flex-col items-center bg-gradient-to-b from-[#141517] to-[#1a1b1e]">
             
             {/* Star Grid */}
             {renderStars()}

             {/* Selected Item Box */}
             <div className="relative w-40 h-40 bg-[#101113] border-2 border-[#373a40] rounded-xl flex items-center justify-center mb-6 shadow-inner group">
                <div className={`w-full h-full p-6 transition-all duration-200 flex items-center justify-center ${getGlowColor(currentItem.level)}`}>
                   {getIcon(activeTab, `w-20 h-20 transition-transform duration-100 ${status === ForgeStatus.ENHANCING ? 'scale-110' : 'scale-100'}`)}
                </div>
                
                {/* Result Overlay */}
                {status !== ForgeStatus.IDLE && status !== ForgeStatus.ENHANCING && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-10 animate-fade-in rounded-lg backdrop-blur-sm">
                       {status === ForgeStatus.SUCCESS && (
                           <div className="text-center">
                               <Zap className="text-yellow-400 w-16 h-16 animate-bounce mx-auto" />
                               <div className="text-yellow-400 font-bold mt-2">LEVEL UP!</div>
                           </div>
                       )}
                       {(status === ForgeStatus.FAILURE || status === ForgeStatus.DROP) && (
                           <div className="text-center">
                               <AlertCircle className="text-red-500 w-16 h-16 animate-shake mx-auto" />
                               <div className="text-red-500 font-bold mt-2">{status === ForgeStatus.DROP ? "DOWNGRADE" : "FAILED"}</div>
                           </div>
                       )}
                    </div>
                )}
             </div>

             {/* Item Name */}
             <div className="text-center mb-4">
                 <h2 className={`text-xl font-bold uppercase tracking-tight ${getTextColor(currentItem.level)}`}>
                    {currentItem.name} 
                 </h2>
                 <div className="text-xs text-slate-500 font-mono mt-1">Tier: {currentItem.level > 20 ? "MYTHICAL" : currentItem.level > 15 ? "LEGENDARY" : "STANDARD"}</div>
             </div>

             {/* Stats Diff */}
             <div className="w-full flex items-center justify-between text-sm font-mono bg-[#101113] px-4 py-3 rounded border border-[#2c2e33]">
                 <div className="text-slate-500 flex items-center gap-2">
                    <Shield size={14} />
                    <span>ATK POWER</span>
                 </div>
                 <div className="flex items-center gap-3">
                    <span className="text-slate-300 text-lg">{currentItem.currentStat}</span>
                    {currentItem.level < MAX_STARS && (
                       <>
                        <div className="text-slate-600">→</div>
                        <span className="text-green-400 font-bold text-lg">
                            {calculateNewStat(currentItem.baseStat, currentItem.level + 1)}
                        </span>
                       </>
                    )}
                 </div>
             </div>

          </div>

          {/* Controls Footer */}
          <div className="p-5 bg-[#1a1b1e] border-t border-[#373a40]">
             
             <div className="flex justify-between text-xs mb-4 font-medium bg-[#101113] p-3 rounded">
                <div className="flex flex-col">
                   <span className="text-slate-500 mb-1">Success Rate</span>
                   <span className={`text-xl ${config.successRate > 0.5 ? 'text-green-400' : 'text-red-400'}`}>
                       {(config.successRate * 100).toFixed(1)}%
                   </span>
                </div>
                <div className="h-full w-px bg-slate-800 mx-2"></div>
                <div className="flex flex-col text-right">
                   <span className="text-slate-500 mb-1">On Failure</span>
                   <span className={`text-xl ${config.keepOnFail ? 'text-slate-400' : 'text-red-500 font-bold'}`}>
                      {config.keepOnFail ? "MAINTAIN" : "DROP"}
                   </span>
                </div>
             </div>

             <button
                onClick={handleEnhance}
                disabled={status === ForgeStatus.ENHANCING || currentItem.level >= MAX_STARS || autoEnhance}
                className={`w-full py-4 rounded-lg font-black text-xl uppercase tracking-widest transition-all relative overflow-hidden group
                   ${currentItem.level >= MAX_STARS 
                      ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-default'
                      : 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-lg hover:shadow-red-500/30 active:scale-[0.98]'
                   }
                   disabled:opacity-70 disabled:active:scale-100
                `}
             >
                <span className="relative z-10">
                    {status === ForgeStatus.ENHANCING ? "ENHANCING..." : currentItem.level >= MAX_STARS ? "MAXED OUT" : "ENHANCE"}
                </span>
                {/* Button Shine Effect */}
                {!(currentItem.level >= MAX_STARS) && (
                    <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-0"></div>
                )}
             </button>
             
             <div className="text-center mt-3 text-[10px] text-slate-500 font-mono">
                 COST: <span className="line-through mx-1">999,999,999</span> <span className="text-yellow-500 font-bold">FREE (DEV MODE)</span>
             </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default App;