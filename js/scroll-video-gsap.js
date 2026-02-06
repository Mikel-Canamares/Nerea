/**
 * scroll-video-gsap.js - Video scroll-linked usando GSAP ScrollTrigger
 *
 * Video que avanza/retrocede con el scroll de forma fluida y orgánica,
 * permanece fijo solo durante la sección hero y desaparece al salir.
 *
 * Basado en las mejores prácticas de GSAP ScrollTrigger:
 * https://gsap.com/docs/v3/Plugins/ScrollTrigger/
 */

document.addEventListener('DOMContentLoaded', function() {

    // Registrar plugin
    gsap.registerPlugin(ScrollTrigger);

    // ============================================
    // CONFIGURACIÓN GLOBAL DE GSAP para máxima fluidez
    // ============================================

    // Desactivar autoKillThreshold para prevenir que GSAP mate animaciones
    gsap.config({
        autoKillThreshold: 0,
        force3D: true // Forzar aceleración GPU en todas las animaciones
    });

    // Configuración de ScrollTrigger para mejor performance
    ScrollTrigger.config({
        // Usar RAF nativo del navegador
        syncInterval: 0,
        // Limitar la frecuencia de actualización para mejor performance
        // 0 = sin límite, usar RAF nativo
        limitCallbacks: false
    });

    // ============================================
    // LENIS SMOOTH SCROLL (scroll ultra fluido)
    // ============================================

    let lenis;

    // Solo inicializar Lenis si está disponible
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.2,          // Duración del smooth scroll
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Easing suave
            direction: 'vertical',  // Solo vertical
            gestureDirection: 'vertical',
            smooth: true,
            mouseMultiplier: 1,     // Sensibilidad del mouse
            smoothTouch: false,     // Desactivar en touch (mejor performance móvil)
            touchMultiplier: 2,
            infinite: false,
        });

        // Integrar Lenis con GSAP ScrollTrigger
        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);

        console.log('✅ Lenis Smooth Scroll activado');
    } else {
        console.warn('⚠️ Lenis no disponible, usando scroll nativo');
    }

    // Elementos del DOM
    const video = document.getElementById('scroll-video');
    const videoSection = document.getElementById('video-hero');
    const loadingOverlay = document.getElementById('video-loading');
    const heroText = document.getElementById('hero-text');
    const scrollIndicator = document.getElementById('scroll-indicator');
    const videoContainer = document.getElementById('video-container');

    if (!video || !videoSection) {
        console.error('Video elements not found');
        return;
    }

    /**
     * Detectar dispositivos táctiles
     */
    function isTouchDevice() {
        return (
            'ontouchstart' in window ||
            navigator.maxTouchPoints > 0 ||
            navigator.msMaxTouchPoints > 0
        );
    }

    /**
     * Ocultar loading overlay
     */
    function hideLoading() {
        if (loadingOverlay) {
            loadingOverlay.style.opacity = '0';
            setTimeout(() => {
                loadingOverlay.style.display = 'none';
            }, 500);
        }
    }

    /**
     * Mostrar error si el video falla
     */
    function showError() {
        if (loadingOverlay) {
            loadingOverlay.innerHTML = `
                <div class="text-center px-6">
                    <div class="w-64 h-64 bg-primary/10 rounded-2xl mb-6 flex items-center justify-center mx-auto">
                        <span class="material-icons-outlined text-6xl text-primary">error_outline</span>
                    </div>
                    <h2 class="font-display text-3xl text-stone-800 mb-4">Tu espacio de calma</h2>
                    <p class="text-stone-600">Bienvenida a SerenaMente</p>
                </div>
            `;
            loadingOverlay.style.opacity = '1';
        }
        videoSection.style.height = '100vh';
    }

    /**
     * Configurar ScrollTrigger cuando el video esté listo
     */
    video.onloadedmetadata = function() {
        console.log(`✅ Video cargado. Duración: ${video.duration.toFixed(2)}s`);

        hideLoading();

        // Fix para dispositivos táctiles: play y pause para inicializar
        if (isTouchDevice()) {
            video.play().then(() => {
                video.pause();
            }).catch(e => console.log('Touch device init:', e));
        }

        // ============================================
        // CONFIGURACIÓN PRINCIPAL DE SCROLLTRIGGER
        // ============================================

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: videoSection,

                // Pin el contenedor del video para que se quede fijo durante el scroll
                pin: videoContainer,

                // Start: cuando el top de la sección toca el top del viewport
                start: 'top top',

                // End: cuando el bottom de la sección sale del viewport
                // La sección tiene height: 300vh, así que hay espacio para scrollear
                end: 'bottom bottom',

                // Scrub TRUE = vinculación directa sin delay para máxima fluidez
                // Si prefieres suavizado, usa un número pequeño: 0.1
                scrub: true,

                // NO agregar spacing extra (el section ya tiene 300vh)
                pinSpacing: false,

                // Descomentar para debug (ver markers)
                // markers: true,

                // Invalidar cache para forzar recalculo en cada frame
                invalidateOnRefresh: true,

                // Callbacks para controlar la visibilidad
                onUpdate: (self) => {
                    const progress = self.progress;

                    // Fade out del texto hero (desaparece en el primer 50% del scroll)
                    if (heroText) {
                        const textOpacity = Math.max(0, 1 - (progress * 2));
                        heroText.style.opacity = textOpacity;
                    }

                    // Fade out del scroll indicator
                    if (scrollIndicator) {
                        scrollIndicator.style.opacity = progress > 0.05 ? 0 : 1;
                    }
                },

                // Cuando se sale de la sección, ocultar el video container
                onLeave: () => {
                    gsap.to(videoContainer, {
                        opacity: 0,
                        duration: 0.3,
                        onComplete: () => {
                            videoContainer.style.visibility = 'hidden';
                        }
                    });
                },

                // Cuando se vuelve a entrar (scroll hacia arriba)
                onEnterBack: () => {
                    videoContainer.style.visibility = 'visible';
                    gsap.to(videoContainer, {
                        opacity: 1,
                        duration: 0.3
                    });
                }
            }
        });

        // Animar el currentTime del video
        // ease: 'none' es crucial para movimiento lineal y preciso
        tl.to(video, {
            currentTime: video.duration,
            duration: 1,
            ease: 'none'
        });

        // Forzar que el navegador use RAF para scroll suave
        ScrollTrigger.normalizeScroll(true);

        console.log('✅ GSAP ScrollTrigger configurado correctamente');
        console.log(`📊 Sección: ${videoSection.offsetHeight}px de altura`);
    };

    /**
     * Manejo de errores
     */
    video.onerror = function(e) {
        console.error('❌ Error cargando video:', e);
        showError();
    };

    /**
     * Fallback timeout
     */
    setTimeout(() => {
        if (loadingOverlay && loadingOverlay.style.display !== 'none') {
            console.warn('⚠️ Video no cargó en 5 segundos');
            hideLoading();
        }
    }, 5000);

    /**
     * Pausar ScrollTrigger cuando la pestaña está oculta (optimización)
     */
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            ScrollTrigger.getAll().forEach(st => st.disable());
        } else {
            ScrollTrigger.getAll().forEach(st => st.enable());
        }
    });

    /**
     * Refrescar ScrollTrigger en resize (importante para responsive)
     */
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            ScrollTrigger.refresh();
        }, 250);
    });

    /**
     * Limpieza al salir (SPA)
     */
    window.addEventListener('beforeunload', () => {
        ScrollTrigger.getAll().forEach(st => st.kill());
    });
});
