/**
 * script.js — Blog Pessoal · Igor Felipe Leonel Luiz
 * Descrição: Funcionalidades interativas do portfólio
 *
 * Módulos:
 *  1. Dark / Light Mode (com localStorage)
 *  2. Menu Mobile (hambúrguer)
 *  3. Header ao scroll (efeito vidro)
 *  4. Cursor personalizado
 *  5. Animações de entrada (Intersection Observer)
 *  6. Barras de habilidades animadas
 *  7. Contador de estatísticas
 *  8. Botão voltar ao topo
 *  9. Formulário de contato (feedback)
 * 10. Ano no footer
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

  // Lê preferência salva; se não houver, usa 'dark' como padrão
  const savedTheme = localStorage.getItem("theme") || "dark";
  html.setAttribute("data-theme", savedTheme);

  themeToggle.addEventListener("click", () => {
    const current = html.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";

    html.setAttribute("data-theme", next);
    localStorage.setItem("theme", next); // Persiste a preferência
  });
})();

/* ============================================================
   2. MENU MOBILE (hambúrguer) — com overlay e travamento de scroll
   ============================================================ */
(function initMobileMenu() {
  const hamburger = $("#hamburger");
  const navLinks = $("#navLinks");
  const overlay = $("#navOverlay");
  const links = $$(".nav__link", navLinks);

  if (!hamburger || !navLinks) return;

  let isOpen = false;

  const openMenu = () => {
    isOpen = true;
    navLinks.classList.add("open");
    hamburger.classList.add("open");
    hamburger.setAttribute("aria-expanded", "true");
    hamburger.setAttribute("aria-label", "Fechar menu");
    document.body.style.overflow = "hidden";

    if (overlay) {
      overlay.style.display = "block";
      // Força reflow para a transição funcionar
      overlay.getBoundingClientRect();
      overlay.classList.add("visible");
    }
  };

  const closeMenu = () => {
    isOpen = false;
    navLinks.classList.remove("open");
    hamburger.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
    hamburger.setAttribute("aria-label", "Abrir menu");
    document.body.style.overflow = "";

    if (overlay) {
      overlay.classList.remove("visible");
      // Esconde depois da transição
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

  // Fecha ao clicar em um link
  links.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  // Fecha ao clicar no overlay
  if (overlay) {
    overlay.addEventListener("click", closeMenu);
  }

  // Fecha com ESC
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) closeMenu();
  });

  // Fecha ao redimensionar para desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900 && isOpen) closeMenu();
  });
})();

/* ============================================================
   3. HEADER SCROLL (efeito glassmorphism)
   ============================================================ */
(function initHeaderScroll() {
  const header = $("#header");

  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 20);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); // Avalia estado inicial
})();

/* ============================================================
   4. CURSOR PERSONALIZADO
   ============================================================ */
(function initCursor() {
  // Só ativa em dispositivos com mouse (pointer: fine)
  if (!window.matchMedia("(pointer: fine)").matches) return;

  const cursor = $("#cursor");
  const cursorTrail = $("#cursorTrail");

  // Posição suavizada para o trail
  let trailX = 0,
    trailY = 0;
  let mouseX = 0,
    mouseY = 0;
  let animId;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    // Cursor ponteiro move junto imediatamente
    cursor.style.left = mouseX + "px";
    cursor.style.top = mouseY + "px";
  });

  // Trail com lerp (interpolação suave)
  const animateTrail = () => {
    const lerp = 0.15;
    trailX += (mouseX - trailX) * lerp;
    trailY += (mouseY - trailY) * lerp;
    cursorTrail.style.left = trailX + "px";
    cursorTrail.style.top = trailY + "px";
    animId = requestAnimationFrame(animateTrail);
  };

  animateTrail();

  // Efeito hover em links e botões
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

  // Esconde cursor ao sair da janela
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
   5. ANIMAÇÕES DE ENTRADA (Intersection Observer)
   ============================================================ */
(function initReveal() {
  const items = $$(".reveal");

  if (!items.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target); // Anima só uma vez
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
  );

  items.forEach((item) => observer.observe(item));
})();

/* ============================================================
   6. STACK SCROLL INFINITO — clone para loop contínuo
   ============================================================ */
(function initStackScroll() {
  const track = $("#stackScrollTrack");
  const list = $("#stackScrollList");

  if (!track || !list) return;

  /*
   * Clonamos a lista original e anexamos logo após ela na trilha.
   * Com isso a animação CSS (translateX -50%) cria o loop perfeito:
   * quando a primeira lista sai pela esquerda, a clonada já está
   * em posição — e o ciclo recomeça de forma imperceptível.
   */
  const clone = list.cloneNode(true);
  clone.setAttribute("aria-hidden", "true"); // Oculta clone de leitores de tela
  clone.removeAttribute("id");
  track.appendChild(clone);
})();

/* ============================================================
   7. CONTADOR DE ESTATÍSTICAS
   ============================================================ */
(function initCounters() {
  const counters = $$(".stat-card__number[data-target]");

  if (!counters.length) return;

  /**
   * Anima o número de 0 até o target em ~1 segundo
   * @param {HTMLElement} el
   */
  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute("data-target"), 10);
    const duration = 1000; // ms
    const stepTime = 30; // ms por frame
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
   8. BOTÃO VOLTAR AO TOPO
   ============================================================ */
(function initBackToTop() {
  const btn = $("#backToTop");

  if (!btn) return;

  // Mostra / esconde o botão conforme o scroll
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
   9. FORMULÁRIO DE CONTATO
   ============================================================ */
(function initContactForm() {
  const form = $("#contactForm");
  const feedback = $("#formFeedback");
  const submitBtn = $("#submitBtn");

  if (!form) return;

  /**
   * Valida e-mail com regex simples
   * @param {string} email
   * @returns {boolean}
   */
  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  /**
   * Mostra mensagem de feedback
   * @param {string} msg
   * @param {'success'|'error'} type
   */
  const showFeedback = (msg, type) => {
    feedback.textContent = msg;
    feedback.className = `form-feedback ${type}`;

    // Esconde automaticamente após 5 segundos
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

    // Validações
    if (!name) {
      showFeedback("Por favor, informe seu nome.", "error");
      form.name.focus();
      return;
    }

    if (!email || !isValidEmail(email)) {
      showFeedback("Por favor, informe um e-mail válido.", "error");
      form.email.focus();
      return;
    }

    if (!message || message.length < 10) {
      showFeedback("A mensagem deve ter pelo menos 10 caracteres.", "error");
      form.message.focus();
      return;
    }

    // Simula envio (loading state)
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Enviando…";
    submitBtn.disabled = true;

    setTimeout(() => {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      form.reset();
      showFeedback(
        "✅ Mensagem enviada com sucesso! Em breve entrarei em contato.",
        "success",
      );
    }, 1800);
  });
})();

/* ============================================================
   10. ANO DINÂMICO NO FOOTER
   ============================================================ */
(function initFooterYear() {
  const el = $("#footerYear");
  if (el) el.textContent = new Date().getFullYear();
})();

/* ============================================================
   BÔNUS: Scroll suave para links âncora (#)
   (complementa o scroll-behavior: smooth do CSS)
   ============================================================ */
(function initSmoothAnchor() {
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id === "#") return;

      const target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();

      // Desconta a altura do header fixo
      const headerH = document.querySelector(".header")?.offsetHeight || 70;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH;

      window.scrollTo({ top, behavior: "smooth" });
    });
  });
})();
