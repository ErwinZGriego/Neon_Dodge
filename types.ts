export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER'
}

// Coordenadas básicas 2D
export interface Point {
  x: number;
  y: number;
}

// Una entidad es cualquier cosa que se mueve (como los enemigos)
export interface Entity extends Point {
  id: string;
  vx: number; // Velocidad X
  vy: number; // Velocidad Y
  radius: number;
  color: string;
  speed: number;
}

// Partículas para las explosiones bonitas
export interface Particle extends Point {
  vx: number;
  vy: number;
  life: number; // Cuánto tiempo vive la partícula antes de desaparecer
  color: string;
  maxLife: number;
}