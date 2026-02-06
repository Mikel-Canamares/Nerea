/**
 * ScrollVideoController - Video scroll-linked con LERP smoothing
 *
 * Controla la reproducción del video basándose en la posición de scroll del usuario,
 * pero con interpolación lineal (LERP) para crear una experiencia suave y cinematográfica.
 *
 * Concepto clave:
 * - Sin LERP: video.currentTime = scrollPosition → saltos bruscos
 * - Con LERP: currentTime se interpola suavemente → desaceleración natural
 */

class ScrollVideoController {
  constructor() {
    // Elementos DOM
    this.video = document.getElementById('scroll-video');
    this.heroSection = document.getElementById('video-hero');
    this.loadingOverlay = document.getElementById('video-loading');
    this.heroText = document.getElementById('hero-text');
    this.scrollIndicator = document.querySelector('.scroll-indicator');

    // Parámetros de LERP
    this.currentTime = 0;        // Tiempo interpolado actual del video
    this.targetTime = 0;         // Tiempo objetivo basado en scroll position
    this.lerpFactor = 0.12;      // Factor de suavizado (0.1-0.15 ideal para efecto natural)

    // Estado
    this.isVideoReady = false;
    this.rafId = null;

    this.init();
  }

  init() {
    // Verificar que todos los elementos existen
    if (!this.video || !this.heroSection) {
      console.error('ScrollVideoController: Elementos requeridos no encontrados');
      return;
    }

    // Esperar a que los metadatos del video carguen (especialmente la duración)
    this.video.addEventListener('loadedmetadata', () => {
      console.log(`Video cargado. Duración: ${this.video.duration}s`);
      this.isVideoReady = true;
      this.hideLoading();
      this.startRAF();
    });

    // Fallback timeout: ocultar loading después de 3s incluso si video no carga
    setTimeout(() => {
      if (!this.isVideoReady) {
        console.warn('Video no cargó en 3 segundos, ocultando loading...');
        this.hideLoading();
      }
    }, 3000);

    // Listener de scroll (pasivo para mejor performance)
    // Solo actualiza targetTime, no cambia el video directamente
    window.addEventListener('scroll', () => this.updateTargetTime(), { passive: true });

    // Pausar animación cuando la pestaña está oculta (ahorro de recursos)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stopRAF();
      } else if (this.isVideoReady) {
        this.startRAF();
      }
    });

    // Manejar errores de carga del video
    this.video.addEventListener('error', (e) => {
      console.error('Error cargando video:', e);
      this.showError();
    });
  }

  /**
   * Oculta el overlay de carga con transición suave
   */
  hideLoading() {
    if (this.loadingOverlay) {
      this.loadingOverlay.style.opacity = '0';
      setTimeout(() => {
        this.loadingOverlay.style.display = 'none';
      }, 500);
    }
  }

  /**
   * Muestra mensaje de error si el video no carga
   */
  showError() {
    if (this.loadingOverlay) {
      this.loadingOverlay.innerHTML = `
        <div class="text-center px-6">
          <div class="h-48 bg-primary/10 rounded-2xl mb-6 flex items-center justify-center">
            <span class="material-icons-outlined text-6xl text-primary">error_outline</span>
          </div>
          <h2 class="font-display text-3xl text-stone-800 mb-4">Tu espacio de calma</h2>
          <p class="text-stone-600">Bienvenida a SerenaMente</p>
        </div>
      `;
      this.loadingOverlay.style.opacity = '1';
      // Colapsar sección a altura normal
      this.heroSection.style.height = '100vh';
    }
  }

  /**
   * Actualiza el tiempo objetivo del video basado en la posición de scroll
   * Esta función se ejecuta en cada evento de scroll
   */
  updateTargetTime() {
    if (!this.isVideoReady) return;

    // Calcular posición de scroll relativa a la sección del video
    const heroRect = this.heroSection.getBoundingClientRect();
    const scrollStart = -heroRect.top; // Cuánto scroll desde el inicio de la sección
    const scrollEnd = this.heroSection.offsetHeight - window.innerHeight;

    // Calcular progreso de scroll (0 a 1)
    // 0 = inicio de la sección, 1 = final de la sección
    const progress = Math.max(0, Math.min(1, scrollStart / scrollEnd));

    // Mapear progreso a la duración del video
    this.targetTime = progress * this.video.duration;

    // Fade out del texto hero (desaparece en los primeros 50% de scroll)
    if (this.heroText) {
      const textOpacity = Math.max(0, 1 - (progress * 2));
      this.heroText.style.opacity = textOpacity;
    }

    // Ocultar scroll indicator después de primer scroll
    if (this.scrollIndicator && progress > 0.05) {
      this.scrollIndicator.style.opacity = '0';
    } else if (this.scrollIndicator && progress === 0) {
      this.scrollIndicator.style.opacity = '1';
    }
  }

  /**
   * Función LERP (Linear Interpolation)
   *
   * Interpola suavemente de 'start' a 'end' usando un factor
   *
   * @param {number} start - Valor inicial
   * @param {number} end - Valor final (objetivo)
   * @param {number} factor - Factor de interpolación (0-1)
   * @returns {number} - Valor interpolado
   *
   * Ejemplo: lerp(0, 100, 0.1) = 10 (se mueve 10% hacia el objetivo)
   */
  lerp(start, end, factor) {
    return start + (end - start) * factor;
  }

  /**
   * Loop de animación principal usando requestAnimationFrame
   *
   * Esta función se ejecuta ~60 veces por segundo y crea el efecto suave
   */
  animate() {
    // Interpolar currentTime hacia targetTime
    // En cada frame, nos movemos lerpFactor% más cerca del objetivo
    this.currentTime = this.lerp(this.currentTime, this.targetTime, this.lerpFactor);

    // Actualizar video.currentTime solo si hay cambio significativo
    // Esto evita actualizaciones innecesarias
    if (Math.abs(this.currentTime - this.video.currentTime) > 0.01) {
      this.video.currentTime = this.currentTime;
    }

    // Continuar el loop de animación
    this.rafId = requestAnimationFrame(() => this.animate());
  }

  /**
   * Inicia el loop de requestAnimationFrame
   */
  startRAF() {
    if (!this.rafId && this.isVideoReady) {
      console.log('Iniciando animation loop');
      this.animate();
    }
  }

  /**
   * Detiene el loop de requestAnimationFrame
   * Importante para ahorrar recursos cuando la pestaña está oculta
   */
  stopRAF() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
      console.log('Animation loop detenido');
    }
  }

  /**
   * Limpieza al destruir el controlador
   */
  destroy() {
    this.stopRAF();
    window.removeEventListener('scroll', () => this.updateTargetTime());
  }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  const videoController = new ScrollVideoController();

  // Exponer globalmente para debugging
  window.scrollVideoController = videoController;
});
