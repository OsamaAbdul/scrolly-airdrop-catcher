/* eslint-disable react-hooks/rules-of-hooks */
import { FC, useEffect, useState, useRef } from 'react';

interface Token {
    id: number;
    type: 'LEGIT' | 'SCAM';
    x: number;
    y: number;
    icon: string;
    name: string;
    color: string;
}

type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

const LEGIT = [
    { icon: '◎', name: 'SOL', color: 'bg-purple-500' },
    { icon: '🪙', name: 'BONK', color: 'bg-orange-400' },
    { icon: '💎', name: 'JUP', color: 'bg-cyan-400' },
    { icon: '⚡', name: 'PYTH', color: 'bg-violet-500' },
    { icon: '🎩', name: 'WIF', color: 'bg-pink-500' },
    { icon: '🌊', name: 'ORCA', color: 'bg-teal-400' },
    { icon: '🔥', name: 'BLZE', color: 'bg-orange-600' },
    { icon: '⭐', name: 'RAY', color: 'bg-blue-500' },
    { icon: '🚀', name: 'SAMO', color: 'bg-indigo-400' },
    { icon: '💫', name: 'MNGO', color: 'bg-yellow-500' },
    { icon: '🎯', name: 'STEP', color: 'bg-green-500' },
    { icon: '🌟', name: 'FIDA', color: 'bg-purple-400' },
];

const SCAM = [
    { icon: '💀', name: 'RUG', color: 'bg-red-600' },
    { icon: '🚫', name: 'SCAM', color: 'bg-gray-700' },
    { icon: '🎣', name: 'PHISH', color: 'bg-red-800' },
    { icon: '☠️', name: 'FAKE', color: 'bg-red-700' },
    { icon: '🦠', name: 'VIRUS', color: 'bg-green-800' },
    { icon: '⚠️', name: 'TRAP', color: 'bg-yellow-700' },
    { icon: '💩', name: 'SHIT', color: 'bg-amber-900' },
    { icon: '🕷️', name: 'SPIDER', color: 'bg-gray-800' },
    { icon: '🧨', name: 'BOMB', color: 'bg-red-900' },
    { icon: '👹', name: 'DEMON', color: 'bg-purple-900' },
];

const DIFFICULTY_SETTINGS = {
    EASY: {
        initialSpeed: 0.5,
        speedIncrement: 0.1,
        spawnRate: 1500,
        label: 'Easy',
        color: 'from-green-500 to-emerald-600',
        description: 'Relaxed pace for beginners',
    },
    MEDIUM: {
        initialSpeed: 0.8,
        speedIncrement: 0.15,
        spawnRate: 1000,
        label: 'Medium',
        color: 'from-yellow-500 to-orange-600',
        description: 'Balanced challenge',
    },
    HARD: {
        initialSpeed: 1.2,
        speedIncrement: 0.2,
        spawnRate: 700,
        label: 'Hard',
        color: 'from-red-500 to-pink-600',
        description: 'Fast-paced madness!',
    },
};

export const sandbox: FC = () => {
    const [gameState, setGameState] = useState<'START' | 'DIFFICULTY' | 'PLAYING' | 'PAUSED' | 'OVER'>('START');
    const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    const [level, setLevel] = useState(1);
    const [, setTick] = useState(0);

    const stateRef = useRef<'START' | 'DIFFICULTY' | 'PLAYING' | 'PAUSED' | 'OVER'>('START');
    const difficultyRef = useRef<Difficulty>('MEDIUM');
    const scoreRef = useRef(0);
    const livesRef = useRef(3);
    const levelRef = useRef(1);
    const speedRef = useRef(0.8);
    const basketX = useRef(50);
    const tokens = useRef<Token[]>([]);
    const animFrame = useRef<number>();
    const spawnTimer = useRef<NodeJS.Timeout>();
    const containerRef = useRef<HTMLDivElement>(null);

    const spawn = () => {
        if (stateRef.current !== 'PLAYING') return;
        const isLegit = Math.random() > 0.3;
        const pool = isLegit ? LEGIT : SCAM;
        const t = pool[Math.floor(Math.random() * pool.length)];
        tokens.current.push({
            id: Date.now() + Math.random(),
            type: isLegit ? 'LEGIT' : 'SCAM',
            x: Math.random() * 80 + 10,
            y: -10,
            icon: t.icon,
            name: t.name,
            color: t.color,
        });
    };

    const selectDifficulty = (diff: Difficulty) => {
        setDifficulty(diff);
        difficultyRef.current = diff;
        setGameState('DIFFICULTY');
    };

    const start = () => {
        const settings = DIFFICULTY_SETTINGS[difficultyRef.current];

        stateRef.current = 'PLAYING';
        scoreRef.current = 0;
        livesRef.current = 3;
        levelRef.current = 1;
        speedRef.current = settings.initialSpeed;
        tokens.current = [];

        setGameState('PLAYING');
        setScore(0);
        setLives(3);
        setLevel(1);

        if (spawnTimer.current) clearInterval(spawnTimer.current);
        spawnTimer.current = setInterval(spawn, settings.spawnRate);

        if (animFrame.current) cancelAnimationFrame(animFrame.current);
        animFrame.current = requestAnimationFrame(loop);
    };

    const pause = () => {
        if (stateRef.current === 'PLAYING') {
            stateRef.current = 'PAUSED';
            setGameState('PAUSED');
            if (spawnTimer.current) clearInterval(spawnTimer.current);
            if (animFrame.current) cancelAnimationFrame(animFrame.current);
        }
    };

    const resume = () => {
        if (stateRef.current === 'PAUSED') {
            stateRef.current = 'PLAYING';
            setGameState('PLAYING');
            const settings = DIFFICULTY_SETTINGS[difficultyRef.current];
            spawnTimer.current = setInterval(spawn, settings.spawnRate);
            animFrame.current = requestAnimationFrame(loop);
        }
    };

    const loop = () => {
        if (stateRef.current === 'PLAYING') {
            tokens.current.forEach(t => t.y += speedRef.current);

            const bLeft = basketX.current - 10;
            const bRight = basketX.current + 10;

            tokens.current = tokens.current.filter(t => {
                if (t.y >= 80 && t.y <= 85) {
                    if (t.x >= bLeft && t.x <= bRight) {
                        if (t.type === 'LEGIT') {
                            scoreRef.current += 10;
                            setScore(scoreRef.current);
                        } else {
                            scoreRef.current = Math.max(0, scoreRef.current - 50);
                            setScore(scoreRef.current);
                            livesRef.current -= 1;
                            setLives(livesRef.current);

                            if (livesRef.current <= 0) {
                                stateRef.current = 'OVER';
                                setGameState('OVER');
                                if (spawnTimer.current) clearInterval(spawnTimer.current);
                            }
                        }

                        const settings = DIFFICULTY_SETTINGS[difficultyRef.current];
                        const newLevel = Math.max(1, Math.floor(scoreRef.current / 100) + 1);
                        if (newLevel !== levelRef.current) {
                            levelRef.current = newLevel;
                            setLevel(newLevel);
                            speedRef.current = settings.initialSpeed + (newLevel - 1) * settings.speedIncrement;
                        }

                        return false;
                    }
                }
                return t.y <= 100;
            });

            setTick(t => t + 1);
            animFrame.current = requestAnimationFrame(loop);
        }
    };

    const handleMove = (clientX: number) => {
        if (stateRef.current !== 'PLAYING' || !containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = ((clientX - rect.left) / rect.width) * 100;
        basketX.current = Math.max(10, Math.min(90, x));
    };

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (stateRef.current === 'PLAYING') pause();
                else if (stateRef.current === 'PAUSED') resume();
            }

            if (stateRef.current !== 'PLAYING') return;
            if (e.key === 'ArrowLeft') basketX.current = Math.max(10, basketX.current - 5);
            if (e.key === 'ArrowRight') basketX.current = Math.min(90, basketX.current + 5);
        };
        window.addEventListener('keydown', handleKey);
        return () => {
            window.removeEventListener('keydown', handleKey);
            if (animFrame.current) cancelAnimationFrame(animFrame.current);
            if (spawnTimer.current) clearInterval(spawnTimer.current);
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className="relative w-full aspect-[9/16] max-h-[90vh] bg-gradient-to-b from-indigo-950 via-purple-900 to-slate-900 overflow-hidden touch-none select-none cursor-crosshair rounded-3xl shadow-2xl border-4 border-purple-500/30"
            onMouseMove={(e) => handleMove(e.clientX)}
            onTouchMove={(e) => handleMove(e.touches[0].clientX)}
        >
            {/* Animated Background - Optimized */}
            <div className="absolute inset-0 opacity-20">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500 rounded-full blur-3xl" />
            </div>

            {/* HUD - Optimized */}
            <div className="absolute top-6 left-6 z-10 bg-black/80 rounded-2xl p-4 border-2 border-purple-400/30">
                <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
                    {score} SOL
                </div>
                <div className="text-lg text-purple-300 font-bold mt-1">Level {level}</div>
                <div className="text-sm text-white/60 mt-1">Speed: {speedRef.current.toFixed(2)}x</div>
                {gameState === 'PLAYING' && (
                    <div className="text-xs text-purple-400 font-semibold mt-2 bg-purple-500/20 px-2 py-1 rounded-lg">
                        {DIFFICULTY_SETTINGS[difficulty].label}
                    </div>
                )}
            </div>

            <div className="absolute top-6 right-6 z-10 flex flex-col items-end gap-3">
                <div className="bg-black/80 rounded-2xl px-4 py-3 border-2 border-red-400/30">
                    <div className="text-2xl flex gap-1">
                        {[...Array(3)].map((_, i) => (
                            <span key={i} className={`transition-all ${i < lives ? 'scale-100 opacity-100' : 'scale-75 opacity-30 grayscale'}`}>
                                ❤️
                            </span>
                        ))}
                    </div>
                </div>
                {gameState === 'PLAYING' && (
                    <button
                        onClick={(e) => { e.stopPropagation(); pause(); }}
                        className="px-6 py-3 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-white rounded-2xl text-base font-bold transition-all border-2 border-white/20"
                    >
                        ⏸️ PAUSE
                    </button>
                )}
            </div>

            {/* Start Screen */}
            {gameState === 'START' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-black/80 to-black/60 backdrop-blur-lg z-20 p-8">
                    <div className="text-8xl mb-6 animate-bounce">🪂</div>
                    <h1 className="text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-500 to-orange-400 mb-4 text-center drop-shadow-2xl">
                        Airdrop Catcher
                    </h1>
                    <p className="text-white/80 text-xl mb-12 text-center max-w-md leading-relaxed">
                        Catch legit tokens 💎<br />Avoid scams 💀
                    </p>
                    <button
                        onClick={() => setGameState('DIFFICULTY')}
                        className="px-12 py-6 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 hover:from-purple-500 hover:via-pink-500 hover:to-orange-400 text-white rounded-3xl text-3xl font-black transition-all shadow-2xl hover:shadow-purple-500/50 hover:scale-110 active:scale-95 border-4 border-white/20"
                    >
                        Start Game 🚀
                    </button>
                </div>
            )}

            {/* Difficulty Selection */}
            {gameState === 'DIFFICULTY' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-black/80 to-black/60 backdrop-blur-lg z-20 p-6 overflow-y-auto">
                    <h2 className="text-5xl font-black text-white mb-10 drop-shadow-2xl">Choose Difficulty</h2>
                    <div className="flex flex-col gap-5 w-full max-w-md">
                        {(Object.keys(DIFFICULTY_SETTINGS) as Difficulty[]).map((diff) => {
                            const settings = DIFFICULTY_SETTINGS[diff];
                            return (
                                <button
                                    key={diff}
                                    onClick={() => { selectDifficulty(diff); start(); }}
                                    className={`px-10 py-8 bg-gradient-to-r ${settings.color} text-white rounded-3xl text-2xl font-black transition-all shadow-2xl hover:shadow-3xl hover:scale-105 active:scale-95 border-4 border-white/30`}
                                >
                                    <div className="text-3xl mb-3">{settings.label}</div>
                                    <div className="text-base font-semibold opacity-95 mb-3">{settings.description}</div>
                                    <div className="text-sm font-medium opacity-80 bg-black/20 px-4 py-2 rounded-xl">
                                        Speed: {settings.initialSpeed}x • Spawn: {settings.spawnRate}ms
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                    <button
                        onClick={() => setGameState('START')}
                        className="mt-8 px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-lg font-bold backdrop-blur-sm transition-all shadow-lg hover:scale-105 active:scale-95 border-2 border-white/30"
                    >
                        ← Back
                    </button>
                </div>
            )}

            {/* Pause Screen */}
            {gameState === 'PAUSED' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-xl z-20">
                    <div className="text-8xl mb-8">⏸️</div>
                    <h2 className="text-6xl font-black text-white mb-12 drop-shadow-2xl">PAUSED</h2>
                    <button
                        onClick={(e) => { e.stopPropagation(); resume(); }}
                        className="px-12 py-6 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white rounded-3xl text-3xl font-black transition-all shadow-2xl hover:shadow-green-500/50 hover:scale-110 active:scale-95 border-4 border-white/20"
                    >
                        Resume ▶️
                    </button>
                </div>
            )}

            {/* Game Over Screen */}
            {gameState === 'OVER' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-red-950/90 to-black/90 backdrop-blur-lg z-20 p-8">
                    <div className="text-8xl mb-6">💀</div>
                    <div className="text-6xl font-black text-red-500 mb-6 drop-shadow-2xl">Game Over!</div>
                    <div className="bg-black/40 backdrop-blur-md rounded-3xl p-8 mb-10 border-2 border-red-500/30 shadow-2xl">
                        <div className="text-5xl font-black text-white mb-4 text-center">{score} SOL</div>
                        <div className="text-2xl text-purple-300 mb-2 text-center">Level {level}</div>
                        <div className="text-base text-white/60 text-center">{DIFFICULTY_SETTINGS[difficulty].label} Mode</div>
                    </div>
                    <button
                        onClick={() => setGameState('DIFFICULTY')}
                        className="px-12 py-6 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 hover:from-purple-500 hover:via-pink-500 hover:to-orange-400 text-white rounded-3xl text-3xl font-black transition-all shadow-2xl hover:shadow-purple-500/50 hover:scale-110 active:scale-95 border-4 border-white/20"
                    >
                        Play Again 🔄
                    </button>
                </div>
            )}

            {/* Tokens - Optimized */}
            {tokens.current.map(t => (
                <div
                    key={t.id}
                    className={`absolute w-14 h-14 ${t.color} rounded-full flex flex-col items-center justify-center border-3 ${t.type === 'LEGIT' ? 'border-green-400/50' : 'border-red-500/50'}`}
                    style={{ left: `${t.x}%`, top: `${t.y}%`, transform: 'translate(-50%, -50%)' }}
                >
                    <div className="text-3xl">{t.icon}</div>
                    <div className="absolute -bottom-6 text-xs font-black text-white bg-black/80 px-2 py-1 rounded-full whitespace-nowrap border border-white/20">
                        {t.name}
                    </div>
                </div>
            ))}

            {/* Basket - Optimized */}
            <div
                className="absolute bottom-[15%] w-[22%]"
                style={{ left: `${basketX.current}%`, transform: 'translateX(-50%)' }}
            >
                <div className="relative bg-gradient-to-b from-purple-600 via-purple-700 to-indigo-800 rounded-t-3xl p-4 border-4 border-purple-400/50">
                    <div className="text-center text-5xl">🧺</div>
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-yellow-400 to-orange-500 text-xs font-black px-3 py-1.5 rounded-full border-2 border-white/30">
                        WALLET
                    </div>
                </div>
                <div className="h-3 bg-gradient-to-b from-indigo-800 to-indigo-950 rounded-b-2xl border-x-4 border-b-4 border-purple-400/50" />
            </div>
        </div>
    );
};
