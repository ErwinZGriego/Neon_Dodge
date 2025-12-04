import React, { useEffect, useRef, useCallback } from 'react';
import { GameState, Entity, Particle } from '../types';
import { 
  PLAYER_RADIUS, 
  PLAYER_COLOR, 
  PLAYER_HIT_COLOR, 
  ENEMY_RADIUS_MIN, 
  ENEMY_RADIUS_MAX, 
  ENEMY_BASE_SPEED,
  MAX_LIVES
} from '../constants';
import { audioService } from '../services/audioService';

interface GameLoopProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  score: number;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  lives: number;
  setLives: React.Dispatch<React.SetStateAction<number>>;
}

const GameLoop: React.FC<GameLoopProps> = ({ 
  gameState, 
  setGameState, 
  score,
  setScore, 
  setLives 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const playerRef = useRef<{ x: number; y: number }>({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const scoreRef = useRef<number>(0);
  
  // Usamos "refs" para las entidades del juego para que React no se vuelva loco renderizando a cada frame.
  // Si usaramos useState aquí, el juego iría lentísimo.
  const enemiesRef = useRef<Entity[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const lastSpawnTime = useRef<number>(0);
  const isInvulnerable = useRef<boolean>(false);

  // Mantenemos una copia de la puntuación sincronizada para el bucle de animación
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  // Ayudita para sacar números aleatorios entre dos valores
  const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;

  // ¡Bum! Creamos partículas cuando algo explota
  const createExplosion = (x: number, y: number, color: string) => {
    for (let i = 0; i < 8; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 8, // Velocidad aleatoria en X
        vy: (Math.random() - 0.5) * 8, // Velocidad aleatoria en Y
        life: 1.0,
        maxLife: 1.0,
        color
      });
    }
  };

  // Aquí espiamos al ratón para saber dónde mover la nave
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      playerRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Si cambian el tamaño de la ventana, ajustamos el lienzo para que no se deforme
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- El corazón del juego: El bucle de animación ---
  const animate = useCallback((time: number) => {
    if (gameState !== GameState.PLAYING) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentScore = scoreRef.current;

    // Limpiamos la pantalla pero dejando un rastro suave (trail) para dar sensación de velocidad
    ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 1. CEREBRO DE LA DIFICULTAD
    // Aquí decidimos qué tan difícil ponerle las cosas al jugador.
    
    // Calculamos la "Etapa" actual. Esto determina cuándo sube la dificultad.
    // Etapa 0: 0-4 pts, Etapa 1: 5-14 pts, etc.
    const currentStage = Math.floor((Math.sqrt(1 + 1.6 * currentScore) - 1) / 2);

    // Hacemos que los enemigos sean más rápidos en cada etapa (aprox un 7% más)
    const speedMultiplier = 1 + (currentStage * 0.07);

    // Frecuencia de aparición:
    // Empezamos rápido (1100ms) para no aburrir.
    // Vamos reduciendo el tiempo suavemente (10ms por punto) hasta un límite de locura de 250ms.
    const baseSpawnRate = 1100;
    const spawnRate = Math.max(250, baseSpawnRate - (currentScore * 10));

    // ¿Cuántas bolas lanzamos a la vez?
    // Mantenemos 1 sola bola al principio para calentar.
    // A partir de la Etapa 4 (50 puntos), empezamos a lanzar 2.
    // Mucho más tarde, lanzamos 3.
    const ballsToSpawn = 1 + Math.floor(currentStage / 4);

    if (time - lastSpawnTime.current > spawnRate) {
      for (let b = 0; b < ballsToSpawn; b++) {
        const radius = randomRange(ENEMY_RADIUS_MIN, ENEMY_RADIUS_MAX);
        let x, y;
        
        // Decidimos si sale de arriba/abajo o de los lados
        if (Math.random() < 0.5) {
          x = Math.random() < 0.5 ? -radius : canvas.width + radius;
          y = Math.random() * canvas.height;
        } else {
          x = Math.random() * canvas.width;
          y = Math.random() < 0.5 ? -radius : canvas.height + radius;
        }

        // Calculamos el ángulo para que la bola vaya directo a la yugular (al jugador)
        const angle = Math.atan2(playerRef.current.y - y, playerRef.current.x - x);
        const speed = ENEMY_BASE_SPEED * speedMultiplier;
        
        enemiesRef.current.push({
          id: Math.random().toString(36).substr(2, 9),
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius,
          color: `hsl(${Math.random() * 60 + 300}, 100%, 70%)`, // Tonos rosas y púrpuras neón
          speed
        });
      }
      lastSpawnTime.current = time;
    }

    // 2. MOVER Y PINTAR A LOS MALOS
    for (let i = enemiesRef.current.length - 1; i >= 0; i--) {
      const enemy = enemiesRef.current[i];
      enemy.x += enemy.vx;
      enemy.y += enemy.vy;

      // Dibujamos al enemigo
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
      ctx.fillStyle = enemy.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = enemy.color;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Detectar colisión con el jugador
      const dx = playerRef.current.x - enemy.x;
      const dy = playerRef.current.y - enemy.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < PLAYER_RADIUS + enemy.radius) {
        // ¡NOS DIERON!
        if (!isInvulnerable.current) {
          createExplosion(playerRef.current.x, playerRef.current.y, PLAYER_HIT_COLOR);
          enemiesRef.current.splice(i, 1); // Quitamos la bola que nos pegó
          setLives(prev => {
            const newLives = prev - 1;
            if (newLives <= 0) {
              setGameState(GameState.GAME_OVER);
              audioService.playGameOver();
            } else {
              audioService.playHit();
              // Nos damos un respiro de invencibilidad
              isInvulnerable.current = true;
              setTimeout(() => isInvulnerable.current = false, 1000);
            }
            return newLives;
          });
        }
        continue;
      }

      // Si la bola se sale de la pantalla, sumamos punto y la borramos
      const isOffScreen = 
        enemy.x < -50 || 
        enemy.x > canvas.width + 50 || 
        enemy.y < -50 || 
        enemy.y > canvas.height + 50;
      
      if (isOffScreen) {
        enemiesRef.current.splice(i, 1);
        setScore(s => s + 1);
      }
    }

    // 3. MOVER Y PINTAR PARTÍCULAS (EXPLOSIONES)
    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const p = particlesRef.current[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.05; // Se desvanecen poco a poco

      if (p.life <= 0) {
        particlesRef.current.splice(i, 1);
      } else {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }
    }

    // 4. PINTAR NUESTRA NAVE (EL JUGADOR)
    ctx.beginPath();
    ctx.arc(playerRef.current.x, playerRef.current.y, PLAYER_RADIUS, 0, Math.PI * 2);
    // Si somos invencibles parpadeamos en blanco
    ctx.fillStyle = isInvulnerable.current ? '#ffffff' : PLAYER_COLOR;
    ctx.shadowBlur = 15;
    ctx.shadowColor = isInvulnerable.current ? '#ffffff' : PLAYER_COLOR;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Pintar la cabina de la nave (un puntito blanco en el centro)
    ctx.beginPath();
    ctx.arc(playerRef.current.x, playerRef.current.y, PLAYER_RADIUS * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();

    requestRef.current = requestAnimationFrame(animate);
  }, [gameState, setGameState, setScore, setLives]);

  // Arrancar el bucle cuando empieza el juego
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      // Reiniciamos todo para empezar limpio
      enemiesRef.current = [];
      particlesRef.current = [];
      lastSpawnTime.current = 0;
      isInvulnerable.current = false;
      
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, animate]);

  return <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />;
};

export default GameLoop;