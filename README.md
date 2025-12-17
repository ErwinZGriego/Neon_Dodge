Juego Neon Dodge
Este proyecto ha sido desarrollado utilizando tecnologías web modernas estándar:

*   **Lenguaje Principal:** TypeScript (JavaScript Tipado).
*   **Motor de Renderizado:** HTML5 Canvas API (para máximo rendimiento a 60FPS).
*   **Framework UI:** React 18 (Gestión de estados: Menú, Juego, Game Over).
*   **Empaquetador:** Vite (Entorno de desarrollo rápido).
*   **Audio:** Web Audio API (Nativo del navegador).
*   **Estilos:** Tailwind CSS.

1. Concepto General
Desarrollar una experiencia interactiva web basada en el género *"Bullet Hell"* (Lluvia de balas) pero con un enfoque minimalista y abstracto.

2. Objetivos del Diseño
*   **Minimalismo:** Eliminar distracciones visuales (sprites complejos, menús pesados) para centrarse puramente en la jugabilidad y la fluidez.
*   **Accesibilidad:** Que cualquier persona pueda jugar inmediatamente sin tutoriales complejos; solo mover el ratón.
*   **Progresión:** Implementar un sistema de dificultad dinámica que aumente el desafío basándose en el rendimiento del jugador (Puntuación/Tiempo).

3. Mecánicas de Juego
*   **Control:** Seguimiento 1:1 del cursor del ratón.
*   **Enemigos:** Esferas de energía con comportamiento de persecución (homing) y trayectorias lineales.
*   **Sistema de Vidas:** El jugador cuenta con 5 oportunidades (vidas) antes de terminar la sesión.
*   **Puntuación:** Se premia la habilidad de esquivar. +1 punto por cada enemigo que sale de la pantalla sin impactar al jugador.

4. Estética y Audio
*   **Visual:** Estilo *Cyberpunk/Neon*. Fondo oscuro (pizarra) con elementos brillantes de alto contraste (Cian para el jugador, Rosa/Fucsia para enemigos). Uso de partículas para feedback visual de impactos.
*   **Sonido:** Generación de audio en tiempo real mediante **Web Audio API** (sin archivos mp3 pesados). Sintetizadores simples para crear una atmósfera retro-futurista.
Juega en linea con Github Pages: https://erwinzgriego.github.io/Neon_Dodge/ 
