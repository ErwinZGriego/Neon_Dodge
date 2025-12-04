class AudioService {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  constructor() {
    try {
      this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.context.createGain();
      this.masterGain.connect(this.context.destination);
      this.masterGain.gain.value = 0.3; // Mantenemos el volumen bajito para no aturdir
    } catch (e) {
      console.error('El navegador no soporta Web Audio API :(', e);
    }
  }

  public async resume() {
    // A veces los navegadores pausan el audio hasta que el usuario interactúa
    if (this.context?.state === 'suspended') {
      await this.context.resume();
    }
  }

  // Pequeña función auxiliar para generar un tono simple
  private playTone(freq: number, type: OscillatorType, duration: number) {
    if (!this.context || !this.masterGain) return;

    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.context.currentTime);

    // Hacemos que el sonido se desvanezca suavemente
    gain.gain.setValueAtTime(0.5, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.context.currentTime + duration);
  }

  public playHit() {
    // Un sonido crujiente y grave para indicar dolor
    this.playTone(100, 'sawtooth', 0.2);
    this.playTone(50, 'square', 0.2);
  }

  public playScore() {
    // Un "ping" agudo y limpio para celebrar
    this.playTone(880, 'sine', 0.1);
  }

  public playStart() {
    // Un arpegio ascendente para empezar con energía
    this.playTone(440, 'sine', 0.1);
    setTimeout(() => this.playTone(554, 'sine', 0.1), 100);
    setTimeout(() => this.playTone(659, 'sine', 0.2), 200);
  }

  public playGameOver() {
    // Una melodía triste y descendente... wah wah wah
    this.playTone(300, 'sawtooth', 0.3);
    setTimeout(() => this.playTone(200, 'sawtooth', 0.3), 200);
    setTimeout(() => this.playTone(100, 'sawtooth', 0.5), 400);
  }
}

export const audioService = new AudioService();