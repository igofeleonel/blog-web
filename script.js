/**
 * script.js — Blog Pessoal · Igor Felipe Leonel Luiz
 */

/* ============================================================
   UTILITÁRIO: Selectors
============================================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================================================
   1. DARK / LIGHT MODE
============================================================ */
(function initTheme() {
  const html = document.documentElement;
  const themeToggle = $("#themeToggle");

  const savedTheme = localStorage.getItem("theme") || "dark";
  html.setAttribute("data-theme", savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = html.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";

      html.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
    });
  }
})();

/* ============================================================
   2. MENU MOBILE
============================================================ */
(function initMobileMenu() {
  const hamburger = $("#hamburger");
  const navLinks = $("#navLinks");
  const overlay = $("#navOverlay");
  const links = $$(".nav__link", navLinks);

  if (!hamburger || !navLinks) return;

  let isOpen = false;
  let scrollY = 0;

  const openMenu = () => {
    isOpen = true;

    scrollY = window.scrollY;
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";

    navLinks.classList.add("open");
    hamburger.classList.add("open");

    hamburger.setAttribute("aria-expanded", "true");
    hamburger.setAttribute("aria-label", "Fechar menu");

    if (overlay) {
      overlay.style.display = "block";
      overlay.getBoundingClientRect();
      overlay.classList.add("visible");
    }
  };

  const closeMenu = () => {
    isOpen = false;

    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
    window.scrollTo(0, scrollY);

    navLinks.classList.remove("open");
    hamburger.classList.remove("open");

    hamburger.setAttribute("aria-expanded", "false");
    hamburger.setAttribute("aria-label", "Abrir menu");

    if (overlay) {
      overlay.classList.remove("visible");
      setTimeout(() => {
        if (!isOpen) overlay.style.display = "none";
      }, 400);
    }
  };

  const toggleMenu = () => (isOpen ? closeMenu() : openMenu());

  hamburger.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleMenu();
  });

  links.forEach((link) => link.addEventListener("click", closeMenu));

  if (overlay) overlay.addEventListener("click", closeMenu);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900 && isOpen) closeMenu();
  });
})();

/* ============================================================
   3. HEADER SCROLL
============================================================ */
(function initHeaderScroll() {
  const header = $("#header");
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 20);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

/* ============================================================
   4. CURSOR PERSONALIZADO
============================================================ */
(function initCursor() {
  if (!window.matchMedia("(pointer: fine)").matches) return;

  const cursor = $("#cursor");
  const cursorTrail = $("#cursorTrail");

  if (!cursor || !cursorTrail) return;

  let trailX = 0,
    trailY = 0;
  let mouseX = 0,
    mouseY = 0;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    cursor.style.left = mouseX + "px";
    cursor.style.top = mouseY + "px";
  });

  const animateTrail = () => {
    const lerp = 0.15;
    trailX += (mouseX - trailX) * lerp;
    trailY += (mouseY - trailY) * lerp;

    cursorTrail.style.left = trailX + "px";
    cursorTrail.style.top = trailY + "px";

    requestAnimationFrame(animateTrail);
  };

  animateTrail();

  const interactiveEls = "a, button, .tech-tag, .hobby-card, .stat-card";

  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(interactiveEls)) {
      cursor.classList.add("cursor--hover");
      cursorTrail.classList.add("cursor-trail--hover");
    }
  });

  document.addEventListener("mouseout", (e) => {
    if (e.target.closest(interactiveEls)) {
      cursor.classList.remove("cursor--hover");
      cursorTrail.classList.remove("cursor-trail--hover");
    }
  });

  document.addEventListener("mouseleave", () => {
    cursor.style.opacity = "0";
    cursorTrail.style.opacity = "0";
  });

  document.addEventListener("mouseenter", () => {
    cursor.style.opacity = "1";
    cursorTrail.style.opacity = "0.5";
  });
})();

/* ============================================================
   5. REVEAL (Intersection Observer)
============================================================ */
(function initReveal() {
  const items = $$(".reveal");
  if (!items.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px",
    },
  );

  items.forEach((item) => observer.observe(item));
})();

/* ============================================================
   6. STACK SCROLL
============================================================ */
(function initStackScroll() {
  const track = $("#stackScrollTrack");
  const list = $("#stackScrollList");

  if (!track || !list) return;

  const clone = list.cloneNode(true);
  clone.setAttribute("aria-hidden", "true");
  clone.removeAttribute("id");

  track.appendChild(clone);
})();

/* ============================================================
   7. CONTADORES
============================================================ */
(function initCounters() {
  const counters = $$(".stat-card__number[data-target]");
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute("data-target"), 10);
    const duration = 1000;
    const stepTime = 30;
    const steps = Math.floor(duration / stepTime);
    const increment = target / steps;

    let current = 0;

    const timer = setInterval(() => {
      current += increment;

      if (current >= target) {
        current = target;
        clearInterval(timer);
      }

      el.textContent = Math.floor(current);
    }, stepTime);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 },
  );

  counters.forEach((counter) => observer.observe(counter));
})();

/* ============================================================
   8. BACK TO TOP
============================================================ */
(function initBackToTop() {
  const btn = $("#backToTop");
  if (!btn) return;

  window.addEventListener(
    "scroll",
    () => {
      btn.classList.toggle("visible", window.scrollY > 400);
    },
    { passive: true },
  );

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
})();

/* ============================================================
   9. FORMULÁRIO
============================================================ */
(function initContactForm() {
  const form = $("#contactForm");
  const feedback = $("#formFeedback");
  const submitBtn = $("#submitBtn");

  if (!form || !feedback || !submitBtn) return;

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const showFeedback = (msg, type) => {
    feedback.textContent = msg;
    feedback.className = `form-feedback ${type}`;

    setTimeout(() => {
      feedback.className = "form-feedback";
      feedback.textContent = "";
    }, 5000);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    if (!name) {
      showFeedback("Informe seu nome.", "error");
      form.name.focus();
      return;
    }

    if (!email || !isValidEmail(email)) {
      showFeedback("E-mail inválido.", "error");
      form.email.focus();
      return;
    }

    if (!message || message.length < 10) {
      showFeedback("Mensagem muito curta.", "error");
      form.message.focus();
      return;
    }

    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Enviando...";
    submitBtn.disabled = true;

    setTimeout(() => {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      form.reset();

      showFeedback("Mensagem enviada!", "success");
    }, 1800);
  });
})();

/* ============================================================
   10. FOOTER YEAR
============================================================ */
(function initFooterYear() {
  const el = $("#footerYear");
  if (el) el.textContent = new Date().getFullYear();
})();

/* ============================================================
   11. SMOOTH ANCHOR
============================================================ */
(function initSmoothAnchor() {
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id === "#") return;

      const target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();

      const headerH = document.querySelector(".header")?.offsetHeight || 70;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH;

      window.scrollTo({ top, behavior: "smooth" });
    });
  });
})();
