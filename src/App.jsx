import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Flame, CheckCircle2, Circle, Target, Trophy, Clock, Zap, Map as MapIcon, Skull, Bike, Building2, BrainCircuit, Copy, FileText, Check, Swords } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import RainEffect from './RainEffect';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const DAILY_QUESTS = [
  {
    id: 'q1',
    title: 'Deep Work: AI Engineering Core',
    duration: '90 Mins',
    xp: 500,
    icon: <Zap className="text-electric-cyan" />,
  },
  {
    id: 'q2',
    title: 'The Gatekeeper: Math Backlog Cleansing',
    duration: '45 Mins',
    xp: 300,
    icon: <Skull className="text-red-500" />,
  },
  {
    id: 'q3',
    title: 'The Signal: Content Creation & Vitals',
    duration: '45 Mins',
    xp: 200,
    icon: <Target className="text-electric-cyan" />,
  },
];

const MILESTONES = [
  { level: 5, title: 'Interceptor 650 Dream Unlock', icon: <Bike className="w-8 h-8" /> },
  { level: 10, title: 'Master AI Application Design', icon: <BrainCircuit className="w-8 h-8" /> },
  { level: 15, title: 'Tokyo Skyline: Japan Readiness', icon: <Building2 className="w-8 h-8" /> },
];

const XP_PER_LEVEL = 1000;

const QUOTES = [
  "Tokyo is waiting, execute the protocol.",
  "Consistency over intensity. Keep grinding.",
  "The 650 Twin doesn't start itself.",
  "Math is the gatekeeper. Cleanse the backlog.",
  "System nominal. Push the boundaries."
];

const BOSSES = [
  { id: 'b1', name: 'The Numerical Beast', maxHp: 200, focus: 'Newton-Raphson, Interpolation, Runge-Kutta' },
  { id: 'b2', name: 'The Fourier Specter', maxHp: 300, focus: 'Dirichlet Conditions, Half-Range Expansions, Sine/Cosine Transforms' },
  { id: 'b3', name: 'The Complex Matrix', maxHp: 400, focus: 'Cauchy-Riemann Equations, Complex Differentiation' },
  { id: 'b4', name: 'The Residue Overlord [FINAL BOSS]', maxHp: 500, focus: 'Laurent Series, Cauchy’s Residue Theorem' },
];

function App() {
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [completedQuests, setCompletedQuests] = useState([]);
  const [lastLoginDate, setLastLoginDate] = useState('');
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');

  const [bossesState, setBossesState] = useState([
    { id: 'b1', hp: 200, defeated: false },
    { id: 'b2', hp: 300, defeated: false },
    { id: 'b3', hp: 400, defeated: false },
    { id: 'b4', hp: 500, defeated: false }
  ]);
  const [combatLog, setCombatLog] = useState([]);
  const [isShaking, setIsShaking] = useState(false);
  const [bossDefeatedAlert, setBossDefeatedAlert] = useState('');

  // Load state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem('ai-engineer-quest-state');
    if (savedState) {
      const parsed = JSON.parse(savedState);
      setLevel(parsed.level || 1);
      setXp(parsed.xp || 0);
      setStreak(parsed.streak || 0);
      
      const today = new Date().toDateString();
      if (parsed.lastLoginDate === today) {
        setCompletedQuests(parsed.completedQuests || []);
      } else {
        setCompletedQuests([]);
      }
      setLastLoginDate(today);

      if (parsed.bossesState) setBossesState(parsed.bossesState);
      if (parsed.combatLog) setCombatLog(parsed.combatLog);
    } else {
      setLastLoginDate(new Date().toDateString());
    }
  }, []);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    if (lastLoginDate) {
      localStorage.setItem('ai-engineer-quest-state', JSON.stringify({
        level,
        xp,
        streak,
        completedQuests,
        lastLoginDate,
        bossesState,
        combatLog
      }));
    }
  }, [level, xp, streak, completedQuests, lastLoginDate, bossesState, combatLog]);

  // Continuous Confetti during Level Up
  useEffect(() => {
    let interval;
    if (showLevelUp) {
      interval = setInterval(() => {
        confetti({
          particleCount: 15,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#FF00E6', '#00F0FF', '#0B0E14']
        });
        confetti({
          particleCount: 15,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#FF00E6', '#00F0FF', '#0B0E14']
        });
      }, 400);
    }
    return () => clearInterval(interval);
  }, [showLevelUp]);

  const triggerConfetti = () => {
    const duration = 2000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#FF00E6', '#00F0FF']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#FF00E6', '#00F0FF']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  const addXp = (amount) => {
    let newXp = xp + amount;
    let newLevel = level;
    let levelUp = false;

    if (newXp >= XP_PER_LEVEL) {
      newLevel += Math.floor(newXp / XP_PER_LEVEL);
      newXp = newXp % XP_PER_LEVEL;
      levelUp = true;
    }

    setXp(newXp);
    setLevel(newLevel);

    if (levelUp) {
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 8000);
    }
  };

  const handleCompleteQuest = (quest) => {
    if (completedQuests.includes(quest.id)) return;

    triggerConfetti();
    addXp(quest.xp);
    
    const newCompleted = [...completedQuests, quest.id];
    setCompletedQuests(newCompleted);

    if (newCompleted.length === DAILY_QUESTS.length && completedQuests.length !== DAILY_QUESTS.length) {
      setStreak(s => s + 1); 
    }
  };

  const handleExport = () => {
    const randomQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    const daysChecked = Math.min(7, streak);
    const checklist = Array.from({ length: 7 }, (_, i) => i < daysChecked ? "[X]" : "[ ]").join(" ");

    const exportText = `--- PROTOCOL LOG EXPORT ---
LEVEL: ${level} | TOTAL XP: ${level * XP_PER_LEVEL + xp}
CURRENT STREAK: ${streak} Days

LAST 7 DAYS COMPLETION:
${checklist}

"${randomQuote}"
---------------------------`;

    navigator.clipboard.writeText(exportText);
    setCopyStatus("COPIED TO CLIPBOARD!");
    setTimeout(() => setCopyStatus(""), 3000);
  };

  const handleDamage = (amount, type) => {
    const activeBossIndex = bossesState.findIndex(b => !b.defeated);
    if (activeBossIndex === -1) return;
    const boss = BOSSES[activeBossIndex];
    const state = bossesState[activeBossIndex];

    const newLogText = type === 'study' 
        ? `User dealt ${amount} DMG to ${boss.name} via Study Session.` 
        : `Critical strike! ${amount} DMG dealt to ${boss.name} via Past Paper analysis.`;

    const newLog = [ { id: Date.now(), text: newLogText }, ...combatLog ].slice(0, 15);
    setCombatLog(newLog);

    if (type === 'paper') {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);
    }

    const newHp = Math.max(0, state.hp - amount);
    const newBossesState = [...bossesState];
    
    if (newHp === 0) {
      newBossesState[activeBossIndex] = { ...state, hp: 0, defeated: true };
      setBossDefeatedAlert('BOSS DEFEATED: GATEKEEPER WEAKENED!');
      setTimeout(() => setBossDefeatedAlert(''), 4000);
      addXp(1000);
    } else {
      newBossesState[activeBossIndex] = { ...state, hp: newHp };
    }
    setBossesState(newBossesState);
  };

  const simulateNewDay = () => {
    setCompletedQuests([]);
    setLastLoginDate(new Date(Date.now() + 86400000).toDateString());
  };

  const progressPercentage = (xp / XP_PER_LEVEL) * 100;

  // Parallax refs
  const distantRef = useRef(null);
  const midgroundRef = useRef(null);
  const foregroundRef = useRef(null);

  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY;
    if (distantRef.current) distantRef.current.style.transform = `translateY(${scrollY * 0.05}px)`;
    if (midgroundRef.current) midgroundRef.current.style.transform = `translateY(${scrollY * 0.2}px)`;
    if (foregroundRef.current) foregroundRef.current.style.transform = `translateY(${scrollY * 0.4}px)`;
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return (
    <div className="min-h-screen relative bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-midnight-blue via-midnight-blue to-black">

      {/* Parallax Layer 1 — Distant Tokyo skyline (slowest) */}
      <div
        ref={distantRef}
        className="fixed w-full z-0 pointer-events-none opacity-40 will-change-transform"
        style={{
          backgroundImage: 'url(/tokyo_distant.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center bottom',
          top: '-30vh',
          left: 0,
          right: 0,
          height: '180vh',
        }}
      />

      {/* Parallax Layer 2 — Midground cyberpunk skyscrapers */}
      <div
        ref={midgroundRef}
        className="fixed w-full z-0 pointer-events-none opacity-25 will-change-transform"
        style={{
          backgroundImage: 'url(/tokyo_midground.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center bottom',
          top: '-30vh',
          left: 0,
          right: 0,
          height: '180vh',
        }}
      />

      {/* Parallax Layer 3 — Foreground neon buildings (closest, slightly blurry) */}
      <div
        ref={foregroundRef}
        className="fixed w-full z-0 pointer-events-none opacity-15 will-change-transform"
        style={{
          backgroundImage: 'url(/tokyo_foreground.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center bottom',
          top: '-30vh',
          left: 0,
          right: 0,
          height: '180vh',
          filter: 'blur(1.5px)',
        }}
      />

      {/* Rain Particle Effect */}
      <RainEffect />

      {/* Main Content Container */}
      <div className="relative z-10 p-4 md:p-8 flex flex-col items-center">
      {/* Header / Hero Stats */}
      <motion.header 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-4xl panel-cyber p-6 mb-8 mt-4 relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-neon-pink/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full border-2 border-electric-cyan flex items-center justify-center bg-black/50 shadow-[0_0_15px_rgba(0,240,255,0.3)] relative overflow-hidden group-hover:shadow-[0_0_25px_rgba(0,240,255,0.6)] transition-all duration-500">
              <span className="font-orbitron text-3xl font-bold text-electric-cyan">{level}</span>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-orbitron font-bold glitch-text">AI Engineer Recruit</h1>
              <p className="text-gray-400 font-rajdhani text-sm tracking-widest uppercase mt-1">Level {level} Operator</p>
            </div>
          </div>

          <div className="flex flex-col items-end w-full md:w-auto flex-1 md:max-w-xs">
            <div className="flex justify-between w-full mb-2 font-orbitron text-sm">
              <span className="text-neon-pink font-bold flex items-center gap-2">
                EXP
              </span>
              <span className="text-gray-300">{xp} / {XP_PER_LEVEL}</span>
            </div>
            <div className="w-full h-3 bg-black/50 rounded-full overflow-hidden border border-electric-cyan/30">
              <motion.div 
                className="h-full bg-neon-pink progress-bar-glow"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 1, ease: "easeInOut" }}
              />
            </div>
            
            <div className="flex items-center gap-2 mt-4 bg-black/40 px-4 py-2 rounded-lg border border-orange-500/30 shadow-[0_0_10px_rgba(249,115,22,0.1)]">
              <motion.div
                animate={streak > 0 ? {
                  filter: ["drop-shadow(0px 0px 2px orange)", "drop-shadow(0px 0px 10px orange)", "drop-shadow(0px 0px 2px orange)"]
                } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Flame className={cn("w-5 h-5", streak > 0 ? "text-orange-500" : "text-gray-600")} />
              </motion.div>
              <span className="font-orbitron font-bold text-orange-400">{streak} Day Streak</span>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Quests */}
      <main className="w-full max-w-4xl mb-12">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex items-center gap-3 mb-6"
        >
          <Target className="text-electric-cyan w-6 h-6" />
          <h2 className="text-xl font-orbitron font-bold uppercase tracking-wider text-electric-cyan">Daily Directives</h2>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DAILY_QUESTS.map((quest, idx) => {
            const isCompleted = completedQuests.includes(quest.id);
            return (
              <motion.div 
                key={quest.id} 
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 + idx * 0.15, ease: "easeOut" }}
                className={cn(
                  "panel-cyber p-6 flex flex-col justify-between relative overflow-hidden group min-h-[220px]",
                  isCompleted ? "opacity-60 border-neon-pink/30" : "hover:border-electric-cyan/80 cursor-pointer"
                )}
                onClick={() => !isCompleted && handleCompleteQuest(quest)}
              >
                {isCompleted && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute inset-0 bg-neon-pink/5 backdrop-blur-[1px] z-0 pointer-events-none flex items-center justify-center"
                  >
                    <CheckCircle2 className="w-24 h-24 text-neon-pink/20" />
                  </motion.div>
                )}
                
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-black/50 rounded-lg border border-electric-cyan/30">
                      {quest.icon}
                    </div>
                    <span className="font-orbitron font-bold text-neon-pink">+{quest.xp} XP</span>
                  </div>
                  
                  <h3 className="text-lg font-bold text-gray-100 mb-2 leading-tight">{quest.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-400 mt-2 font-orbitron">
                    <Clock className="w-4 h-4" />
                    <span>{quest.duration}</span>
                  </div>
                </div>

                <div className="mt-6 relative z-10">
                  {isCompleted ? (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-center gap-2 text-neon-pink font-bold font-orbitron text-sm py-2 bg-neon-pink/10 rounded border border-neon-pink/20 shadow-[0_0_15px_rgba(255,0,230,0.2)]"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      COMPLETED
                    </motion.div>
                  ) : (
                    <motion.button 
                      whileHover={{ scale: 1.05, filter: "drop-shadow(0px 0px 8px #00F0FF)" }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full button-cyber text-sm py-2.5"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCompleteQuest(quest);
                      }}
                    >
                      Initialize Task
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </main>

      {/* Gatekeeper Raid Arena */}
      <motion.section 
        initial={{ y: 50, opacity: 0 }}
        animate={{ opacity: 1, x: isShaking ? [-5, 5, -5, 5, 0] : 0, y: isShaking ? [5, -5, 5, -5, 0] : 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="w-full max-w-4xl panel-cyber p-6 mb-12 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,0,230,0.05)_0%,_transparent_70%)] pointer-events-none"></div>
        
        <div className="flex items-center gap-3 mb-6 relative z-10">
          <Swords className="text-neon-pink w-6 h-6" />
          <h2 className="text-xl font-orbitron font-bold uppercase tracking-wider text-neon-pink drop-shadow-[0_0_10px_#FF00E6]">
            Gatekeeper Raid Arena: Math Backlog
          </h2>
        </div>

        <div className="flex flex-col md:flex-row gap-6 relative z-10">
          {/* Boss Status */}
          <div className="flex-1 flex flex-col gap-4">
            {BOSSES.map((boss, idx) => {
              const state = bossesState[idx];
              const isActive = idx === bossesState.findIndex(b => !b.defeated);
              const isLocked = idx > bossesState.findIndex(b => !b.defeated) && bossesState.findIndex(b => !b.defeated) !== -1;
              const isDefeated = state.defeated;
              
              if (isLocked) return null;

              return (
                <div key={boss.id} className={cn(
                  "p-5 border rounded-xl relative overflow-hidden transition-all duration-300",
                  isActive ? "border-neon-pink/50 bg-neon-pink/5 shadow-[0_0_20px_rgba(255,0,230,0.15)]" : 
                  isDefeated ? "border-electric-cyan/20 bg-electric-cyan/5 opacity-60" : "hidden"
                )}>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className={cn("font-orbitron font-bold text-lg", isActive ? "text-neon-pink drop-shadow-[0_0_5px_rgba(255,0,230,0.8)]" : "text-electric-cyan")}>
                      {boss.name}
                    </h3>
                    <span className="text-sm font-rajdhani text-gray-400 font-bold tracking-widest">
                      {isDefeated ? 'DEFEATED' : `${state.hp} / ${boss.maxHp} HP`}
                    </span>
                  </div>
                  
                  {/* HP Bar */}
                  <div className="w-full h-3 bg-black/80 rounded-full overflow-hidden border border-gray-800 mb-3 shadow-inner">
                    <motion.div 
                      className={cn("h-full", isDefeated ? "bg-electric-cyan" : "bg-neon-pink shadow-[0_0_15px_#FF00E6]")}
                      initial={{ width: '100%' }}
                      animate={{ width: `${(state.hp / boss.maxHp) * 100}%` }}
                      transition={{ duration: 0.5, ease: "easeInOut" }}
                    />
                  </div>
                  
                  <p className="text-sm text-gray-400 font-rajdhani leading-relaxed"><span className="text-gray-500 uppercase text-xs mr-1">Focus:</span> {boss.focus}</p>

                  {isActive && (
                    <div className="mt-5 flex flex-col sm:flex-row gap-3">
                      <motion.button 
                        whileHover={{ scale: completedQuests.includes('q2') ? 1.02 : 1 }}
                        whileTap={{ scale: completedQuests.includes('q2') ? 0.98 : 1 }}
                        onClick={() => handleDamage(50, 'study')}
                        disabled={!completedQuests.includes('q2')}
                        className="flex-1 text-xs font-orbitron py-3 px-3 border border-electric-cyan/50 text-electric-cyan rounded hover:bg-electric-cyan/10 disabled:opacity-30 disabled:hover:bg-transparent transition-all uppercase tracking-wider relative overflow-hidden"
                      >
                        45-Min Study (50 DMG)
                      </motion.button>
                      <motion.button 
                        whileHover={{ scale: 1.02, filter: "drop-shadow(0px 0px 10px #FF00E6)" }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleDamage(150, 'paper')}
                        className="flex-1 text-xs font-orbitron py-3 px-3 border border-neon-pink bg-neon-pink/10 text-white rounded hover:bg-neon-pink/20 transition-all uppercase tracking-wider font-bold shadow-[0_0_10px_rgba(255,0,230,0.3)]"
                      >
                        Past Paper (150 CRIT)
                      </motion.button>
                    </div>
                  )}
                  
                  {isActive && !completedQuests.includes('q2') && (
                    <p className="text-xs text-electric-cyan mt-3 font-rajdhani animate-pulse tracking-wide">
                      Complete Daily Quest "Math Backlog Cleansing" to unlock Study Session attack.
                    </p>
                  )}
                </div>
              );
            })}
            {bossesState.every(b => b.defeated) && (
              <div className="p-8 border border-electric-cyan/50 bg-electric-cyan/10 rounded-xl text-center shadow-[0_0_20px_rgba(0,240,255,0.2)]">
                <Trophy className="w-16 h-16 text-electric-cyan mx-auto mb-4 drop-shadow-[0_0_10px_#00F0FF]" />
                <h3 className="font-orbitron font-bold text-electric-cyan text-2xl tracking-widest uppercase">Gatekeeper Cleansed</h3>
                <p className="text-gray-300 font-rajdhani mt-2 text-lg">All Math Bosses Defeated. Tokyo Awaits.</p>
              </div>
            )}
          </div>

          {/* Terminal Log */}
          <div className="flex-1 bg-black/80 border border-gray-800 rounded-xl p-5 font-mono text-xs overflow-hidden h-64 md:h-auto flex flex-col relative shadow-inner">
            <div className="absolute top-0 left-0 w-full h-8 bg-gradient-to-b from-black to-transparent z-10 pointer-events-none"></div>
            <div className="text-gray-500 mb-3 border-b border-gray-800 pb-2 font-bold tracking-widest">COMBAT_LOG_V1.0</div>
            <div className="flex-1 overflow-y-auto flex flex-col gap-2 z-0 pb-4">
              <AnimatePresence>
                {combatLog.map((log) => (
                  <motion.div 
                    key={log.id} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={cn(
                      "py-1 border-l-2 pl-3",
                      log.text.includes('Critical strike') ? "text-neon-pink font-bold border-neon-pink" : "text-gray-300 border-electric-cyan/50"
                    )}
                  >
                    <span className="text-gray-600 mr-2 text-[10px]">[{new Date(log.id).toLocaleTimeString()}]</span>
                    {log.text}
                  </motion.div>
                ))}
                {combatLog.length === 0 && (
                  <div className="text-gray-600 italic mt-2">Awaiting combat initialization...</div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Boss Defeated Alert Overlay */}
        <AnimatePresence>
          {bossDefeatedAlert && (
            <motion.div 
              initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
              animate={{ opacity: 1, backdropFilter: "blur(8px)" }}
              exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
              className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center rounded-xl"
            >
              <motion.div 
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 20 }}
                className="text-center bg-midnight-blue/90 p-8 border border-neon-pink rounded-xl shadow-[0_0_50px_rgba(255,0,230,0.5)]"
              >
                <Skull className="w-20 h-20 text-neon-pink mx-auto mb-6 drop-shadow-[0_0_15px_#FF00E6]" />
                <h2 className="text-2xl md:text-3xl font-orbitron font-bold text-white mb-2 uppercase tracking-widest">
                  <span className="text-neon-pink block mb-2 glitch-text">{bossDefeatedAlert}</span>
                </h2>
                <div className="w-16 h-1 bg-electric-cyan mx-auto my-4 shadow-[0_0_10px_#00F0FF]"></div>
                <p className="text-electric-cyan font-orbitron text-xl font-bold tracking-widest">+1000 XP</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>

      {/* Protocol Log Export */}
      <motion.section 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.7 }}
        className="w-full max-w-4xl panel-cyber p-6 mb-12 relative flex flex-col md:flex-row justify-between items-center gap-4"
      >
        <div className="flex items-center gap-3">
          <FileText className="text-electric-cyan w-6 h-6" />
          <h2 className="text-xl font-orbitron font-bold uppercase tracking-wider text-electric-cyan">Protocol Log Export</h2>
        </div>
        
        <motion.button 
          whileHover={{ scale: 1.02, filter: "drop-shadow(0px 0px 8px #00F0FF)" }}
          whileTap={{ scale: 0.98 }}
          onClick={handleExport}
          className="button-cyber flex items-center gap-2 px-6"
        >
          {copyStatus ? <Check className="w-5 h-5 text-neon-pink" /> : <Copy className="w-5 h-5" />}
          {copyStatus || "Prepare Weekly Progress Update"}
        </motion.button>
      </motion.section>

      {/* Roadmap Log */}
      <motion.section 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="w-full max-w-4xl panel-cyber p-6 relative overflow-hidden"
      >
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-electric-cyan/20 to-transparent"></div>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <MapIcon className="text-neon-pink w-6 h-6" />
            <h2 className="text-xl font-orbitron font-bold uppercase tracking-wider text-neon-pink">Ascension Path</h2>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={simulateNewDay}
            className="text-xs font-orbitron px-3 py-1 bg-black/50 border border-gray-600 rounded hover:border-gray-400 transition-colors text-gray-400 shadow-sm"
          >
            Simulate Next Day
          </motion.button>
        </div>

        <div className="relative pt-4 pb-8 px-4">
          {/* Connecting Line */}
          <div className="absolute top-8 left-10 md:left-1/2 bottom-12 w-0.5 bg-electric-cyan/20 -translate-x-1/2"></div>
          <motion.div 
            className="absolute top-8 left-10 md:left-1/2 w-0.5 bg-neon-pink shadow-[0_0_10px_#FF00E6] -translate-x-1/2"
            initial={{ height: 0 }}
            animate={{ height: `${Math.min(100, Math.max(0, ((level - 1) / 15) * 100))}%` }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
          ></motion.div>

          <div className="space-y-16">
            {MILESTONES.map((milestone, idx) => {
              const isReached = level >= milestone.level;
              const isNext = !isReached && (idx === 0 || level >= MILESTONES[idx-1].level);
              
              return (
                <div key={milestone.level} className="relative flex flex-col md:flex-row items-center gap-6 z-10 w-full group">
                  <div className="hidden md:flex flex-1 justify-end">
                    <div className={cn(
                      "text-right transition-colors duration-500",
                      isReached ? "text-electric-cyan" : isNext ? "text-gray-300" : "text-gray-600"
                    )}>
                      <h4 className="font-orbitron font-bold text-lg">Level {milestone.level}</h4>
                    </div>
                  </div>
                  
                  <div className="relative">
                    <div className={cn(
                      "w-8 h-8 rounded-full border-4 flex items-center justify-center bg-midnight-blue z-10 transition-all duration-500",
                      isReached ? "border-electric-cyan shadow-[0_0_15px_#00F0FF]" : 
                      isNext ? "border-neon-pink shadow-[0_0_10px_#FF00E6] animate-pulse" : "border-electric-cyan/20"
                    )}>
                      {isReached && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2 h-2 bg-electric-cyan rounded-full"></motion.div>}
                    </div>
                  </div>

                  <div className="flex-1 w-full md:w-auto text-center md:text-left">
                    <div className="md:hidden mb-2 font-orbitron font-bold text-sm text-electric-cyan">Level {milestone.level}</div>
                    
                    <div className={cn(
                      "panel-cyber p-4 transition-all duration-500 flex flex-col md:flex-row items-center gap-4 w-full md:w-auto inline-flex",
                      isReached ? "border-electric-cyan/80 shadow-[0_0_20px_rgba(0,240,255,0.2)] bg-electric-cyan/5" : isNext ? "border-neon-pink/40" : "opacity-50"
                    )}>
                      {/* Icon Reveal */}
                      {isReached ? (
                        <motion.div 
                          initial={{ scale: 0, rotate: -45 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: "spring", stiffness: 200, damping: 10 }}
                          className="p-3 rounded-full bg-electric-cyan/20 border border-electric-cyan text-electric-cyan shadow-[0_0_15px_#00F0FF]"
                        >
                          {milestone.icon}
                        </motion.div>
                      ) : (
                        <div className="p-3 rounded-full bg-black/50 border border-gray-600 text-gray-500">
                          {milestone.icon}
                        </div>
                      )}
                      
                      <span className={cn(
                        "font-bold font-rajdhani text-lg md:text-xl",
                        isReached ? "text-white drop-shadow-[0_0_5px_rgba(0,240,255,0.5)]" : "text-gray-400"
                      )}>
                        {milestone.title}
                      </span>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Level Up Modal */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.5, y: 50, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="panel-cyber p-10 max-w-lg w-full text-center border-neon-pink shadow-[0_0_80px_rgba(255,0,230,0.4)] relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-neon-pink/10 to-transparent pointer-events-none"></div>
              
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="w-32 h-32 mx-auto mb-6 relative"
              >
                <div className="absolute inset-0 border-4 border-dashed border-electric-cyan rounded-full opacity-50"></div>
                <div className="absolute inset-2 border-4 border-neon-pink rounded-full flex items-center justify-center shadow-[0_0_30px_#FF00E6]">
                  <Trophy className="w-12 h-12 text-electric-cyan drop-shadow-[0_0_15px_#00F0FF]" />
                </div>
              </motion.div>

              <h2 className="text-3xl md:text-4xl font-orbitron font-black text-white mb-2 leading-tight">
                <span className="text-neon-pink glitch-text block">PROTOCOL UPGRADED:</span> 
                YOU ARE NOW LEVEL {level}!
              </h2>
              
              <div className="w-full h-px bg-gradient-to-r from-transparent via-electric-cyan to-transparent my-6"></div>
              
              <p className="text-lg text-gray-300 mb-8 font-rajdhani font-semibold tracking-wide">
                New neural pathways unlocked. The journey continues.
              </p>
              
              <motion.button 
                whileHover={{ scale: 1.05, filter: "drop-shadow(0px 0px 15px #FF00E6)" }}
                whileTap={{ scale: 0.95 }}
                className="w-full relative overflow-hidden bg-neon-pink/20 border border-neon-pink text-white font-orbitron font-bold py-3 px-6 rounded transition-all duration-300 uppercase tracking-widest shadow-[0_0_15px_rgba(255,0,230,0.5)] hover:bg-neon-pink hover:text-black"
                onClick={() => setShowLevelUp(false)}
              >
                Acknowledge
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}

export default App;
