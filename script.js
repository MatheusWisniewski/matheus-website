(() => {
  "use strict";

  const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let prefersReduced = mqReduced.matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Year ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Nav: scroll state, mobile menu, active link ---------- */
  const nav = $("#nav");
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  const mainEl = $("main");
  const footerEl = $("footer");

  const setMenu = (open) => {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (mainEl) mainEl.inert = open;
    if (footerEl) footerEl.inert = open;
  };
  toggle.addEventListener("click", () => setMenu(!links.classList.contains("open")));
  $$("a", links).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && links.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });
  window.matchMedia("(min-width: 921px)").addEventListener("change", (e) => {
    if (e.matches && links.classList.contains("open")) setMenu(false);
  });

  const sections = $$("main section[id]");
  const navMap = new Map($$("a[href^='#']", links).map((a) => [a.getAttribute("href").slice(1), a]));
  const activeObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          navMap.forEach((a) => a.classList.remove("active"));
          navMap.get(e.target.id)?.classList.add("active");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => activeObs.observe(s));

  /* ---------- Scroll progress + timeline fill ---------- */
  const progress = $(".scroll-progress");
  const timeline = $(".timeline");
  let ticking = false;
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progress.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
    nav.classList.toggle("scrolled", h.scrollTop > 20);

    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
      timeline.style.setProperty("--progress", p.toFixed(4));
    }
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll (with stagger) ---------- */
  const groups = new Map();
  $$(".reveal").forEach((el) => {
    const parent = el.parentElement;
    const idx = groups.get(parent) ?? 0;
    groups.set(parent, idx + 1);
    el.style.setProperty("--stagger", `${Math.min(idx, 6) * 0.08}s`);
  });

  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add("visible");
        // counters
        $$("[data-count]", el).forEach(countUp);
        revealObs.unobserve(el);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach((el) => revealObs.observe(el));

  function countUp(el) {
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || "";
    // calendar years (e.g. 2024) are dates, not quantities: show them as-is
    if (prefersReduced || target >= 1900) { el.textContent = target + suffix; return; }
    const dur = 1600;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(target * eased) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Typing effect (localised via i18n.js, pauses offscreen) ---------- */
  const phrasesFor = () => (window.I18N ? window.I18N.t("typed") : ["Building Google AI Studio Build (ai.dev/build)"]);
  const typedEl = $("#typed");
  const heroSec = $(".hero");
  let typedTimer = null;
  let heroVisible = true;
  let phrases = phrasesFor(), pi = 0, ci = 0, deleting = false;

  const stopTyping = (showFirst = false) => {
    clearTimeout(typedTimer);
    typedTimer = null;
    if (showFirst && typedEl) typedEl.textContent = phrasesFor()[0];
  };

  const tickTyped = () => {
    if (prefersReduced || !heroVisible || !typedEl) { stopTyping(prefersReduced); return; }
    const word = phrases[pi];
    ci += deleting ? -1 : 1;
    typedEl.textContent = word.slice(0, ci);
    let delay = deleting ? 28 : 55 + Math.random() * 45;
    if (!deleting && ci === word.length) { delay = 1900; deleting = true; }
    else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 350; }
    typedTimer = setTimeout(tickTyped, delay);
  };

  if (typedEl) {
    if (prefersReduced) {
      typedEl.textContent = phrasesFor()[0];
    } else {
      typedTimer = setTimeout(tickTyped, 1100);
    }
    if (heroSec) {
      new IntersectionObserver(([e]) => {
        heroVisible = e.isIntersecting;
        if (heroVisible && !prefersReduced && !typedTimer) typedTimer = setTimeout(tickTyped, 300);
        else if (!heroVisible) stopTyping(false);
      }).observe(heroSec);
    }
    window.addEventListener("langchange", () => {
      phrases = phrasesFor(); pi = 0; ci = 0; deleting = false;
      if (prefersReduced) { stopTyping(true); return; }
      stopTyping(false);
      typedEl.textContent = "";
      if (heroVisible) typedTimer = setTimeout(tickTyped, 250);
    });
  }

  /* ---------- "Hello" in his languages (pauses offscreen or on click) ---------- */
  const hellos = ["Hello", "Olá", "Bonjour", "Hola", "こんにちは", "Ciao", "Cześć"];
  const helloEl = $("#hello");
  const langSec = $("#languages");
  let helloTimer = null;
  let helloPaused = false;
  let langVisible = false;
  let hi = 0;

  const stopHello = () => { clearInterval(helloTimer); helloTimer = null; };
  const startHello = () => {
    if (!helloEl || prefersReduced || helloPaused || !langVisible || helloTimer) return;
    helloTimer = setInterval(() => {
      helloEl.classList.add("out");
      setTimeout(() => {
        hi = (hi + 1) % hellos.length;
        helloEl.textContent = hellos[hi];
        helloEl.classList.remove("out");
      }, 450);
    }, 2200);
  };

  if (helloEl) {
    helloEl.addEventListener("click", () => {
      helloPaused = !helloPaused;
      helloEl.setAttribute("aria-pressed", String(helloPaused));
      if (helloPaused) stopHello();
      else startHello();
    });
    if (langSec) {
      new IntersectionObserver(([e]) => {
        langVisible = e.isIntersecting;
        if (langVisible) startHello();
        else stopHello();
      }).observe(langSec);
    }
  }

  const onReducedChange = (e) => {
    prefersReduced = e.matches;
    if (prefersReduced) {
      stopTyping(true);
      stopHello();
    } else {
      if (heroVisible && !typedTimer && typedEl) typedTimer = setTimeout(tickTyped, 300);
      startHello();
    }
  };
  if (mqReduced.addEventListener) mqReduced.addEventListener("change", onReducedChange);
  else if (mqReduced.addListener) mqReduced.addListener(onReducedChange);

  /* ---------- Subtle card spotlight ---------- */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer) {
    $$(".card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
  }

  /* ---------- 2D neural network canvas (fallback when WebGL is unavailable) ---------- */
  window.startNeural2D = () => {
  const canvas = $("#neural");
  if (!canvas) return;
  canvas.style.display = "block";
  const ctx = canvas.getContext("2d");
  let W, H, DPR, nodes = [], pulses = [];
  const mouse = { x: -9999, y: -9999 };
  const colors = ["79,140,255", "155,114,255", "232,111,193"];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const count = Math.round(Math.min(110, Math.max(35, (W * H) / 14000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.8,
      c: colors[(Math.random() * colors.length) | 0],
    }));
    pulses = [];
  }

  const LINK = 140;
  function frame() {
    ctx.clearRect(0, 0, W, H);

    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
      const dx = n.x - mouse.x, dy = n.y - mouse.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 22000) { // gentle repulsion around the cursor
        const f = (1 - d2 / 22000) * 0.6;
        const d = Math.sqrt(d2) || 1;
        n.x += (dx / d) * f; n.y += (dy / d) * f;
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < LINK) {
          const alpha = (1 - d / LINK) * 0.28;
          ctx.strokeStyle = `rgba(${a.c},${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          // occasionally fire a signal along this edge
          if (Math.random() < 0.0009 && pulses.length < 18) pulses.push({ a, b, t: 0, c: b.c });
        }
      }
      // connections to cursor
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 180) {
        ctx.strokeStyle = `rgba(155,114,255,${(1 - md / 180) * 0.5})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }

    for (const n of nodes) {
      ctx.fillStyle = `rgba(${n.c},0.85)`;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    }

    // signal pulses travelling between neurons
    pulses = pulses.filter((p) => p.t <= 1);
    for (const p of pulses) {
      p.t += 0.02;
      const x = p.a.x + (p.b.x - p.a.x) * p.t;
      const y = p.a.y + (p.b.y - p.a.y) * p.t;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 8);
      g.addColorStop(0, `rgba(${p.c},0.95)`);
      g.addColorStop(1, `rgba(${p.c},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    }

    if (running) requestAnimationFrame(frame);
  }

  let running = false;
  const heroObs = new IntersectionObserver(([e]) => {
    const should = e.isIntersecting && !prefersReduced;
    if (should && !running) { running = true; requestAnimationFrame(frame); }
    else if (!should) running = false;
  });

  resize();
  if (prefersReduced) { running = false; frame(); }
  heroObs.observe(canvas);

  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
  if (!prefersReduced) {
    const hero = $(".hero");
    hero.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  }
  };
})();
