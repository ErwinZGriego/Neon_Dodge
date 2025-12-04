import React, { useState } from 'react';
import GameLoop from './components/GameLoop';
import { GameState } from './types';
import { MAX_LIVES } from './constants';
import { audioService } from './services/audioService';
import { Rocket, Heart, AlertTriangle, Play, RotateCcw } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(MAX_LIVES);

  const startGame = async () => {
    await audioService.resume();
    audioService.playStart();
    setScore(0);
    setLives(MAX_LIVES);
    setGameState(GameState.PLAYING);
  };

  return (
    <div className={`relative w-full h-screen overflow-hidden font-sans text-white select-none ${gameState !== GameState.PLAYING ? 'ui-mode' : ''}`}>
      {/* Capa del Juego (El lienzo y la acción ocurren aquí) */}
      <GameLoop 
        gameState={gameState} 
        setGameState={setGameState} 
        score={score} 
        setScore={setScore}
        lives={lives}
        setLives={setLives}
      />

      {/* Capa del HUD (La interfaz flotante con puntos y vidas) */}
      {gameState === GameState.PLAYING && (
        <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start pointer-events-none">
          <div className="flex flex-col gap-2">
            <h2 className="text-4xl font-bold tracking-tighter text-cyan-400 drop-shadow-lg">
              {score.toString().padStart(4, '0')}
            </h2>
            <div className="text-sm text-cyan-200/60 uppercase tracking-widest">PUNTUACIÓN</div>
          </div>
          
          <div className="flex gap-1">
            {Array.from({ length: MAX_LIVES }).map((_, i) => (
              <Heart 
                key={i} 
                className={`w-8 h-8 transition-all duration-300 ${i < lives ? 'text-rose-500 fill-rose-500' : 'text-gray-700'}`} 
              />
            ))}
          </div>
        </div>
      )}

      {/* Pantalla de Menú Principal */}
      {gameState === GameState.MENU && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm z-10">
          <div className="max-w-md w-full text-center p-8 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl shadow-cyan-900/20">
            <div className="mb-6 flex justify-center">
              <div className="p-4 bg-cyan-500/10 rounded-full ring-1 ring-cyan-500/50">
                <Rocket className="w-16 h-16 text-cyan-400" />
              </div>
            </div>
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-400 mb-4 tracking-tight">
              NEON DODGE
            </h1>
            <p className="text-slate-400 mb-8 text-lg">
              Tu cursor es la nave. <br/>
              Evita a los enemigos. Sobrevive.
            </p>
            
            <button 
              onClick={startGame}
              className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-cyan-600 font-lg rounded-full hover:bg-cyan-500 hover:shadow-lg hover:shadow-cyan-500/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 ring-offset-slate-900"
            >
              <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
              INICIAR MISIÓN
            </button>
            
            <div className="mt-8 pt-6 border-t border-slate-700/50 text-xs text-slate-500 flex flex-col gap-2">
              <div className="flex items-center justify-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Mueve el cursor para esquivar ataques</span>
              </div>
              <div>5 Golpes = Fin del Juego • +1 Punto por esquivar</div>
            </div>
          </div>
        </div>
      )}

      {/* Pantalla de Fin del Juego (Game Over) */}
      {gameState === GameState.GAME_OVER && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-md z-20">
          <div className="text-center animate-in fade-in zoom-in duration-300">
            <h2 className="text-6xl font-black text-rose-500 mb-2 drop-shadow-[0_0_15px_rgba(244,63,94,0.5)]">
              MISIÓN FALLIDA
            </h2>
            <div className="text-2xl text-white mb-8">
              Puntuación Final: <span className="text-cyan-400 font-bold">{score}</span>
            </div>
            
            <button 
              onClick={startGame}
              className="inline-flex items-center justify-center px-8 py-3 text-lg font-bold text-white transition-all duration-200 border-2 border-white/20 rounded-full hover:bg-white hover:text-black hover:border-white"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              INTENTAR DE NUEVO
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;