/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from "react";
import { GameEngine } from "./game/GameEngine";
import { TILE_SIZE, MAP } from "./game/constants";
import { motion, AnimatePresence } from "motion/react";
import { Trophy, Heart, Play, RefreshCw, Gamepad2 } from "lucide-react";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState({
    score: 0,
    lives: 3,
    gameOver: false,
    gameWon: false,
    started: false
  });

  useEffect(() => {
    if (canvasRef.current && !gameRef.current) {
      gameRef.current = new GameEngine(canvasRef.current);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameRef.current) {
        gameRef.current.handleInput(e.key);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    let interval: number;
    if (gameState.started && !gameState.gameOver && !gameState.gameWon) {
      interval = window.setInterval(() => {
        if (gameRef.current) {
          const state = gameRef.current.getGameState();
          setGameState(prev => ({
            ...prev,
            score: state.score,
            lives: state.lives,
            gameOver: state.gameOver,
            gameWon: state.gameWon
          }));
        }
      }, 100);
    }
    return () => clearInterval(interval);
  }, [gameState.started, gameState.gameOver, gameState.gameWon]);

  const startGame = () => {
    if (gameRef.current) {
      gameRef.current.reset();
      gameRef.current.start();
      setGameState({
        score: 0,
        lives: 3,
        gameOver: false,
        gameWon: false,
        started: true
      });
    }
  };

  const restartGame = () => {
    startGame();
  };

  const width = MAP[0].length * TILE_SIZE;
  const height = MAP.length * TILE_SIZE;

  return (
    <div id="game-root" className="flex flex-col min-h-screen bg-[#0A0A1A] text-white font-sans overflow-hidden select-none">
      {/* Header Section */}
      <header className="flex items-center justify-between px-12 py-8 bg-[#111122] border-b-4 border-blue-600 shrink-0">
        <div className="flex flex-col">
          <span className="text-[10px] tracking-[0.3em] uppercase text-blue-400 font-bold mb-1">Current Session</span>
          <div className="flex items-baseline gap-3">
            <h1 className="text-4xl font-black italic tracking-tighter">PIXEL CHASE</h1>
            <span className="px-2 py-0.5 bg-yellow-400 text-black text-[10px] font-bold rounded">V1.0</span>
          </div>
        </div>
        <div className="flex gap-12">
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-blue-400">Score</p>
            <p className="text-3xl font-mono font-bold text-white">{gameState.score.toString().padStart(6, '0')}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-blue-400">High Score</p>
            <p className="text-3xl font-mono font-bold text-yellow-400">012,450</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-blue-400">Lives</p>
            <div className="flex gap-1 mt-1 justify-end">
                {[...Array(3)].map((_, i) => (
                   <div key={i} className={`w-4 h-4 bg-yellow-400 rounded-full relative overflow-hidden ${i >= gameState.lives ? 'opacity-20 backdrop-grayscale' : ''}`}>
                      <div className="absolute w-full h-full bg-[#111122] scale-125 rotate-45 translate-x-3 -translate-y-3"></div>
                   </div>
                ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Game Layout */}
      <main className="flex flex-1 p-6 gap-8 items-center justify-center bg-radial-at-t from-[#161633] to-[#0A0A1A] overflow-auto">
        
        {/* Left Sidebar: Progress (Hidden on mobile) */}
        <div className="hidden lg:flex w-56 flex-col gap-6">
          <div className="p-5 bg-[#1a1a3a] border-2 border-blue-900 rounded-xl">
            <p className="text-[10px] uppercase tracking-tighter mb-2 text-blue-300 font-bold">Power Up Status</p>
            <div className="h-4 w-full bg-blue-950 rounded-full overflow-hidden border border-blue-800">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: "65%" }}
                className="h-full bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]"
              ></motion.div>
            </div>
          </div>
          <div className="p-5 bg-[#1a1a3a] border-2 border-blue-900 rounded-xl">
            <p className="text-[10px] uppercase tracking-tighter mb-4 text-blue-300 font-bold">Collected Items</p>
            <div className="grid grid-cols-3 gap-3">
              <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center text-lg shadow-inner shadow-black/20">🍒</div>
              <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center text-lg opacity-40">🍓</div>
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-lg opacity-40">🍊</div>
            </div>
          </div>
          <div className="mt-auto p-4 bg-blue-900/20 border border-blue-800/40 rounded-lg text-[11px] text-blue-400 italic">
             "Eat all pellets to advance to level 02"
          </div>
        </div>

        {/* Maze Centerpiece */}
        <div className="relative shrink-0">
          <div className="relative bg-black border-[6px] border-blue-600 rounded-2xl shadow-[0_0_40px_rgba(37,99,235,0.2)] p-1 overflow-hidden">
            <canvas
              id="pac-canvas"
              ref={canvasRef}
              width={width}
              height={height}
              className="block max-w-full h-auto"
            />

            {/* Overlays */}
            <AnimatePresence>
              {!gameState.started && (
                <motion.div 
                  id="start-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-[#0A0A1A]/90 flex flex-col items-center justify-center p-8 text-center backdrop-blur-sm"
                >
                  <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="bg-yellow-400 p-4 rounded-full mb-6 shadow-[0_0_30px_rgba(250,204,21,0.4)]"
                  >
                    <div className="w-16 h-16 bg-[#0A0A1A] rounded-full flex items-center justify-center">
                        <div className="w-12 h-12 bg-yellow-400 rounded-full clip-path-pacman"></div>
                    </div>
                  </motion.div>
                  <h2 className="text-3xl font-black mb-2 text-yellow-400 tracking-tighter uppercase italic">Ready to Chase?</h2>
                  <p className="text-blue-300/80 mb-8 max-w-xs text-sm uppercase tracking-wide">
                    Navigate the geometric maze and avoid the pixel ghosts.
                  </p>
                  <button
                    id="start-btn"
                    onClick={startGame}
                    className="group relative px-10 py-5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black text-xl transition-all shadow-[0_6px_0_#1d4ed8] active:translate-y-1 active:shadow-[0_2px_0_#1d4ed8] uppercase italic tracking-tighter"
                  >
                    Initialize System
                  </button>
                  <div className="mt-8 flex gap-6 text-[10px] text-blue-400 font-bold tracking-widest uppercase">
                     <span>[ARROWS TO MOVE]</span>
                     <span>[W A S D]</span>
                  </div>
                </motion.div>
              )}

              {(gameState.gameOver || gameState.gameWon) && (
                <motion.div 
                  id="game-over-overlay"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute inset-0 bg-[#0A0A1A]/95 flex flex-col items-center justify-center p-8 text-center backdrop-blur-md"
                >
                  <h2 className={`text-6xl font-black mb-6 italic tracking-tighter ${gameState.gameWon ? 'text-green-400' : 'text-red-500'}`}>
                    {gameState.gameWon ? 'SYSTEM CLEAR' : 'CONNECTION LOST'}
                  </h2>
                  <div className="bg-[#111122] p-8 rounded-2xl mb-10 border-2 border-blue-900/50 shadow-inner">
                    <p className="text-blue-400 uppercase tracking-[0.3em] text-[10px] mb-2 font-bold">Final Data Score</p>
                    <p className="text-5xl font-mono text-white font-bold">{gameState.score.toString().padStart(6, '0')}</p>
                  </div>
                  <button
                    id="restart-btn"
                    onClick={restartGame}
                    className="px-10 py-5 bg-yellow-400 hover:bg-yellow-300 text-black rounded-xl font-black text-xl transition-all shadow-[0_6px_0_#ca8a04] active:translate-y-1 active:shadow-[0_2px_0_#ca8a04] flex items-center gap-3 uppercase italic tracking-tighter"
                  >
                    <RefreshCw className="w-6 h-6" /> Reboot Session
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Mobile D-Pad (Shown only on small screens) */}
          <div className="lg:hidden mt-8 grid grid-cols-3 gap-3 justify-center">
              <div></div>
              <button 
                  onMouseDown={() => gameRef.current?.handleInput("ArrowUp")}
                  onTouchStart={(e) => { e.preventDefault(); gameRef.current?.handleInput("ArrowUp"); }}
                  className="w-16 h-16 bg-[#1a1a3a] border-2 border-blue-500 rounded-xl flex items-center justify-center active:bg-blue-600 shadow-lg"
              >
                  <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[15px] border-b-blue-400"></div>
              </button>
              <div></div>
              <button 
                  onMouseDown={() => gameRef.current?.handleInput("ArrowLeft")}
                  onTouchStart={(e) => { e.preventDefault(); gameRef.current?.handleInput("ArrowLeft"); }}
                  className="w-16 h-16 bg-[#1a1a3a] border-2 border-blue-500 rounded-xl flex items-center justify-center active:bg-blue-600 shadow-lg"
              >
                  <div className="w-0 h-0 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-r-[15px] border-r-blue-400"></div>
              </button>
              <button 
                  onMouseDown={() => gameRef.current?.handleInput("ArrowDown")}
                  onTouchStart={(e) => { e.preventDefault(); gameRef.current?.handleInput("ArrowDown"); }}
                  className="w-16 h-16 bg-[#1a1a3a] border-2 border-blue-500 rounded-xl flex items-center justify-center active:bg-blue-600 shadow-lg"
              >
                  <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[15px] border-t-blue-400"></div>
              </button>
              <button 
                  onMouseDown={() => gameRef.current?.handleInput("ArrowRight")}
                  onTouchStart={(e) => { e.preventDefault(); gameRef.current?.handleInput("ArrowRight"); }}
                  className="w-16 h-16 bg-[#1a1a3a] border-2 border-blue-500 rounded-xl flex items-center justify-center active:bg-blue-600 shadow-lg"
              >
                  <div className="w-0 h-0 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-l-[15px] border-l-blue-400"></div>
              </button>
          </div>
        </div>

        {/* Right Sidebar: Controls (Hidden on mobile) */}
        <div className="hidden lg:flex w-56 flex-col items-center gap-10">
          <div className="flex flex-col items-center">
            <div className="grid grid-cols-3 gap-3">
              <div className="col-start-2 w-14 h-14 bg-[#222244] border-2 border-blue-500 rounded-lg flex items-center justify-center text-blue-400 font-bold shadow-lg">W</div>
              <div className="col-start-1 row-start-2 w-14 h-14 bg-[#222244] border-2 border-blue-500 rounded-lg flex items-center justify-center text-blue-400 font-bold shadow-lg">A</div>
              <div className="col-start-2 row-start-2 w-14 h-14 bg-blue-600 border-2 border-blue-300 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20">S</div>
              <div className="col-start-3 row-start-2 w-14 h-14 bg-[#222244] border-2 border-blue-500 rounded-lg flex items-center justify-center text-blue-400 font-bold shadow-lg">D</div>
            </div>
            <p className="mt-6 text-[10px] text-blue-400 uppercase font-bold tracking-[0.2em]">Manual Override</p>
          </div>

          <div className="w-full space-y-4">
            <button 
              onClick={() => gameRef.current?.stop()}
              className="w-full py-4 bg-[#222244] text-[11px] font-bold rounded-lg border border-blue-800 hover:bg-[#2a2a55] transition-all uppercase tracking-widest"
            >
              Pause Session
            </button>
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-red-900/30 text-[11px] font-bold rounded-lg border border-red-800/50 text-red-400 uppercase tracking-widest"
            >
              Terminate Level
            </button>
          </div>
          
          <div className="bg-[#111122] p-4 rounded-lg border border-blue-900 w-full">
             <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] text-blue-300 font-bold">LEGEND</span>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
             </div>
             <div className="space-y-2">
                <div className="flex items-center gap-3">
                   <div className="w-2 h-2 bg-white rounded-full"></div>
                   <span className="text-[10px] text-blue-400">DATA PELLET</span>
                </div>
                <div className="flex items-center gap-3">
                   <div className="w-4 h-4 border border-yellow-400 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                   </div>
                   <span className="text-[10px] text-blue-400">POWER NODE</span>
                </div>
             </div>
          </div>
        </div>
      </main>

      {/* Footer Info Bar */}
      <footer className="flex items-center justify-between px-12 py-6 bg-[#0F0F25] border-t-2 border-blue-900 shrink-0">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
            <span className="text-[10px] text-blue-300 uppercase font-black tracking-widest underline decoration-blue-600 decoration-2 underline-offset-4">Primary Link: ACTIVE</span>
          </div>
          <div className="h-6 w-px bg-blue-900"></div>
          <div className="flex items-center gap-4">
            <span className="text-[10px] text-blue-500 uppercase font-bold tracking-widest">Protocol Stmt:</span>
            <span className="text-[10px] text-white opacity-60 uppercase font-mono italic">GEOM_BAL_STABLE_V1_03</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-blue-600/60">
          <span className="text-[10px] uppercase font-black tracking-[0.4em] italic leading-none">Designed by PixelPlay Labs</span>
        </div>
      </footer>
      
      <style>{`
        .clip-path-pacman {
           clip-path: polygon(100% 0%, 100% 35%, 50% 50%, 100% 65%, 100% 100%, 0% 100%, 0% 0%);
        }
      `}</style>
    </div>
  );
}
