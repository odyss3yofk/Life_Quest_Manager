import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Flame, CheckCircle2, Target, Trophy, Clock, Zap, Map as MapIcon, Skull, Bike, Building2, BrainCircuit, Copy, FileText, Check, Swords } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const DAILY_QUESTS = [
  {
    id: 'q1',
    title: 'Deep Work: AI Engineering Core',
    duration: '90 Mins',
    xp: 500,
    icon: <Zap className="text-sakura-indigo" />,
  },
  {
    id: 'q2',
    title: 'The Gatekeeper: Math Backlog Cleansing',
    duration: '45 Mins',
    xp: 300,
    icon: <Skull className="text-sakura-pink" />,
  },
  {
    id: 'q3',
    title: 'The Signal: Content Creation & Vitals',
    duration: '45 Mins',
    xp: 200,
    icon: <Target className="text-sakura-indigo" />,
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

  useEffect(() => {
    let interval;
    if (showLevelUp) {
      interval = setInterval(() => {
        confetti({
          particleCount: 15,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#FFB7C5', '#4B0082', '#FFF9F0']
        });
        confetti({
          particleCount: 15,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#FFB7C5', '#4B0082', '#FFF9F0']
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
        colors: ['#FFB7C5', '#4B0082']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#FFB7C5', '#4B0082']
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

  // Parallax scroll refs
  const fujiRef = useRef(null);
  const sakuraRef = useRef(null);

  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY;
    if (fujiRef.current) {
      fujiRef.current.style.transform = `translateY(${scrollY * 0.1}px)`;
    }
    if (sakuraRef.current) {
      sakuraRef.current.style.transform = `translateY(${scrollY * 0.3}px)`;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Generate falling cherry blossom petals (pure CSS, no library needed)
  const petals = useMemo(() => {
    return Array.from({ length: 40 }, (_, i) => {
      const left = Math.random() * 100;
      const size = 4 + Math.random() * 6;
      const delay = Math.random() * 12;
      const duration = 8 + Math.random() * 8;
      const swayDuration = 3 + Math.random() * 4;
      const opacity = 0.4 + Math.random() * 0.5;
      const rotation = Math.random() * 360;
      return (
        <div
          key={`petal-${i}`}
          className="sakura-petal"
          style={{
            left: `${left}%`,
            width: `${size}px`,
            height: `${size * 0.6}px`,
            animationDelay: `${delay}s`,
            '--fall-duration': `${duration}s`,
            '--sway-duration': `${swayDuration}s`,
            opacity,
            transform: `rotate(${rotation}deg)`,
          }}
        />
      );
    });
  }, []);

  return (
    <div className="min-h-screen relative bg-sakura-bg flex flex-col items-center">
      
      {/* Background Parallax Layers */}
      <div 
        ref={fujiRef}
        className="fixed w-full z-0 pointer-events-none opacity-35 will-change-transform"
        style={{ backgroundImage: 'url(/mount_fuji.png)', backgroundSize: 'cover', backgroundPosition: 'center center', top: '-50vh', left: 0, right: 0, height: '200vh' }}
      />
      <div 
        ref={sakuraRef}
        className="fixed w-full z-0 pointer-events-none opacity-50 mix-blend-multiply will-change-transform"
        style={{ backgroundImage: 'url(/sakura_branches.png)', backgroundSize: 'cover', backgroundPosition: 'center center', top: '-50vh', left: 0, right: 0, height: '200vh' }}
      />

      {/* Cherry Blossom Falling Petals */}
      <div className="fixed inset-0 z-[5] pointer-events-none overflow-hidden">
        {petals}
      </div>

      {/* Main Content Container */}
      <div className="w-full flex flex-col items-center relative z-10 p-4 md:p-8">
        {/* Header / Hero Stats */}
        <motion.header 
          initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-4xl panel-zen p-6 mb-8 mt-4 relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-sakura-pink/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full border border-sakura-indigo/30 flex items-center justify-center bg-white shadow-sm transition-all duration-500">
              <span className="font-playfair text-3xl font-bold text-sakura-indigo">{level}</span>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-playfair font-bold text-sakura-text">AI Engineer Recruit</h1>
              <p className="text-sakura-text/60 font-lato text-sm tracking-widest uppercase mt-1">Level {level} Operator</p>
            </div>
          </div>

          <div className="flex flex-col items-end w-full md:w-auto flex-1 md:max-w-xs">
            <div className="flex justify-between w-full mb-2 font-playfair text-sm">
              <span className="text-sakura-pink font-bold flex items-center gap-2">
                EXP
              </span>
              <span className="text-sakura-text/70">{xp} / {XP_PER_LEVEL}</span>
            </div>
            <div className="w-full h-3 bg-sakura-text/10 rounded-full overflow-hidden border border-sakura-indigo/10">
              <motion.div 
                className="h-full bg-sakura-pink progress-bar-glow"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 1, ease: "easeInOut" }}
              />
            </div>
            
            <div className="flex items-center gap-2 mt-4 bg-white/50 px-4 py-2 rounded-lg border border-orange-500/20 shadow-sm">
              <motion.div
                animate={streak > 0 ? {
                  filter: ["drop-shadow(0px 0px 2px orange)", "drop-shadow(0px 0px 8px orange)", "drop-shadow(0px 0px 2px orange)"]
                } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Flame className={cn("w-5 h-5", streak > 0 ? "text-orange-500" : "text-sakura-text/40")} />
              </motion.div>
              <span className="font-playfair font-bold text-orange-500/90">{streak} Day Streak</span>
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
          <Target className="text-sakura-indigo w-6 h-6" />
          <h2 className="text-xl font-playfair font-bold uppercase tracking-wider text-sakura-indigo">Daily Directives</h2>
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
                  "panel-zen p-6 flex flex-col justify-between relative overflow-hidden group min-h-[220px]",
                  isCompleted ? "opacity-70 bg-white/40" : "cursor-pointer hover:bg-white/90"
                )}
                onClick={() => !isCompleted && handleCompleteQuest(quest)}
              >
                {isCompleted && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute inset-0 bg-sakura-pink/5 backdrop-blur-[1px] z-0 pointer-events-none flex items-center justify-center"
                  >
                    <CheckCircle2 className="w-24 h-24 text-sakura-pink/30" />
                  </motion.div>
                )}
                
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-white rounded-lg border border-sakura-indigo/20 shadow-sm">
                      {quest.icon}
                    </div>
                    <span className="font-playfair font-bold text-sakura-pink">+{quest.xp} XP</span>
                  </div>
                  
                  <h3 className="text-lg font-bold text-sakura-text mb-2 leading-tight">{quest.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-sakura-text/60 mt-2 font-lato">
                    <Clock className="w-4 h-4" />
                    <span>{quest.duration}</span>
                  </div>
                </div>

                <div className="mt-6 relative z-10">
                  {isCompleted ? (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-center gap-2 text-sakura-pink font-bold font-playfair text-sm py-2 bg-sakura-pink/10 rounded border border-sakura-pink/30"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      COMPLETED
                    </motion.div>
                  ) : (
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full button-zen text-sm py-2.5"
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
        className="w-full max-w-4xl panel-zen p-6 mb-12 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,183,197,0.1)_0%,_transparent_70%)] pointer-events-none"></div>
        
        <div className="flex items-center gap-3 mb-6 relative z-10">
          <Swords className="text-sakura-pink w-6 h-6" />
          <h2 className="text-xl font-playfair font-bold uppercase tracking-wider text-sakura-pink">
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
                  "p-5 border rounded-xl relative overflow-hidden transition-all duration-300 bg-white/80",
                  isActive ? "border-sakura-pink shadow-md" : 
                  isDefeated ? "border-sakura-indigo/20 opacity-60" : "hidden"
                )}>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className={cn("font-playfair font-bold text-lg", isActive ? "text-sakura-pink" : "text-sakura-indigo")}>
                      {boss.name}
                    </h3>
                    <span className="text-sm font-lato text-sakura-text/60 font-bold tracking-widest">
                      {isDefeated ? 'DEFEATED' : `${state.hp} / ${boss.maxHp} HP`}
                    </span>
                  </div>
                  
                  {/* HP Bar */}
                  <div className="w-full h-3 bg-sakura-text/5 rounded-full overflow-hidden border border-sakura-text/10 mb-3 shadow-inner">
                    <motion.div 
                      className={cn("h-full", isDefeated ? "bg-sakura-indigo" : "bg-sakura-pink")}
                      initial={{ width: '100%' }}
                      animate={{ width: `${(state.hp / boss.maxHp) * 100}%` }}
                      transition={{ duration: 0.5, ease: "easeInOut" }}
                    />
                  </div>
                  
                  <p className="text-sm text-sakura-text/70 font-lato leading-relaxed"><span className="text-sakura-text/50 uppercase text-xs mr-1">Focus:</span> {boss.focus}</p>

                  {isActive && (
                    <div className="mt-5 flex flex-col sm:flex-row gap-3">
                      <motion.button 
                        whileHover={{ scale: completedQuests.includes('q2') ? 1.02 : 1 }}
                        whileTap={{ scale: completedQuests.includes('q2') ? 0.98 : 1 }}
                        onClick={() => handleDamage(50, 'study')}
                        disabled={!completedQuests.includes('q2')}
                        className="flex-1 text-xs font-playfair py-3 px-3 border border-sakura-indigo/50 text-sakura-indigo rounded hover:bg-sakura-indigo/5 disabled:opacity-40 disabled:hover:bg-transparent transition-all uppercase tracking-wider bg-white"
                      >
                        45-Min Study (50 DMG)
                      </motion.button>
                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleDamage(150, 'paper')}
                        className="flex-1 text-xs font-playfair py-3 px-3 border border-sakura-pink bg-sakura-pink/10 text-sakura-text rounded hover:bg-sakura-pink/20 transition-all uppercase tracking-wider font-bold shadow-sm"
                      >
                        Past Paper (150 CRIT)
                      </motion.button>
                    </div>
                  )}
                  
                  {isActive && !completedQuests.includes('q2') && (
                    <p className="text-xs text-sakura-indigo mt-3 font-lato tracking-wide">
                      Complete Daily Quest "Math Backlog Cleansing" to unlock Study Session attack.
                    </p>
                  )}
                </div>
              );
            })}
            {bossesState.every(b => b.defeated) && (
              <div className="p-8 border border-sakura-indigo/30 bg-sakura-indigo/5 rounded-xl text-center shadow-sm">
                <Trophy className="w-16 h-16 text-sakura-indigo mx-auto mb-4" />
                <h3 className="font-playfair font-bold text-sakura-indigo text-2xl tracking-widest uppercase">Gatekeeper Cleansed</h3>
                <p className="text-sakura-text/70 font-lato mt-2 text-lg">All Math Bosses Defeated. Tokyo Awaits.</p>
              </div>
            )}
          </div>

          {/* Terminal Log */}
          <div className="flex-1 bg-white/90 border border-sakura-text/10 rounded-xl p-5 font-mono text-xs overflow-hidden h-64 md:h-auto flex flex-col relative shadow-inner">
            <div className="absolute top-0 left-0 w-full h-8 bg-gradient-to-b from-white to-transparent z-10 pointer-events-none"></div>
            <div className="text-sakura-text/60 mb-3 border-b border-sakura-text/10 pb-2 font-bold tracking-widest">COMBAT_LOG_V1.0</div>
            <div className="flex-1 overflow-y-auto flex flex-col gap-2 z-0 pb-4">
              <AnimatePresence>
                {combatLog.map((log) => (
                  <motion.div 
                    key={log.id} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={cn(
                      "py-1 border-l-2 pl-3",
                      log.text.includes('Critical strike') ? "text-sakura-pink font-bold border-sakura-pink" : "text-sakura-text/80 border-sakura-indigo/30"
                    )}
                  >
                    <span className="text-sakura-text/40 mr-2 text-[10px]">[{new Date(log.id).toLocaleTimeString()}]</span>
                    {log.text}
                  </motion.div>
                ))}
                {combatLog.length === 0 && (
                  <div className="text-sakura-text/50 italic mt-2">Awaiting combat initialization...</div>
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
              animate={{ opacity: 1, backdropFilter: "blur(4px)" }}
              exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
              className="absolute inset-0 bg-white/60 z-50 flex items-center justify-center rounded-xl"
            >
              <motion.div 
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 20 }}
                className="text-center bg-white/95 p-8 border border-sakura-pink rounded-xl shadow-xl"
              >
                <Skull className="w-20 h-20 text-sakura-pink mx-auto mb-6" />
                <h2 className="text-2xl md:text-3xl font-playfair font-bold text-sakura-text mb-2 uppercase tracking-widest">
                  <span className="text-sakura-pink block mb-2">{bossDefeatedAlert}</span>
                </h2>
                <div className="w-16 h-1 bg-sakura-indigo mx-auto my-4 opacity-50"></div>
                <p className="text-sakura-indigo font-playfair text-xl font-bold tracking-widest">+1000 XP</p>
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
        className="w-full max-w-4xl panel-zen p-6 mb-12 relative flex flex-col md:flex-row justify-between items-center gap-4"
      >
        <div className="flex items-center gap-3">
          <FileText className="text-sakura-indigo w-6 h-6" />
          <h2 className="text-xl font-playfair font-bold uppercase tracking-wider text-sakura-indigo">Protocol Log Export</h2>
        </div>
        
        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleExport}
          className="button-zen flex items-center gap-2 px-6"
        >
          {copyStatus ? <Check className="w-5 h-5 text-sakura-pink" /> : <Copy className="w-5 h-5" />}
          {copyStatus || "Prepare Weekly Progress Update"}
        </motion.button>
      </motion.section>

      {/* Roadmap Log */}
      <motion.section 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="w-full max-w-4xl panel-zen p-6 relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <MapIcon className="text-sakura-pink w-6 h-6" />
            <h2 className="text-xl font-playfair font-bold uppercase tracking-wider text-sakura-pink">Ascension Path</h2>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={simulateNewDay}
            className="text-xs font-playfair px-3 py-1 bg-white border border-sakura-text/20 rounded hover:border-sakura-text/40 transition-colors text-sakura-text/60 shadow-sm"
          >
            Simulate Next Day
          </motion.button>
        </div>

        <div className="relative pt-4 pb-8 px-4">
          {/* Connecting Line */}
          <div className="absolute top-8 left-10 md:left-1/2 bottom-12 w-px bg-sakura-indigo/20 -translate-x-1/2"></div>
          <motion.div 
            className="absolute top-8 left-10 md:left-1/2 w-1 bg-sakura-pink -translate-x-1/2 rounded-full"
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
                      isReached ? "text-sakura-indigo" : isNext ? "text-sakura-text/60" : "text-sakura-text/40"
                    )}>
                      <h4 className="font-playfair font-bold text-lg">Level {milestone.level}</h4>
                    </div>
                  </div>
                  
                  <div className="relative">
                    <div className={cn(
                      "w-8 h-8 rounded-full border-2 flex items-center justify-center bg-white z-10 transition-all duration-500",
                      isReached ? "border-sakura-indigo shadow-md" : 
                      isNext ? "border-sakura-pink" : "border-sakura-text/20"
                    )}>
                      {isReached && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-3 h-3 bg-sakura-indigo rounded-full"></motion.div>}
                    </div>
                  </div>

                  <div className="flex-1 w-full md:w-auto text-center md:text-left">
                    <div className="md:hidden mb-2 font-playfair font-bold text-sm text-sakura-indigo">Level {milestone.level}</div>
                    
                    <div className={cn(
                      "panel-zen p-4 transition-all duration-500 flex flex-col md:flex-row items-center gap-4 w-full md:w-auto inline-flex",
                      isReached ? "border-sakura-indigo/40 bg-sakura-indigo/5" : isNext ? "border-sakura-pink/40" : "opacity-60 bg-white/40"
                    )}>
                      {/* Icon Reveal */}
                      {isReached ? (
                        <motion.div 
                          initial={{ scale: 0, rotate: -45 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: "spring", stiffness: 200, damping: 10 }}
                          className="p-3 rounded-full bg-sakura-indigo/10 border border-sakura-indigo/30 text-sakura-indigo"
                        >
                          {milestone.icon}
                        </motion.div>
                      ) : (
                        <div className="p-3 rounded-full bg-sakura-text/5 border border-sakura-text/20 text-sakura-text/50">
                          {milestone.icon}
                        </div>
                      )}
                      
                      <span className={cn(
                        "font-bold font-lato text-lg md:text-xl",
                        isReached ? "text-sakura-text" : "text-sakura-text/50"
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
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-white/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.5, y: 50, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="panel-zen p-10 max-w-lg w-full text-center border-sakura-pink relative overflow-hidden bg-white/95"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-sakura-pink/10 to-transparent pointer-events-none"></div>
              
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="w-32 h-32 mx-auto mb-6 relative"
              >
                <div className="absolute inset-0 border-4 border-dashed border-sakura-indigo/30 rounded-full"></div>
                <div className="absolute inset-2 border-4 border-sakura-pink/50 rounded-full flex items-center justify-center">
                  <Trophy className="w-12 h-12 text-sakura-indigo" />
                </div>
              </motion.div>

              <h2 className="text-3xl md:text-4xl font-playfair font-black text-sakura-text mb-2 leading-tight">
                <span className="text-sakura-pink block">PROTOCOL UPGRADED:</span> 
                YOU ARE NOW LEVEL {level}!
              </h2>
              
              <div className="w-full h-px bg-gradient-to-r from-transparent via-sakura-indigo/20 to-transparent my-6"></div>
              
              <p className="text-lg text-sakura-text/80 mb-8 font-lato font-semibold tracking-wide">
                New neural pathways unlocked. The journey continues.
              </p>
              
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full relative overflow-hidden bg-sakura-pink/20 border border-sakura-pink text-sakura-text font-playfair font-bold py-3 px-6 rounded transition-all duration-300 uppercase tracking-widest hover:bg-sakura-pink hover:text-white"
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
