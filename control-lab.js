/*
 * Control lab: classic cart-pole balanced two ways.
 *  - PID on the pole angle (hand-tuned, sees only θ)
 *  - A 4→6→1 neural network (sees x, ẋ, θ, θ̇) trained live with a simple
 *    evolution strategy: each generation tries 24 mutations of the current best
 *    and keeps whichever balances longest (with a push mid-episode).
 * Everything is simulated in the browser; no numbers are pre-baked.
 */
(() => {
  "use strict";
  const root = document.getElementById("lab");
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];

  /* ---------------- Physics (Barto, Sutton & Anderson 1983) ---------------- */
  const G = 9.8, MC = 1.0, MP = 0.1, L = 0.5, TOTAL = MC + MP, PML = MP * L;
  const DT = 0.02, FMAX = 15, TH_FAIL = (12 * Math.PI) / 180, X_FAIL = 2.4;
  const EP_STEPS = 750; // 15 s training episodes

  function step(s, F) {
    F = Math.max(-FMAX, Math.min(FMAX, F));
    const c = Math.cos(s[2]), sn = Math.sin(s[2]);
    const temp = (F + PML * s[3] * s[3] * sn) / TOTAL;
    const ta = (G * sn - c * temp) / (L * (4 / 3 - (MP * c * c) / TOTAL));
    const xa = temp - (PML * ta * c) / TOTAL;
    s[0] += DT * s[1]; s[1] += DT * xa; s[2] += DT * s[3]; s[3] += DT * ta;
    return F;
  }
  const failure = (s) => (Math.abs(s[2]) > TH_FAIL ? "fell" : Math.abs(s[0]) > X_FAIL ? "wall" : null);

  /* ---------------- Seeded RNG ---------------- */
  function mulberry(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const gaussFrom = (R) => () => Math.sqrt(-2 * Math.log(R() + 1e-12)) * Math.cos(2 * Math.PI * R());

  /* ---------------- Neural policy 4 → 6 (tanh) → 1 (tanh · FMAX) ---------------- */
  const NI = 4, NH = 6, NP = NI * NH + NH + NH + 1;
  const act = { inp: new Float64Array(NI), hid: new Float64Array(NH), out: 0 };
  function policy(p, s, record) {
    const inp = record ? act.inp : new Float64Array(NI);
    inp[0] = s[0] / X_FAIL; inp[1] = s[1] / 2; inp[2] = s[2] / TH_FAIL; inp[3] = s[3] / 2;
    let o = p[NP - 1];
    for (let j = 0; j < NH; j++) {
      let a = p[NI * NH + j];
      for (let i = 0; i < NI; i++) a += p[j * NI + i] * inp[i];
      const h = Math.tanh(a);
      if (record) act.hid[j] = h;
      o += p[NI * NH + NH + j] * h;
    }
    const u = Math.tanh(o);
    if (record) act.out = u;
    return FMAX * u;
  }
  const randomNet = (seed) => { const g = gaussFrom(mulberry(seed)); return Array.from({ length: NP }, () => g() * 0.5); };

  function runEpisode(p, s0) {
    const s = s0.slice();
    let n = 0, xs = 0;
    for (; n < EP_STEPS; n++) {
      if (n === EP_STEPS / 2) s[3] += s0[0] > 0 ? -0.6 : 0.6; // mid-episode push
      step(s, policy(p, s, false));
      if (failure(s)) break;
      xs += Math.abs(s[0]);
    }
    return { n, xs: xs / Math.max(1, n) };
  }
  function evaluate(p, starts) {
    let n = 0, fit = 0;
    for (const s0 of starts) { const r = runEpisode(p, s0); n += r.n; fit += r.n - 40 * r.xs; }
    return { fit: fit / starts.length, secs: (n / starts.length) * DT };
  }

  /* ---------------- i18n for dynamic strings ---------------- */
  const STR = {
    en: {
      run: "Run", pause: "Pause", train: "Train the network", retrain: "Train again from scratch", training: "Training…",
      fell: "Fell after {t}. Resetting…", wall: "Cart hit the end of the track after {t}. Resetting…",
      untrained: "Random weights: the untrained network can’t balance yet.",
      gen: "Generation {g}: best controller balances {t} of 15 s.",
      done: "Converged in {g} generations: balances the full 15 s, push included.",
      capped: "Stopped after {g} generations (best {t}). Try training again.",
    },
    pt: {
      run: "Rodar", pause: "Pausar", train: "Treinar a rede", retrain: "Treinar de novo do zero", training: "Treinando…",
      fell: "Caiu depois de {t}. Reiniciando…", wall: "O carrinho bateu no fim do trilho depois de {t}. Reiniciando…",
      untrained: "Pesos aleatórios: a rede ainda não treinada não consegue equilibrar.",
      gen: "Geração {g}: o melhor controlador equilibra {t} de 15 s.",
      done: "Convergiu em {g} gerações: equilibra os 15 s inteiros, com empurrão.",
      capped: "Parou após {g} gerações (melhor: {t}). Tente treinar de novo.",
    },
  };
  const lang = () => (window.I18N?.lang === "pt" || document.documentElement.lang.startsWith("pt") ? "pt" : "en");
  const S = (k, vars = {}) => STR[lang()][k].replace(/\{(\w)\}/g, (_, v) => vars[v]);
  const nf = (d) => new Intl.NumberFormat(lang() === "pt" ? "pt-BR" : "en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });
  const secs = (t) => `${nf(1).format(t)}\u00a0s`;

  /* ---------------- DOM ---------------- */
  const sim = $("#ctlCanvas"), plot = $("#ctlPlot"), netC = $("#ctlNet"), curveC = $("#ctlCurve");
  const el = {
    time: $("#ctlTime"), best: $("#ctlBest"), angle: $("#ctlAngle"), cart: $("#ctlX"),
    event: $("#ctlEvent"), status: $("#ctlStatus"), gen: $("#ctlGen"), fit: $("#ctlFit"),
    play: $("#ctlPlay"), push: $("#ctlPush"), reset: $("#ctlReset"), train: $("#ctlTrain"),
  };
  const sliders = { kp: $("#ctlKp"), ki: $("#ctlKi"), kd: $("#ctlKd") };
  const outs = { kp: $("#ctlKpOut"), ki: $("#ctlKiOut"), kd: $("#ctlKdOut") };
  const PRESETS = { slow: [12, 0, 1], tuned: [40, 2, 6], osc: [90, 0, 0.6] };

  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  let C = {};
  const readColors = () => {
    C = {
      text: css("--text"), muted: css("--muted"), border: css("--border-strong"), faint: css("--border"),
      accent: css("--accent"), bright: css("--accent-bright"), warn: css("--warn"), ok: css("--ok"),
      surface: css("--surface-2"), bg: css("--bg"),
    };
  };

  /* ---------------- State ---------------- */
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let mode = "pid";
  let state = [0, 0, 0.05, 0], integ = 0, lastF = 0, tAlive = 0, best = 0;
  let net = randomNet(7), trained = false, training = false, gen = 0, curve = [];
  let running = !reduced, visible = false, resetTimer = 0, pushDir = 1;
  const trace = new Float32Array(500); let traceHead = 0, traceLen = 0;

  function resetSim(keepEvent) {
    clearTimeout(resetTimer); resetTimer = 0;
    const R = Math.random;
    state = [(R() - 0.5) * 0.2, 0, (R() > 0.5 ? 1 : -1) * (0.03 + R() * 0.03), 0];
    integ = 0; lastF = 0; tAlive = 0; traceLen = 0; traceHead = 0;
    if (!keepEvent) el.event.textContent = "";
    renderReadout(); draw();
  }

  function control(s) {
    if (mode === "pid") {
      integ = Math.max(-2, Math.min(2, integ + s[2] * DT)); // anti-windup clamp
      return +sliders.kp.value * s[2] + +sliders.ki.value * integ + +sliders.kd.value * s[3];
    }
    return policy(net, s, true);
  }

  function tick() {
    if (resetTimer) return;
    lastF = step(state, control(state));
    tAlive += DT;
    trace[traceHead] = state[2]; traceHead = (traceHead + 1) % trace.length; traceLen = Math.min(trace.length, traceLen + 1);
    const f = failure(state);
    if (f) {
      best = Math.max(best, tAlive);
      el.event.textContent = S(f, { t: secs(tAlive) });
      resetTimer = setTimeout(() => resetSim(true), 1100);
    } else if (tAlive > best) best = tAlive;
  }

  /* ---------------- Drawing ---------------- */
  function fit(c) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const ctx = c.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [ctx, w, h];
  }

  function drawSim() {
    const [ctx, w, h] = fit(sim);
    ctx.clearRect(0, 0, w, h);
    const scale = (w - 32) / (2 * (X_FAIL + 0.35));
    const cx = w / 2, trackY = h - 40;
    // track & limits
    ctx.strokeStyle = C.border; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - (X_FAIL + 0.3) * scale, trackY + 0.5); ctx.lineTo(cx + (X_FAIL + 0.3) * scale, trackY + 0.5); ctx.stroke();
    ctx.strokeStyle = C.warn; ctx.globalAlpha = 0.7;
    for (const sgn of [-1, 1]) { const x = cx + sgn * X_FAIL * scale; ctx.beginPath(); ctx.moveTo(x, trackY - 10); ctx.lineTo(x, trackY + 10); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.muted; ctx.font = `11px ${css("--font-mono")}`; ctx.textAlign = "center";
    ctx.fillText("0", cx, trackY + 22); ctx.fillText("−2.4 m", cx - X_FAIL * scale, trackY + 22); ctx.fillText("+2.4 m", cx + X_FAIL * scale, trackY + 22);
    // cart
    const x = cx + state[0] * scale, cw = 0.5 * scale, ch = Math.max(16, 0.25 * scale);
    // force arrow (the control signal u)
    const fl = (lastF / FMAX) * Math.min(90, w * 0.16);
    if (Math.abs(fl) > 1) {
      const ay = trackY - ch / 2;
      const sx = x + Math.sign(fl) * (cw / 2 + 4);
      ctx.strokeStyle = C.bright; ctx.fillStyle = C.bright; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx, ay); ctx.lineTo(sx + fl, ay); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx + fl + Math.sign(fl) * 6, ay); ctx.lineTo(sx + fl, ay - 4); ctx.lineTo(sx + fl, ay + 4); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = C.surface; ctx.strokeStyle = C.border; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(x - cw / 2, trackY - ch, cw, ch, 4); ctx.fill(); ctx.stroke();
    // pole (2L = 1 m)
    const pivotY = trackY - ch, len = 2 * L * scale * 1.6;
    const px = x + Math.sin(state[2]) * len, py = pivotY - Math.cos(state[2]) * len;
    const danger = Math.min(1, Math.abs(state[2]) / TH_FAIL);
    ctx.strokeStyle = danger > 0.75 ? C.warn : C.text; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, pivotY); ctx.lineTo(px, py); ctx.stroke();
    ctx.fillStyle = C.bright; ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.text; ctx.beginPath(); ctx.arc(x, pivotY, 3, 0, Math.PI * 2); ctx.fill();
    // fail cone
    ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
    for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, pivotY); ctx.lineTo(x + Math.sin(sgn * TH_FAIL) * len * 0.8, pivotY - Math.cos(TH_FAIL) * len * 0.8); ctx.stroke(); }
    ctx.setLineDash([]);
  }

  function drawPlot() {
    const [ctx, w, h] = fit(plot);
    ctx.clearRect(0, 0, w, h);
    const mid = h / 2, k = (h / 2 - 4) / TH_FAIL;
    ctx.strokeStyle = C.faint; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, mid + 0.5); ctx.lineTo(w, mid + 0.5); ctx.stroke();
    ctx.setLineDash([3, 4]); ctx.strokeStyle = C.warn; ctx.globalAlpha = 0.5;
    for (const y of [mid - TH_FAIL * k, mid + TH_FAIL * k]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    if (traceLen < 2) return;
    ctx.strokeStyle = C.bright; ctx.lineWidth = 1.5; ctx.beginPath();
    const n = trace.length;
    for (let i = 0; i < traceLen; i++) {
      const v = trace[(traceHead - traceLen + i + n) % n];
      const X = w - ((traceLen - 1 - i) / (n - 1)) * w, Y = mid - Math.max(-TH_FAIL, Math.min(TH_FAIL, v)) * k;
      i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
    }
    ctx.stroke();
  }

  function drawNet() {
    if (mode !== "nn") return;
    const [ctx, w, h] = fit(netC);
    ctx.clearRect(0, 0, w, h);
    const colX = [34, w / 2, w - 34];
    const ys = (n) => Array.from({ length: n }, (_, i) => ((i + 1) * h) / (n + 1));
    const yi = ys(NI), yh = ys(NH), yo = [h / 2];
    const maxW = net.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-6);
    const edge = (x1, y1, x2, y2, wv) => {
      ctx.strokeStyle = wv >= 0 ? C.bright : C.warn;
      ctx.globalAlpha = 0.12 + 0.7 * Math.abs(wv) / maxW; ctx.lineWidth = 0.5 + 2 * Math.abs(wv) / maxW;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    };
    for (let j = 0; j < NH; j++) for (let i = 0; i < NI; i++) edge(colX[0], yi[i], colX[1], yh[j], net[j * NI + i]);
    for (let j = 0; j < NH; j++) edge(colX[1], yh[j], colX[2], yo[0], net[NI * NH + NH + j]);
    ctx.globalAlpha = 1;
    const node = (x, y, a) => {
      ctx.fillStyle = C.bg; ctx.strokeStyle = C.border; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = Math.min(1, Math.abs(a)); ctx.fillStyle = a >= 0 ? C.bright : C.warn;
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    };
    ctx.font = `11px ${css("--font-mono")}`; ctx.fillStyle = C.muted;
    const labels = ["x", "ẋ", "θ", "θ̇"];
    for (let i = 0; i < NI; i++) { node(colX[0], yi[i], act.inp[i]); ctx.fillStyle = C.muted; ctx.textAlign = "right"; ctx.fillText(labels[i], colX[0] - 14, yi[i] + 4); }
    for (let j = 0; j < NH; j++) node(colX[1], yh[j], act.hid[j]);
    node(colX[2], yo[0], act.out); ctx.fillStyle = C.muted; ctx.textAlign = "left"; ctx.fillText("u", colX[2] + 14, yo[0] + 4);
  }

  function drawCurve() {
    if (mode !== "nn") return;
    const [ctx, w, h] = fit(curveC);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = C.faint; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, h - 0.5); ctx.lineTo(w, h - 0.5); ctx.moveTo(0, 4.5); ctx.lineTo(w, 4.5); ctx.stroke();
    if (!curve.length) return;
    const maxG = Math.max(10, curve.length);
    ctx.strokeStyle = C.ok; ctx.lineWidth = 1.5; ctx.beginPath();
    curve.forEach((v, i) => {
      const X = (i / (maxG - 1)) * w, Y = h - 1 - (v / 15) * (h - 6);
      i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
    });
    ctx.stroke();
  }

  function draw() { drawSim(); drawPlot(); drawNet(); drawCurve(); }

  let lastRead = { t: "", b: "", a: "", x: "" };
  function renderReadout() {
    const v = {
      t: secs(tAlive), b: secs(best),
      a: `${nf(1).format((state[2] * 180) / Math.PI)}°`, x: `${nf(2).format(state[0])}\u00a0m`,
    };
    if (v.t !== lastRead.t) el.time.textContent = v.t;
    if (v.b !== lastRead.b) el.best.textContent = v.b;
    if (v.a !== lastRead.a) el.angle.textContent = v.a;
    if (v.x !== lastRead.x) el.cart.textContent = v.x;
    lastRead = v;
  }

  /* ---------------- Loop (fixed 50 Hz physics, paused off-screen) ---------------- */
  let acc = 0, last = 0, raf = 0;
  function frame(ts) {
    raf = 0;
    if (!running || !visible) return;
    const dt = Math.min(0.1, (ts - (last || ts)) / 1000); last = ts;
    acc += dt;
    while (acc >= DT) { tick(); acc -= DT; }
    renderReadout(); draw();
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && running && visible) { last = 0; raf = requestAnimationFrame(frame); } };

  /* ---------------- Training (evolution strategy, one generation per beat) ---------------- */
  let trainR = null, trainG = null, eliteFit = -Infinity;
  function trainGeneration() {
    const starts = Array.from({ length: 3 }, () => [(trainR() - 0.5) * 0.4, (trainR() - 0.5) * 0.2, (trainR() - 0.5) * 0.2, (trainR() - 0.5) * 0.2]);
    let bestP = net, bestE = evaluate(net, starts);
    for (let k = 0; k < 24; k++) {
      const c = net.map((v) => v + trainG() * 0.35);
      const e = evaluate(c, starts);
      if (e.fit > bestE.fit) { bestE = e; bestP = c; }
    }
    net = bestP; eliteFit = bestE.fit; gen += 1;
    curve.push(bestE.secs);
    el.gen.textContent = String(gen);
    el.fit.textContent = secs(bestE.secs);
    const doneNow = eliteFit > 735;
    if (doneNow || gen >= 40) {
      training = false; trained = true;
      el.status.textContent = doneNow ? S("done", { g: gen }) : S("capped", { g: gen, t: secs(bestE.secs) });
      el.train.disabled = false; el.train.textContent = S("retrain");
    } else {
      el.status.textContent = S("gen", { g: gen, t: secs(bestE.secs) });
      setTimeout(trainGeneration, reduced ? 60 : 280);
    }
    if (!running || !visible) draw();
  }
  function startTraining() {
    if (training) return;
    training = true; gen = 0; curve = []; best = 0;
    const seed = (Date.now() ^ (Math.random() * 1e9)) | 0;
    trainR = mulberry(seed); trainG = gaussFrom(trainR);
    net = randomNet(seed + 1);
    el.train.disabled = true; el.train.textContent = S("training"); el.status.textContent = "";
    resetSim();
    setTimeout(trainGeneration, 120);
  }

  /* ---------------- Wiring ---------------- */
  function setMode(m) {
    mode = m;
    $$("[data-mode]").forEach((b) => { const on = b.dataset.mode === m; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
    $$("[data-pane]").forEach((p) => { p.hidden = p.dataset.pane !== m; });
    best = 0;
    if (m === "nn" && !trained && !training) el.status.textContent = S("untrained");
    if (m === "pid") el.status.textContent = "";
    resetSim();
  }
  function setPreset(name) {
    const [kp, ki, kd] = PRESETS[name];
    sliders.kp.value = kp; sliders.ki.value = ki; sliders.kd.value = kd;
    syncOutputs(); markPreset(); best = 0; resetSim();
  }
  function markPreset() {
    $$("[data-preset]").forEach((b) => {
      const [kp, ki, kd] = PRESETS[b.dataset.preset];
      const on = +sliders.kp.value === kp && +sliders.ki.value === ki && +sliders.kd.value === kd;
      b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on));
    });
  }
  function syncOutputs() {
    for (const k of Object.keys(sliders)) outs[k].textContent = nf(k === "kp" ? 0 : 1).format(+sliders[k].value);
  }
  function setRunning(on) {
    running = on;
    el.play.textContent = S(on ? "pause" : "run");
    el.play.setAttribute("aria-pressed", String(!on));
    kick();
  }
  function push(dir) {
    if (resetTimer) return;
    state[3] += 0.9 * dir;
    if (!running) setRunning(true);
  }

  $$("[data-mode]").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  $$("[data-preset]").forEach((b) => b.addEventListener("click", () => setPreset(b.dataset.preset)));
  Object.values(sliders).forEach((s) => s.addEventListener("input", () => { syncOutputs(); markPreset(); }));
  el.play.addEventListener("click", () => setRunning(!running));
  el.reset.addEventListener("click", () => { best = 0; resetSim(); });
  el.push.addEventListener("click", () => { push(pushDir); pushDir *= -1; });
  el.train.addEventListener("click", startTraining);
  sim.addEventListener("pointerdown", (e) => {
    const r = sim.getBoundingClientRect();
    const scale = (r.width - 32) / (2 * (X_FAIL + 0.35));
    const cartX = r.width / 2 + state[0] * scale;
    push(e.clientX - r.left < cartX ? 1 : -1); // tap left of the cart → shove the pole rightwards
  });

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: "80px" });
  io.observe(sim);
  new ResizeObserver(() => { if (!running || !visible) draw(); }).observe(sim);
  window.addEventListener("langchange", () => {
    lastRead = {}; renderReadout(); syncOutputs();
    el.play.textContent = S(running ? "pause" : "run");
    el.train.textContent = S(training ? "training" : trained ? "retrain" : "train");
    if (mode === "nn") el.status.textContent = training ? S("gen", { g: gen, t: secs(curve.at(-1) || 0) })
      : trained ? (eliteFit > 735 ? S("done", { g: gen }) : S("capped", { g: gen, t: secs(curve.at(-1) || 0) })) : S("untrained");
    el.event.textContent = "";
    if (!running || !visible) draw();
  });

  readColors();
  syncOutputs(); markPreset();
  el.play.textContent = S(running ? "pause" : "run");
  el.play.setAttribute("aria-pressed", String(!running));
  el.train.textContent = S("train");
  document.fonts?.ready.then(() => { readColors(); draw(); });
  resetSim();
})();
