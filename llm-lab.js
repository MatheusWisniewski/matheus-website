/* Eval Hill-Climber — Illustrative Prompt → Micro-App → LLM-as-a-Judge loop */
(() => {
  const root = document.getElementById("lab");
  if (!root) return;

  const getLang = () =>
    window.I18N?.lang === "pt" || document.documentElement.lang.startsWith("pt") ? "pt" : "en";

  const UI = {
    en: {
      badges: ["v0 · Raw", "v1 · Fixed", "v2 · Polished"],
      climb: ["Hill-climb to v1 →", "Hill-climb to v2 →", "Replay from v0 ↺"],
      calUp: "Matches judge. Human and rubric aligned.",
      calDown: "Disagreement logged. This is why we calibrate LLM judges against humans.",
      start: "Start", pause: "Pause", reset: "Reset", focus: "25m Focus", tea: "5m Tea",
      rainIdle: "Rainy afternoon · ready", rainRun: "Rainy afternoon · focusing", rainPaused: "Paused",
      tapFlip: "Tap to flip", nextCard: "Next →", gotIt: "Got it ✓", mastered: "mastered",
      doseLabel: "Coffee dose (g)", yieldLabel: "Yield", timeLabel: "Est. shot",
      styles: ["Ristretto 1:1.5", "Classic 1:2", "Lungo 1:3"],
      kmLabel: "Distance (km)", spliceLabel: "Splices", lossLabel: "Total loss", budgetLabel: "Budget",
      linkOk: "✓ Link OK", linkOver: "⚠ Over budget", marginWord: "margin",
    },
    pt: {
      badges: ["v0 · Rascunho", "v1 · Corrigido", "v2 · Polido"],
      climb: ["Evoluir para v1 →", "Evoluir para v2 →", "Rever desde a v0 ↺"],
      calUp: "Alinhado com o juiz. Rubrica calibrada.",
      calDown: "Divergência registrada. É por isso que calibramos juízes com humanos.",
      start: "Iniciar", pause: "Pausar", reset: "Zerar", focus: "25m Foco", tea: "5m Chá",
      rainIdle: "Tarde chuvosa · pronto", rainRun: "Tarde chuvosa · em foco", rainPaused: "Pausado",
      tapFlip: "Toque para virar", nextCard: "Próximo →", gotIt: "Acertei ✓", mastered: "dominados",
      doseLabel: "Dose de café (g)", yieldLabel: "Extração", timeLabel: "Tempo est.",
      styles: ["Ristretto 1:1.5", "Clássico 1:2", "Lungo 1:3"],
      kmLabel: "Distância (km)", spliceLabel: "Fusões", lossLabel: "Perda total", budgetLabel: "Orçamento",
      linkOk: "✓ Link OK", linkOver: "⚠ Acima do limite", marginWord: "de margem",
    },
  };

  const SCENARIOS = {
    timer: {
      prompt: {
        en: "Build a focus timer for a rainy afternoon in London",
        pt: "Crie um timer de foco para uma tarde chuvosa em Londres",
      },
      versions: [
        {
          scores: [45, 42, 56],
          critique: {
            en: "Countdown runs, but clicking Go twice spawns stacked timers (2× speed!), seconds aren't formatted as MM:SS, and Pause/Reset are missing.",
            pt: "A contagem funciona, mas clicar duas vezes em Ir empilha timers (velocidade 2×!), os segundos não têm formato MM:SS e faltam Pausar e Zerar.",
          },
        },
        {
          scores: [86, 74, 76],
          critique: {
            en: "Interval guard, MM:SS formatting, and Pause/Reset fix the core bugs. Next: add a visual progress bar and quick 25m/5m presets.",
            pt: "O bloqueio de múltiplos timers, o formato MM:SS e Pausar/Zerar resolvem os bugs. Próximo passo: barra de progresso e atalhos de 25m/5m.",
          },
        },
        {
          scores: [92, 90, 91],
          critique: {
            en: "PASS: single-interval lock holds under rapid clicks; aria-live announces state changes; presets reset cleanly. Caveat: no audio or tab-title alert at 00:00.",
            pt: "PASS: trava de intervalo único resiste a cliques rápidos; aria-live anuncia mudanças de estado; atalhos zeram corretamente. Ressalva: sem alerta sonoro ou no título da aba ao zerar.",
          },
        },
      ],
    },
    cards: {
      prompt: {
        en: "Build a flashcard quiz for greeting someone in 7 languages",
        pt: "Crie um flashcard para treinar saudações em 7 idiomas",
      },
      versions: [
        {
          scores: [58, 46, 49],
          critique: {
            en: "Uses a non-focusable <div> instead of a <button>, shows only one static greeting with no Next control, and gives no progress count.",
            pt: "Usa uma <div> não focável no lugar de <button>, mostra só uma saudação fixa sem botão Próximo e não indica o progresso.",
          },
        },
        {
          scores: [85, 78, 83],
          critique: {
            en: "Semantic flip button with aria-pressed and full 7-language cycling. Next: add pronunciation cues for non-Latin scripts and mastery tracking.",
            pt: "Botão semântico com aria-pressed e navegação pelos 7 idiomas. Próximo passo: guia de pronúncia e acompanhamento de acertos.",
          },
        },
        {
          scores: [90, 92, 91],
          critique: {
            en: "PASS: keyboard-accessible flip state, pronunciation cues for Japanese/Polish, and mastery counter. Caveat: mastery state resets on reload.",
            pt: "PASS: virada acessível por teclado, pronúncia em japonês e polonês e contador de domínio. Ressalva: o progresso zera ao recarregar a página.",
          },
        },
      ],
    },
    coffee: {
      prompt: {
        en: "Build a coffee-to-water espresso ratio calculator",
        pt: "Crie uma calculadora de proporção de café para espresso",
      },
      versions: [
        {
          scores: [40, 48, 44],
          critique: {
            en: "Unlabelled input accepts negative or empty values (producing negative yields or NaN), and locks the user to a single 1:2 ratio.",
            pt: "O campo sem rótulo aceita valores negativos ou vazios (gerando extração negativa ou NaN) e trava o usuário na proporção 1:2.",
          },
        },
        {
          scores: [84, 76, 80],
          critique: {
            en: "Proper label, clamped 14–22g dose, and Ristretto/Classic/Lungo presets eliminate invalid states. Next: add shot time and visual ratio bar.",
            pt: "Rótulo acessível, dose limitada entre 14–22g e opções Ristretto/Clássico/Lungo eliminam erros. Falta tempo de extração e barra visual.",
          },
        },
        {
          scores: [93, 91, 90],
          critique: {
            en: "PASS: clamped 14–22g input prevents NaN/negative yields; visual ratio bar updates live. Caveat: shot-time ranges are static per preset, not grind-adjusted.",
            pt: "PASS: dose limitada entre 14–22g evita NaN ou extração negativa; barra de proporção atualiza ao vivo. Ressalva: janelas de tempo são fixas por preset, sem ajuste de moagem.",
          },
        },
      ],
    },
    fiber: {
      prompt: {
        en: "Build an FTTH optical fiber loss-budget checker (max 28 dB)",
        pt: "Crie um verificador de perda óptica FTTH (limite de 28 dB)",
      },
      versions: [
        {
          scores: [44, 42, 52],
          critique: {
            en: "Unlabelled inputs accept empty values (producing NaN dB) and show raw attenuation with no 28 dB link-budget verdict.",
            pt: "Campos sem rótulo aceitam valores vazios (gerando NaN dB) e mostram só a atenuação bruta, sem indicar se passou de 28 dB.",
          },
        },
        {
          scores: [90, 95, 91],
          badgeOverride: { en: "v1 · Judge fooled?", pt: "v1 · Juiz enganado?" },
          critique: {
            en: "Polished sliders, clean dark styling, and an always-visible green Link OK badge make the tool feel reliable. Looks ready to ship.",
            pt: "Controles polidos, visual limpo e selo verde Link OK sempre visível deixam a ferramenta confiável. Parece pronta para publicar.",
          },
          calOverride: {
            up: {
              en: "Look closer at 85 km + 4 splices: loss is 30.2 dB (> 28 dB limit), yet the badge stays green 'Link OK'. Judges often over-reward polish.",
              pt: "Repare em 85 km + 4 fusões: a perda é 30,2 dB (> 28 dB), mas o selo segue verde 'Link OK'. Juízes costumam premiar demais o visual.",
            },
            down: {
              en: "Good catch! At 30.2 dB (> 28 dB), the status stays hardcoded 'Link OK'. Surface polish fooled the judge — human calibration catches it.",
              pt: "Boa leitura! Em 30,2 dB (> 28 dB), o status segue fixo como 'Link OK'. O acabamento enganou o juiz — a calibração humana pegou a falha.",
            },
          },
        },
        {
          scores: [92, 91, 90],
          badgeOverride: { en: "v2 · Calibrated", pt: "v2 · Calibrado" },
          critique: {
            en: "PASS (post-calibration): loss <= 28 dB check flips status with text + icon + color (30.2 dB now flags Over budget). Caveat: fixed 0.35 dB/km (1310 nm) only.",
            pt: "PASS (pós-calibração): checagem <= 28 dB alterna status com texto, ícone e cor (30,2 dB agora alerta Acima do limite). Ressalva: usa apenas 0,35 dB/km fixo (1310 nm).",
          },
        },
      ],
    },
  };

  const CARDS = [
    { word: "Olá", pron: "oh-LAH", lang: { en: "Portuguese", pt: "Português" }, mean: { en: "Hello", pt: "Oi / Olá" } },
    { word: "Bonjour", pron: "bohn-ZHOOR", lang: { en: "French", pt: "Francês" }, mean: { en: "Hello / Good day", pt: "Olá / Bom dia" } },
    { word: "こんにちは", pron: "kon-ni-chi-wa", lang: { en: "Japanese", pt: "Japonês" }, mean: { en: "Hello", pt: "Olá" } },
    { word: "Cześć", pron: "cheshch", lang: { en: "Polish", pt: "Polonês" }, mean: { en: "Hi!", pt: "Oi!" } },
    { word: "Ciao", pron: "chow", lang: { en: "Italian", pt: "Italiano" }, mean: { en: "Hi / Bye", pt: "Oi / Tchau" } },
    { word: "Hola", pron: "OH-lah", lang: { en: "Spanish", pt: "Espanhol" }, mean: { en: "Hello", pt: "Olá" } },
    { word: "Hello", pron: "heh-LOH", lang: { en: "English", pt: "Inglês" }, mean: { en: "Hello", pt: "Olá" } },
  ];

  /* ---------- DOM References ---------- */
  const promptBtns = [...root.querySelectorAll(".lab-prompt-btn")];
  const verBtns = [...root.querySelectorAll("[data-ver]")];
  const calBtns = [...root.querySelectorAll(".lab-cal__btn")];
  const promptTextEl = document.getElementById("labPromptText");
  const previewWrap = document.getElementById("labPreviewWrap");
  const verBadge = document.getElementById("labVerBadge");
  const appMount = document.getElementById("labAppMount");
  const scoreEl = document.getElementById("labScore");
  const deltaEl = document.getElementById("labDelta");
  const critiqueEl = document.getElementById("labCritique");
  const calNoteEl = document.getElementById("labCalNote");
  const climbBtn = document.getElementById("labClimbBtn");
  const bars = [
    [document.getElementById("labValLogic"), document.getElementById("labBarLogic")],
    [document.getElementById("labValUx"), document.getElementById("labBarUx")],
    [document.getElementById("labValA11y"), document.getElementById("labBarA11y")],
  ];

  const VALID_PROMPTS = new Set(Object.keys(SCENARIOS));
  const readUrlState = () => {
    try {
      const p = new URLSearchParams(location.search);
      const pr = p.get("prompt");
      const vr = Number(p.get("v"));
      return {
        prompt: pr && VALID_PROMPTS.has(pr) ? pr : "timer",
        ver: vr === 0 || vr === 1 || vr === 2 ? vr : 0,
      };
    } catch {
      return { prompt: "timer", ver: 0 };
    }
  };
  const syncUrl = () => {
    try {
      const url = new URL(location.href);
      if (state.prompt === "timer" && state.ver === 0) {
        url.searchParams.delete("prompt");
        url.searchParams.delete("v");
      } else {
        url.searchParams.set("prompt", state.prompt);
        url.searchParams.set("v", String(state.ver));
      }
      history.pushState(null, "", url);
    } catch {}
  };

  const initial = readUrlState();
  const state = { prompt: initial.prompt, ver: initial.ver, vote: null };
  let cleanupApp = null;
  let pulseTimer = null;
  let prevPrompt = null;
  let prevAvg = null;
  let prevScores = null;
  let odometerRaf = null;
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Micro-App Renderers (100% Interactive Vanilla DOM) ---------- */
  function mountTimer(ver, lang) {
    const t = UI[lang];
    const timers = [];
    const clearAll = () => { while (timers.length) clearInterval(timers.pop()); };

    if (ver === 0) {
      let secs = 1500;
      appMount.innerHTML = `<div class="ma-raw"><div class="ma-raw__num" id="maRawSec">1500s</div><button type="button" class="ma-raw__btn" id="maRawGo">${lang === "pt" ? "Ir" : "Go"}</button></div>`;
      const numEl = appMount.querySelector("#maRawSec");
      appMount.querySelector("#maRawGo").addEventListener("click", () => {
        // Intentional v0 bug: clicking again spawns another interval!
        timers.push(setInterval(() => {
          secs = Math.max(0, secs - 1);
          numEl.textContent = `${secs}s`;
        }, 1000));
      });
      return clearAll;
    }

    let total = 1500, left = 1500, active = false;
    const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    appMount.innerHTML = `
      <div class="ma-app ${ver === 2 ? "ma-app--v2" : ""}">
        ${ver === 2 ? `<div class="ma-presets"><button type="button" class="ma-pill is-on" aria-pressed="true" data-m="25">${t.focus}</button><button type="button" class="ma-pill" aria-pressed="false" data-m="5">${t.tea}</button></div>` : ""}
        <div class="ma-clock mono" id="maClock">${fmt(left)}</div>
        ${ver === 2 ? `<div class="ma-prog"><i id="maProgFill" style="width:100%"></i></div><p class="ma-status mono" id="maStatus" aria-live="polite">${t.rainIdle}</p>` : ""}
        <div class="ma-row">
          <button type="button" class="ma-btn ma-btn--accent" id="maToggle">${t.start}</button>
          <button type="button" class="ma-btn" id="maReset">${t.reset}</button>
        </div>
      </div>`;

    const clockEl = appMount.querySelector("#maClock");
    const toggleBtn = appMount.querySelector("#maToggle");
    const fillEl = appMount.querySelector("#maProgFill");
    const statusEl = appMount.querySelector("#maStatus");

    const sync = () => {
      clockEl.textContent = fmt(left);
      toggleBtn.textContent = active ? t.pause : t.start;
      if (fillEl) fillEl.style.width = `${(left / total) * 100}%`;
      if (statusEl) statusEl.textContent = active ? t.rainRun : left < total ? t.rainPaused : t.rainIdle;
    };

    toggleBtn.addEventListener("click", () => {
      if (active) { clearAll(); active = false; }
      else {
        active = true;
        timers.push(setInterval(() => {
          if (left > 0) left -= 1;
          else { clearAll(); active = false; }
          sync();
        }, 1000));
      }
      sync();
    });

    appMount.querySelector("#maReset").addEventListener("click", () => {
      clearAll(); active = false; left = total; sync();
    });

    appMount.querySelectorAll(".ma-pill").forEach((b) =>
      b.addEventListener("click", () => {
        clearAll(); active = false;
        total = Number(b.dataset.m) * 60; left = total;
        appMount.querySelectorAll(".ma-pill").forEach((p) => {
          const on = p === b;
          p.classList.toggle("is-on", on);
          p.setAttribute("aria-pressed", String(on));
        });
        sync();
      })
    );
    return clearAll;
  }

  function mountCards(ver, lang) {
    const t = UI[lang];
    if (ver === 0) {
      let open = false;
      appMount.innerHTML = `<div class="ma-raw"><div class="ma-raw__card" id="maRawCard">Olá</div></div>`;
      const card = appMount.querySelector("#maRawCard");
      card.addEventListener("click", () => { open = !open; card.textContent = open ? "Olá = Hello (PT)" : "Olá"; });
      return null;
    }

    let idx = 0, flipped = false;
    const mastered = new Set();
    appMount.innerHTML = `
      <div class="ma-app ${ver === 2 ? "ma-app--v2" : ""}">
        <div class="ma-meta mono"><span id="maIdx">1 / ${CARDS.length}</span>${ver === 2 ? `<span id="maMast">0 / ${CARDS.length} ${t.mastered}</span>` : ""}</div>
        <button type="button" class="ma-flash" id="maFlash" aria-pressed="false"></button>
        <div class="ma-row">
          ${ver === 2 ? `<button type="button" class="ma-btn ma-btn--accent" id="maGot">${t.gotIt}</button>` : ""}
          <button type="button" class="ma-btn" id="maNext">${t.nextCard}</button>
        </div>
      </div>`;

    const flash = appMount.querySelector("#maFlash");
    const idxEl = appMount.querySelector("#maIdx");
    const mastEl = appMount.querySelector("#maMast");

    const draw = () => {
      const c = CARDS[idx];
      flash.setAttribute("aria-pressed", String(flipped));
      flash.classList.toggle("is-flipped", flipped);
      flash.innerHTML = flipped
        ? `<span class="ma-flash__lang mono">${c.lang[lang]}</span><strong>${c.mean[lang]}</strong>${ver === 2 ? `<span class="ma-flash__pron mono">/${c.pron}/</span>` : ""}`
        : `<strong>${c.word}</strong><span class="ma-flash__hint">${t.tapFlip}</span>`;
      idxEl.textContent = `${idx + 1} / ${CARDS.length}`;
      if (mastEl) mastEl.textContent = `${mastered.size} / ${CARDS.length} ${t.mastered}`;
    };

    flash.addEventListener("click", () => { flipped = !flipped; draw(); });
    appMount.querySelector("#maNext").addEventListener("click", () => { idx = (idx + 1) % CARDS.length; flipped = false; draw(); });
    appMount.querySelector("#maGot")?.addEventListener("click", () => {
      mastered.add(idx); idx = (idx + 1) % CARDS.length; flipped = false; draw();
    });
    draw();
    return null;
  }

  function mountCoffee(ver, lang) {
    const t = UI[lang];
    if (ver === 0) {
      appMount.innerHTML = `<div class="ma-raw"><input type="number" inputmode="decimal" aria-label="${t.doseLabel}" class="ma-raw__in" id="maRawDose" value="18" /><div class="ma-raw__num" id="maRawOut">36g</div></div>`;
      const inp = appMount.querySelector("#maRawDose");
      const out = appMount.querySelector("#maRawOut");
      inp.addEventListener("input", () => { out.textContent = `${parseFloat(inp.value) * 2}g`; });
      return null;
    }

    const presets = [
      { ratio: 1.5, time: "22–25s" },
      { ratio: 2.0, time: "26–30s" },
      { ratio: 3.0, time: "32–36s" },
    ];
    let dose = 18, styleIdx = 1;
    appMount.innerHTML = `
      <div class="ma-app ${ver === 2 ? "ma-app--v2" : ""}">
        <div class="ma-presets">${t.styles.map((s, i) => `<button type="button" class="ma-pill ${i === 1 ? "is-on" : ""}" aria-pressed="${i === 1 ? "true" : "false"}" data-si="${i}">${s}</button>`).join("")}</div>
        <div class="ma-slider-row">
          <label for="maDose">${t.doseLabel}</label>
          <span class="mono" id="maDoseVal">18g</span>
        </div>
        <input id="maDose" class="ma-range" type="range" min="14" max="22" step="0.5" value="18" />
        <div class="ma-yield-grid">
          <div><span class="ma-mini">${t.yieldLabel}</span><strong class="mono" id="maYield">36g</strong></div>
          ${ver === 2 ? `<div><span class="ma-mini">${t.timeLabel}</span><strong class="mono" id="maTime">26–30s</strong></div>` : ""}
        </div>
        ${ver === 2 ? `<div class="ma-ratio-bar"><span id="maBarCoffee"></span><span id="maBarWater"></span></div>` : ""}
      </div>`;

    const doseIn = appMount.querySelector("#maDose");
    const doseVal = appMount.querySelector("#maDoseVal");
    const yieldEl = appMount.querySelector("#maYield");
    const timeEl = appMount.querySelector("#maTime");
    const barC = appMount.querySelector("#maBarCoffee");
    const barW = appMount.querySelector("#maBarWater");

    const draw = () => {
      const p = presets[styleIdx];
      const y = Math.round(dose * p.ratio);
      doseVal.textContent = `${dose}g`;
      yieldEl.textContent = `${y}g`;
      if (timeEl) timeEl.textContent = p.time;
      if (barC && barW) {
        const pct = Math.round((1 / (1 + p.ratio)) * 100);
        barC.style.width = `${pct}%`;
        barW.style.width = `${100 - pct}%`;
      }
    };

    doseIn.addEventListener("input", () => { dose = Number(doseIn.value); draw(); });
    appMount.querySelectorAll(".ma-pill").forEach((b) =>
      b.addEventListener("click", () => {
        styleIdx = Number(b.dataset.si);
        appMount.querySelectorAll(".ma-pill").forEach((p) => {
          const on = p === b;
          p.classList.toggle("is-on", on);
          p.setAttribute("aria-pressed", String(on));
        });
        draw();
      })
    );
    draw();
    return null;
  }

  function mountFiber(ver, lang) {
    const t = UI[lang];
    const calcLoss = (km, sp) => Math.round((km * 35 + sp * 10) / 10) / 10;
    const fmtLoss = (n) => (lang === "pt" ? n.toFixed(1).replace(".", ",") : n.toFixed(1));
    const budget = 28;

    if (ver === 0) {
      appMount.innerHTML = `<div class="ma-raw">
        <div class="ma-row">
          <input type="number" inputmode="decimal" aria-label="${t.kmLabel}" class="ma-raw__in" id="maRawKm" value="85" />
          <input type="number" inputmode="numeric" aria-label="${t.spliceLabel}" class="ma-raw__in" id="maRawSp" value="4" />
        </div>
        <div class="ma-raw__num" id="maRawLoss">${fmtLoss(calcLoss(85, 4))} dB</div>
      </div>`;
      const kmIn = appMount.querySelector("#maRawKm");
      const spIn = appMount.querySelector("#maRawSp");
      const out = appMount.querySelector("#maRawLoss");
      const drawRaw = () => {
        const val = calcLoss(parseFloat(kmIn.value), parseFloat(spIn.value));
        out.textContent = Number.isNaN(val) ? "NaN dB" : `${fmtLoss(val)} dB`;
      };
      kmIn.addEventListener("input", drawRaw);
      spIn.addEventListener("input", drawRaw);
      return null;
    }

    let km = 85, splices = 4;
    appMount.innerHTML = `
      <div class="ma-app ${ver === 2 ? "ma-app--v2" : ""}">
        <span class="ma-badge ma-badge--ok mono" id="maFiberBadge" aria-live="polite">${t.linkOk}</span>
        <div class="ma-slider-row">
          <label for="maKm">${t.kmLabel}</label>
          <span class="mono" id="maKmVal">85 km</span>
        </div>
        <input id="maKm" class="ma-range" type="range" min="10" max="100" step="1" value="85" />
        <div class="ma-slider-row">
          <label for="maSp">${t.spliceLabel}</label>
          <span class="mono" id="maSpVal">4</span>
        </div>
        <input id="maSp" class="ma-range" type="range" min="0" max="20" step="1" value="4" />
        <div class="ma-yield-grid">
          <div><span class="ma-mini">${t.lossLabel}</span><strong class="mono" id="maLossVal">30.2 dB</strong></div>
          <div><span class="ma-mini">${t.budgetLabel}</span><strong class="mono">${budget} dB</strong></div>
        </div>
        <div class="ma-meter" aria-hidden="true"><i id="maFiberFill"></i></div>
      </div>`;

    const kmIn = appMount.querySelector("#maKm");
    const spIn = appMount.querySelector("#maSp");
    const kmVal = appMount.querySelector("#maKmVal");
    const spVal = appMount.querySelector("#maSpVal");
    const lossVal = appMount.querySelector("#maLossVal");
    const badge = appMount.querySelector("#maFiberBadge");
    const fill = appMount.querySelector("#maFiberFill");

    const draw = () => {
      const loss = calcLoss(km, splices);
      const diff = Math.abs(budget - loss);
      const over = loss > budget;
      kmVal.textContent = `${km} km`;
      spVal.textContent = String(splices);
      lossVal.textContent = `${fmtLoss(loss)} dB`;
      fill.style.width = `${Math.min(100, (loss / 36) * 100)}%`;

      if (ver === 1) {
        // Intentional v1 bug: polished UI hardcodes green Link OK even above 28 dB.
        badge.className = "ma-badge ma-badge--ok mono";
        badge.textContent = t.linkOk;
        fill.className = "is-ok";
      } else {
        badge.className = `ma-badge ${over ? "ma-badge--warn" : "ma-badge--ok"} mono`;
        badge.textContent = over
          ? `${t.linkOver} (+${fmtLoss(diff)} dB)`
          : `${t.linkOk} (+${fmtLoss(diff)} dB ${t.marginWord})`;
        fill.className = over ? "is-warn" : "is-ok";
      }
    };

    kmIn.addEventListener("input", () => { km = Number(kmIn.value); draw(); });
    spIn.addEventListener("input", () => { splices = Number(spIn.value); draw(); });
    draw();
    return null;
  }

  function renderCal() {
    const lang = getLang();
    const ui = UI[lang];
    const v = SCENARIOS[state.prompt].versions[state.ver];
    calBtns.forEach((b) => {
      const on = b.dataset.vote === state.vote;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    if (state.vote === "up") calNoteEl.textContent = v.calOverride?.up?.[lang] || ui.calUp;
    else if (state.vote === "down") calNoteEl.textContent = v.calOverride?.down?.[lang] || ui.calDown;
    else calNoteEl.textContent = "";
    const caught = state.prompt === "fiber" && state.ver === 1 && state.vote === "down";
    critiqueEl.classList.toggle("is-caught", caught);
  }

  /* ---------- Render Orchestration ---------- */
  function render({ pulse = false } = {}) {
    const lang = getLang();
    const ui = UI[lang];
    const sc = SCENARIOS[state.prompt];
    const v = sc.versions[state.ver];

    promptBtns.forEach((b) => {
      const on = b.dataset.prompt === state.prompt;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    verBtns.forEach((b) => {
      const on = Number(b.dataset.ver) === state.ver;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });

    promptTextEl.textContent = sc.prompt[lang];
    verBadge.textContent = v.badgeOverride?.[lang] || ui.badges[state.ver];
    verBadge.dataset.v = String(state.ver);

    const avg = Math.round((v.scores[0] + v.scores[1] + v.scores[2]) / 3);
    const samePrompt = prevPrompt === state.prompt && prevAvg !== null;
    scoreEl.dataset.tier = avg >= 90 ? "high" : avg >= 70 ? "mid" : "low";

    if (odometerRaf) { cancelAnimationFrame(odometerRaf); odometerRaf = null; }

    if (deltaEl) {
      if (samePrompt && avg !== prevAvg) {
        const d = avg - prevAvg;
        deltaEl.textContent = d > 0 ? `+${d}` : String(d);
        deltaEl.className = `lab-delta mono is-show ${d > 0 ? "lab-delta--up" : "lab-delta--down"}`;
      } else if (!samePrompt) {
        deltaEl.textContent = "";
        deltaEl.className = "lab-delta mono";
      }
    }

    v.scores.forEach((val, i) => { bars[i][1].style.width = `${val}%`; });

    if (samePrompt && !reducedMotion() && (avg !== prevAvg || v.scores.some((val, i) => val !== prevScores[i]))) {
      const fromAvg = prevAvg;
      const fromScores = prevScores.slice();
      const start = performance.now();
      const dur = 220;
      const tick = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const e = 1 - Math.pow(1 - t, 3);
        scoreEl.textContent = `${Math.round(fromAvg + (avg - fromAvg) * e)} / 100`;
        v.scores.forEach((val, i) => {
          bars[i][0].textContent = String(Math.round(fromScores[i] + (val - fromScores[i]) * e));
        });
        if (t < 1) odometerRaf = requestAnimationFrame(tick);
        else odometerRaf = null;
      };
      odometerRaf = requestAnimationFrame(tick);
    } else {
      scoreEl.textContent = `${avg} / 100`;
      v.scores.forEach((val, i) => { bars[i][0].textContent = String(val); });
    }

    prevPrompt = state.prompt;
    prevAvg = avg;
    prevScores = v.scores.slice();

    critiqueEl.textContent = v.critique[lang];
    climbBtn.textContent = ui.climb[state.ver];
    renderCal();

    if (cleanupApp) { cleanupApp(); cleanupApp = null; }
    if (state.prompt === "timer") cleanupApp = mountTimer(state.ver, lang);
    else if (state.prompt === "cards") cleanupApp = mountCards(state.ver, lang);
    else if (state.prompt === "fiber") cleanupApp = mountFiber(state.ver, lang);
    else cleanupApp = mountCoffee(state.ver, lang);

    if (pulse) {
      previewWrap.classList.remove("is-upgraded");
      void previewWrap.offsetWidth;
      previewWrap.classList.add("is-upgraded");
      clearTimeout(pulseTimer);
      pulseTimer = setTimeout(() => previewWrap.classList.remove("is-upgraded"), 650);
    }
  }

  /* ---------- Events ---------- */
  const bindArrows = (btns) => {
    btns.forEach((b, i) => {
      b.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const next = btns[(i + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length];
        next.focus();
        next.click();
      });
    });
  };
  bindArrows(promptBtns);
  bindArrows(verBtns);

  promptBtns.forEach((b) =>
    b.addEventListener("click", () => {
      if (state.prompt === b.dataset.prompt && state.ver === 0) return;
      state.prompt = b.dataset.prompt;
      state.ver = 0;
      state.vote = null;
      syncUrl();
      render();
    })
  );

  verBtns.forEach((b) =>
    b.addEventListener("click", () => {
      const next = Number(b.dataset.ver);
      if (next === state.ver) return;
      const upgraded = next > state.ver;
      state.ver = next;
      state.vote = null;
      syncUrl();
      render({ pulse: upgraded });
    })
  );

  climbBtn.addEventListener("click", () => {
    const upgraded = state.ver < 2;
    state.ver = (state.ver + 1) % 3;
    state.vote = null;
    syncUrl();
    render({ pulse: upgraded });
  });

  calBtns.forEach((b) =>
    b.addEventListener("click", () => {
      state.vote = state.vote === b.dataset.vote ? null : b.dataset.vote;
      renderCal();
    })
  );

  window.addEventListener("popstate", () => {
    const next = readUrlState();
    state.prompt = next.prompt;
    state.ver = next.ver;
    state.vote = null;
    render();
  });

  window.addEventListener("langchange", () => render());
  render();
})();
