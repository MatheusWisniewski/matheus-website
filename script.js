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

  const setMenu = (open, { returnFocus = false } = {}) => {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (mainEl) mainEl.inert = open;
    if (footerEl) footerEl.inert = open;
    if (open) links.querySelector("a")?.focus();
    else if (returnFocus) toggle.focus();
  };
  toggle.addEventListener("click", () => {
    const opening = !links.classList.contains("open");
    setMenu(opening, { returnFocus: !opening });
  });
  links.addEventListener("click", (e) => {
    if (e.target === links) setMenu(false, { returnFocus: true });
  });
  $$("a", links).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && links.classList.contains("open")) setMenu(false, { returnFocus: true });
  });
  window.matchMedia("(min-width: 921px)").addEventListener("change", (e) => {
    if (e.matches && links.classList.contains("open")) setMenu(false);
  });

  const sections = $$("main section[id]");
  const navMap = new Map($$("a[href^='#']", links).map((a) => [a.getAttribute("href").slice(1), a]));
  const activeObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navMap.forEach((a) => a.classList.remove("active"));
        navMap.get(e.target.id)?.classList.add("active");
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => activeObs.observe(s));

  /* ---------- Nav scroll state + timeline fill ---------- */
  const timeline = $(".timeline");
  let ticking = false;
  const onScroll = () => {
    const h = document.documentElement;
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

  /* ---------- Reveal on scroll (with tight stagger) ---------- */
  const groups = new Map();
  $$(".reveal").forEach((el) => {
    const parent = el.parentElement;
    const idx = groups.get(parent) ?? 0;
    groups.set(parent, idx + 1);
    el.style.setProperty("--stagger", `${Math.min(idx, 4) * 0.04}s`);
  });

  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("visible");
        revealObs.unobserve(e.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
  );
  $$(".reveal").forEach((el) => revealObs.observe(el));

  /* ---------- "Hello" in his languages (pauses offscreen, on focus, or on click) ---------- */
  const hellos = ["Hello", "Olá", "Bonjour", "Hola", "こんにちは", "Ciao", "Cześć"];
  const helloEl = $("#hello");
  const langSec = $("#languages");
  let helloTimer = null;
  let helloSwapTimer = null;
  let helloPaused = false;
  let helloFocused = false;
  let langVisible = false;
  let hi = 0;

  const stopHello = () => {
    clearInterval(helloTimer); helloTimer = null;
    clearTimeout(helloSwapTimer); helloSwapTimer = null;
    helloEl?.classList.remove("out");
  };
  const startHello = () => {
    if (!helloEl || prefersReduced || helloPaused || helloFocused || !langVisible || helloTimer) return;
    helloTimer = setInterval(() => {
      helloEl.classList.add("out");
      helloSwapTimer = setTimeout(() => {
        hi = (hi + 1) % hellos.length;
        helloEl.textContent = hellos[hi];
        helloEl.classList.remove("out");
      }, 220);
    }, 2400);
  };

  if (helloEl) {
    helloEl.addEventListener("click", () => {
      helloPaused = !helloPaused;
      helloEl.setAttribute("aria-pressed", String(helloPaused));
      if (helloPaused) stopHello();
      else startHello();
    });
    helloEl.addEventListener("focus", () => { helloFocused = true; stopHello(); });
    helloEl.addEventListener("blur", () => { helloFocused = false; startHello(); });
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
    if (prefersReduced) stopHello();
    else startHello();
  };
  if (mqReduced.addEventListener) mqReduced.addEventListener("change", onReducedChange);
  else if (mqReduced.addListener) mqReduced.addListener(onReducedChange);

  /* ---------- 2D neural network canvas (fallback when WebGL is unavailable) ---------- */
  window.startNeural2D = () => {
  const canvas = $("#neural");
  if (!canvas) return;
  canvas.style.display = "block";
  const ctx = canvas.getContext("2d");
  let W, H, DPR, nodes = [], pulses = [];
  const mouse = { x: -9999, y: -9999 };
  const colors = ["59,130,246", "96,165,250", "147,197,253"];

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
        ctx.strokeStyle = `rgba(96,165,250,${(1 - md / 180) * 0.45})`;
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
