// Accessible Navigation, Scroll Reveal, and Interactive Handlers

// ==========================================================================
// Mobile Navigation Controller
// ==========================================================================

function initMobileNavigation() {
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (!menuToggle || !navMenu) return;

  function closeMenu() {
    navMenu.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  function toggleMenu() {
    const isOpen = navMenu.classList.contains('is-open');
    if (isOpen) {
      closeMenu();
    } else {
      navMenu.classList.add('is-open');
      menuToggle.setAttribute('aria-expanded', 'true');
    }
  }

  menuToggle.addEventListener('click', toggleMenu);

  // Close menu when clicking any nav link
  navMenu.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
      closeMenu();
      menuToggle.focus();
    }
  });

  // Close when clicking outside
  document.addEventListener('click', (event) => {
    const isClickInside = menuToggle.contains(event.target) || navMenu.contains(event.target);
    if (!isClickInside && navMenu.classList.contains('is-open')) {
      closeMenu();
    }
  });
}

// ==========================================================================
// Placeholder CV Notification
// ==========================================================================

let toastTimeout = null;

function showToast(message) {
  let toast = document.getElementById('toast-notice');
  if (!toast) {
    toast = document.createElement('aside');
    toast.id = 'toast-notice';
    toast.className = 'toast-notice';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add('is-visible');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 4000);
}

function initCVButton() {
  const cvBtn = document.getElementById('cv-placeholder-btn');
  if (!cvBtn) return;

  cvBtn.addEventListener('click', () => {
    showToast('CV placeholder: A downloadable resume will be uploaded here once ready.');
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Notice: Message submission is currently inactive. No backend service is connected.');
  });
}

// ==========================================================================
// Scroll Reveal Animations (Respects prefers-reduced-motion)
// ==========================================================================

function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if (!revealElements.length) return;

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealAll = () => {
    revealElements.forEach((el) => el.classList.add('is-revealed'));
  };

  if (motionQuery.matches || !('IntersectionObserver' in window)) {
    revealAll();
    return;
  }

  document.documentElement.classList.add('js-reveal-ready');

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  revealElements.forEach((el) => observer.observe(el));

  motionQuery.addEventListener('change', (e) => {
    if (e.matches) {
      observer.disconnect();
      revealAll();
    }
  });
}

function initStickyHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const updateHeader = () => {
    if (window.scrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

// ==========================================================================
// Application Bootstrap
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  // Initialize navigation, interactive handlers & scroll animations
  initStickyHeader();
  initMobileNavigation();
  initCVButton();
  initContactForm();
  initScrollReveal();

  // Lazy-load 3D depth-sculpted portrait backdrop
  const heroCanvas = document.getElementById('hero-3d-canvas');
  if (heroCanvas) {
    import('./modules/hero-3d-portrait.js')
      .then(({ initHero3DPortrait }) => {
        initHero3DPortrait();
      })
      .catch((err) => {
        console.info('3D portrait backdrop skipped or unsupported:', err);
      });
  }

  console.log('Portfolio initialized: 3D Sculpted Portrait Hero, Scroll-Reveal Sections, and Navigation ready.');
});
