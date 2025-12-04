export const CANVAS_WIDTH = window.innerWidth;
export const CANVAS_HEIGHT = window.innerHeight;

export const PLAYER_RADIUS = 12;
export const PLAYER_COLOR = '#38bdf8'; // Azul cielo (Sky 400)
export const PLAYER_HIT_COLOR = '#ef4444'; // Rojo cuando nos pegan (Red 500)

export const ENEMY_RADIUS_MIN = 8;
export const ENEMY_RADIUS_MAX = 15;
export const ENEMY_BASE_SPEED = 1.0;
export const ENEMY_SPAWN_RATE_MS = 800; // Al principio sale uno cada 800ms

export const MAX_LIVES = 5;

// Frecuencias de audio (Hz) para generar los sonidos
export const AUDIO_FREQ_HIT = 150;
export const AUDIO_FREQ_SCORE = 800;
export const AUDIO_FREQ_START = 440;
export const AUDIO_FREQ_GAMEOVER = 100;