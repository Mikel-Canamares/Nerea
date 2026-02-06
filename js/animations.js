/**
 * animations.js - Reveal on scroll animations usando Intersection Observer
 *
 * Aplica animaciones de aparición suave a elementos con clase .reveal-on-scroll
 */

document.addEventListener('DOMContentLoaded', () => {
  // ============================================
  // INTERSECTION OBSERVER para reveal animations
  // ============================================

  const observerOptions = {
    // rootMargin: desplazamiento desde el viewport para activar la animación
    // Negativo abajo (-80px) = elemento debe estar 80px dentro del viewport
    rootMargin: '0px 0px -80px 0px',

    // threshold: porcentaje de visibilidad necesario para activar (0.08 = 8%)
    threshold: 0.08
  };

  // Callback que se ejecuta cuando un elemento entra/sale del viewport
  const observerCallback = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Elemento es visible, agregar clase que activa la animación
        entry.target.classList.add('reveal-visible');

        // Opcional: dejar de observar el elemento después de animarlo
        // (comentado para permitir re-animación al scroll de vuelta)
        // observer.unobserve(entry.target);
      }
    });
  };

  // Crear observer
  const observer = new IntersectionObserver(observerCallback, observerOptions);

  // Observar todos los elementos con clase .reveal-on-scroll
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  revealElements.forEach((el, index) => {
    // Agregar delay escalonado para efecto stagger (opcional)
    // Cada elemento tiene un delay de 70ms para efecto elegante
    if (!el.style.transitionDelay) {
      el.style.transitionDelay = `${index * 70}ms`;
    }

    observer.observe(el);
  });

  // ============================================
  // STAGGER ANIMATIONS para grupos de elementos
  // ============================================

  // Para elementos con atributo data-stagger
  const staggerGroups = document.querySelectorAll('[data-stagger]');

  staggerGroups.forEach(group => {
    const children = group.querySelectorAll('.reveal-on-scroll');
    const staggerDelay = parseInt(group.getAttribute('data-stagger')) || 100;

    children.forEach((child, index) => {
      child.style.transitionDelay = `${index * staggerDelay}ms`;
    });
  });

  // ============================================
  // ANIMACIÓN DE CONTADORES (opcional)
  // Para elementos con clase .counter
  // ============================================

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        const target = parseInt(counter.getAttribute('data-target')) || 0;
        const duration = parseInt(counter.getAttribute('data-duration')) || 2000;

        animateCounter(counter, 0, target, duration);
        counterObserver.unobserve(counter);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.counter').forEach(counter => {
    counterObserver.observe(counter);
  });

  // ============================================
  // PARALLAX SCROLL (opcional)
  // Para elementos con clase .parallax
  // ============================================

  const parallaxElements = document.querySelectorAll('.parallax');

  if (parallaxElements.length > 0) {
    let ticking = false;

    const handleParallax = () => {
      parallaxElements.forEach(el => {
        const speed = parseFloat(el.getAttribute('data-speed')) || 0.5;
        const rect = el.getBoundingClientRect();
        const scrolled = window.scrollY;

        // Calcular offset parallax
        const yPos = -(rect.top + scrolled) * speed;

        el.style.transform = `translateY(${yPos}px)`;
      });
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleParallax();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // ============================================
  // FADE-IN ANIMATIONS al cargar página
  // ============================================

  // Elementos que deben aparecer inmediatamente al cargar
  const fadeInElements = document.querySelectorAll('.fade-in-up');

  fadeInElements.forEach((el, index) => {
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, index * 100);
  });
});

/**
 * Anima un contador desde un valor inicial a un valor final
 */
function animateCounter(element, start, end, duration) {
  const startTime = performance.now();
  const range = end - start;

  const updateCounter = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Easing function (ease-out cubic)
    const easeOut = 1 - Math.pow(1 - progress, 3);

    const current = Math.floor(start + (range * easeOut));
    element.textContent = current.toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(updateCounter);
    } else {
      element.textContent = end.toLocaleString();
    }
  };

  requestAnimationFrame(updateCounter);
}

/**
 * Helper: detectar si usuario prefiere reducir movimiento (accesibilidad)
 */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion) {
  // Deshabilitar animaciones complejas si el usuario lo prefiere
  document.documentElement.style.setProperty('--animation-duration', '0ms');
}
