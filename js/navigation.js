/**
 * navigation.js - Menú móvil, smooth scroll y navegación activa
 */

document.addEventListener('DOMContentLoaded', () => {
  // ============================================
  // MOBILE MENU TOGGLE
  // ============================================
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.contains('hidden');

      // Toggle visibilidad
      mobileMenu.classList.toggle('hidden');

      // Cambiar icono
      const icon = mobileMenuBtn.querySelector('.material-icons-outlined');
      if (icon) {
        icon.textContent = isHidden ? 'close' : 'menu';
      }

      // Accesibilidad: actualizar aria-expanded
      mobileMenuBtn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
    });

    // Cerrar menú móvil al hacer click en cualquier link
    const mobileLinks = mobileMenu.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        const icon = mobileMenuBtn.querySelector('.material-icons-outlined');
        if (icon) {
          icon.textContent = 'menu';
        }
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });

    // Cerrar menú móvil al hacer click fuera
    document.addEventListener('click', (e) => {
      if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
        if (!mobileMenu.classList.contains('hidden')) {
          mobileMenu.classList.add('hidden');
          const icon = mobileMenuBtn.querySelector('.material-icons-outlined');
          if (icon) {
            icon.textContent = 'menu';
          }
          mobileMenuBtn.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  // ============================================
  // SMOOTH SCROLL para anchor links
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');

      // Ignorar si es solo '#' o '#!'
      if (href === '#' || href === '#!') {
        e.preventDefault();
        return;
      }

      const target = document.querySelector(href);

      if (target) {
        e.preventDefault();

        // Smooth scroll al elemento
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });

        // Cerrar mobile menu si está abierto
        if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
          mobileMenu.classList.add('hidden');
          if (mobileMenuBtn) {
            const icon = mobileMenuBtn.querySelector('.material-icons-outlined');
            if (icon) {
              icon.textContent = 'menu';
            }
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
          }
        }

        // Actualizar URL sin reload
        if (history.pushState) {
          history.pushState(null, null, href);
        }
      }
    });
  });

  // ============================================
  // HIGHLIGHT ACTIVE NAV LINK
  // ============================================
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  document.querySelectorAll('.nav-link').forEach(link => {
    const linkHref = link.getAttribute('href');

    if (linkHref === currentPage) {
      link.classList.add('text-primary', 'font-semibold');
      link.setAttribute('aria-current', 'page');
    }
  });

  // ============================================
  // NAVBAR BACKGROUND ON SCROLL
  // (opcional: agregar fondo más sólido al hacer scroll)
  // ============================================
  const navbar = document.querySelector('nav');

  if (navbar) {
    let lastScrollY = window.scrollY;

    const handleNavbarScroll = () => {
      const currentScrollY = window.scrollY;

      // Agregar clase 'scrolled' después de 50px
      if (currentScrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }

      lastScrollY = currentScrollY;
    };

    // Throttle scroll event para mejor performance
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleNavbarScroll();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // ============================================
  // KEYBOARD NAVIGATION (accesibilidad)
  // ============================================
  // ESC para cerrar mobile menu
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu && !mobileMenu.classList.contains('hidden')) {
      mobileMenu.classList.add('hidden');
      if (mobileMenuBtn) {
        const icon = mobileMenuBtn.querySelector('.material-icons-outlined');
        if (icon) {
          icon.textContent = 'menu';
        }
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileMenuBtn.focus(); // Devolver foco al botón
      }
    }
  });
});
