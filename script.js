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

  /* ---------- Nav scroll state + top hairline + timeline fill ---------- */
  const timeline = $(".timeline");
  let ticking = false;
  const onScroll = () => {
    const h = document.documentElement;
    nav.classList.toggle("scrolled", h.scrollTop > 20);
    const sp = Math.min(1, Math.max(0, h.scrollTop / Math.max(1, h.scrollHeight - window.innerHeight)));
    nav.style.setProperty("--scroll-p", sp.toFixed(4));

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

  /* ---------- Interactive "Hello" language stage ---------- */
  const LANGS = [
    { word: "Olá", pron: "/oh-LAH/", en: "Portuguese", pt: "Português" },
    { word: "Hello", pron: "/heh-LOH/", en: "English", pt: "Inglês" },
    { word: "Bonjour", pron: "/bohn-ZHOOR/", en: "French", pt: "Francês" },
    { word: "Hola", pron: "/OH-lah/", en: "Spanish", pt: "Espanhol" },
    { word: "こんにちは", pron: "/kon-ni-chi-wa/", en: "Japanese", pt: "Japonês" },
    { word: "Ciao", pron: "/chow/", en: "Italian", pt: "Italiano" },
    { word: "Cześć", pron: "/cheshch/", en: "Polish", pt: "Polonês" },
  ];
  const helloEl = $("#hello");
  const helloMetaEl = $("#helloMeta");
  const langSec = $("#languages");
  const langBtns = $$(".lang[data-lang-idx]");
  const getLang = () => (window.I18N?.lang === "pt" || document.documentElement.lang.startsWith("pt") ? "pt" : "en");
  let helloTimer = null;
  let helloSwapTimer = null;
  let helloPaused = false;
  let helloFocused = false;
  let helloHovering = false;
  let langVisible = false;
  let hi = getLang() === "pt" ? 0 : 1;

  const paintLang = (idx, { animate = false } = {}) => {
    if (!helloEl) return;
    const entry = LANGS[idx];
    const lang = getLang();
    langBtns.forEach((b) => {
      const on = Number(b.dataset.langIdx) === idx;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    const write = () => {
      helloEl.textContent = entry.word;
      if (helloMetaEl) helloMetaEl.textContent = `${entry.pron} · ${entry[lang]}`;
    };
    clearTimeout(helloSwapTimer);
    if (!animate || prefersReduced) {
      helloEl.classList.remove("out");
      helloMetaEl?.classList.remove("out");
      write();
      return;
    }
    helloEl.classList.add("out");
    helloMetaEl?.classList.add("out");
    helloSwapTimer = setTimeout(() => {
      write();
      helloEl.classList.remove("out");
      helloMetaEl?.classList.remove("out");
    }, 180);
  };

  const stopHello = () => {
    clearInterval(helloTimer); helloTimer = null;
    clearTimeout(helloSwapTimer); helloSwapTimer = null;
    helloEl?.classList.remove("out");
    helloMetaEl?.classList.remove("out");
  };
  const startHello = () => {
    if (!helloEl || prefersReduced || helloPaused || helloFocused || helloHovering || !langVisible || helloTimer) return;
    helloTimer = setInterval(() => {
      hi = (hi + 1) % LANGS.length;
      paintLang(hi, { animate: true });
    }, 2600);
  };

  if (helloEl) {
    paintLang(hi);
    helloEl.addEventListener("click", () => {
      helloPaused = !helloPaused;
      helloEl.setAttribute("aria-pressed", String(helloPaused));
      if (helloPaused) stopHello();
      else startHello();
    });
    helloEl.addEventListener("focus", () => { helloFocused = true; stopHello(); });
    helloEl.addEventListener("blur", () => { helloFocused = false; startHello(); });

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    langBtns.forEach((btn) => {
      const idx = Number(btn.dataset.langIdx);
      btn.addEventListener("click", () => {
        if (helloPaused && hi === idx) {
          helloPaused = false;
          helloEl.setAttribute("aria-pressed", "false");
          startHello();
          return;
        }
        hi = idx;
        helloPaused = true;
        helloEl.setAttribute("aria-pressed", "true");
        stopHello();
        paintLang(idx, { animate: true });
      });
      if (finePointer) {
        btn.addEventListener("pointerenter", () => {
          if (helloPaused) return;
          helloHovering = true;
          clearInterval(helloTimer); helloTimer = null;
          paintLang(idx, { animate: true });
        });
        btn.addEventListener("pointerleave", () => {
          if (!helloHovering) return;
          helloHovering = false;
          if (!helloPaused) {
            paintLang(hi, { animate: true });
            startHello();
          }
        });
      }
    });

    window.addEventListener("langchange", () => paintLang(hi));

    if (langSec) {
      new IntersectionObserver(([e]) => {
        langVisible = e.isIntersecting;
        if (langVisible) startHello();
        else stopHello();
      }).observe(langSec);
    }
  }

  /* ---------- Ambient light anchored to the neural core (single light source) ---------- */
  const heroEl = $(".hero");
  const ringEl = $(".photo-ring");
  if (heroEl && ringEl) {
    const anchorLight = () => {
      const hr = heroEl.getBoundingClientRect();
      const r = ringEl.getBoundingClientRect();
      heroEl.style.setProperty("--core-x", `${(r.left + r.width / 2 - hr.left).toFixed(0)}px`);
      heroEl.style.setProperty("--core-y", `${(r.top + r.height / 2 - hr.top).toFixed(0)}px`);
    };
    anchorLight();
    let lt;
    const reAnchor = () => { clearTimeout(lt); lt = setTimeout(anchorLight, 120); };
    window.addEventListener("resize", reAnchor);
    window.addEventListener("load", reAnchor);
    window.addEventListener("langchange", reAnchor);
    document.fonts?.ready.then(reAnchor);
  }

  /* ---------- Hairline edge sheens & portrait rim light ---------- */
  const canHoverFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (canHoverFine && !prefersReduced) {
    $$(".tl-item:first-child .card, .lab-stage").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
        el.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
      }, { passive: true });
    });
    const photoRing = $(".photo-ring");
    if (photoRing) {
      photoRing.addEventListener("pointermove", (e) => {
        const r = photoRing.getBoundingClientRect();
        const px = ((e.clientX - r.left) / r.width) * 100;
        const py = ((e.clientY - r.top) / r.height) * 100;
        photoRing.style.setProperty("--px", `${px.toFixed(1)}%`);
        photoRing.style.setProperty("--py", `${py.toFixed(1)}%`);
      }, { passive: true });
      photoRing.addEventListener("pointerleave", () => {
        photoRing.style.setProperty("--px", "50%");
        photoRing.style.setProperty("--py", "0%");
      });
    }
  }

  /* ---------- One-click Copy Email ---------- */
  const copyBtn = $("#copyEmailBtn");
  const copyLabel = copyBtn?.querySelector("[data-i18n='copy_email']");
  let copyTimer = null;
  if (copyBtn && copyLabel) {
    const resetCopy = () => {
      clearTimeout(copyTimer); copyTimer = null;
      copyBtn.classList.remove("is-copied");
      copyLabel.textContent = window.I18N?.t("copyEmail") || (getLang() === "pt" ? "Copiar e-mail" : "Copy email");
    };
    copyBtn.addEventListener("click", async () => {
      const email = $("[data-i18n='contact_email']")?.textContent?.trim() || "hi@matheuswisniewski.com";
      let ok = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(email);
          ok = true;
        }
      } catch {}
      if (!ok) {
        try {
          const ta = document.createElement("textarea");
          ta.value = email;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          ok = document.execCommand("copy");
          ta.remove();
        } catch {}
      }
      if (!ok) return;
      clearTimeout(copyTimer);
      copyBtn.classList.add("is-copied");
      copyLabel.textContent = window.I18N?.t("copied") || (getLang() === "pt" ? "Copiado ✓" : "Copied ✓");
      copyTimer = setTimeout(resetCopy, 1800);
    });
    window.addEventListener("langchange", resetCopy);
  }

  /* ---------- Live London Clock ---------- */
  const londonEl = $("#londonTime");
  if (londonEl) {
    const fmtLondon = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
      hour12: false,
    });
    const updateClock = () => {
      londonEl.textContent = ` · ${fmtLondon.format(new Date())}`;
    };
    updateClock();
    setInterval(updateClock, 30000);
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
