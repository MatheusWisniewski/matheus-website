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
          scores: [98, 96, 97],
          critique: {
            en: "Clean state guard, smooth progress indicator, quick Focus/Tea presets, and accessible status updates. Ready to ship.",
            pt: "Estado protegido, barra de progresso clara, atalhos de Foco/Chá e status acessível. Pronto para ir ao ar.",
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
          scores: [96, 97, 95],
          critique: {
            en: "Keyboard-accessible flip state, pronunciation hints for Japanese and Polish, and lightweight mastery tracking with zero clutter.",
            pt: "Virada acessível por teclado, dica de pronúncia em japonês e polonês e contador leve de domínio sem poluição visual.",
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
          scores: [99, 97, 98],
          critique: {
            en: "Zero invalid states, tactile dose slider with realistic extraction windows, and an immediate visual dose-to-yield proportion.",
            pt: "Zero estados inválidos, controle tátil de dose com janela realista de extração e proporção visual imediata.",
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

  function renderCal() {
    const ui = UI[getLang()];
    calBtns.forEach((b) => {
      const on = b.dataset.vote === state.vote;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    calNoteEl.textContent = state.vote === "up" ? ui.calUp : state.vote === "down" ? ui.calDown : "";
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
    verBadge.textContent = ui.badges[state.ver];
    verBadge.dataset.v = String(state.ver);

    const avg = Math.round((v.scores[0] + v.scores[1] + v.scores[2]) / 3);
    scoreEl.textContent = `${avg} / 100`;
    scoreEl.dataset.tier = avg >= 90 ? "high" : avg >= 70 ? "mid" : "low";
    v.scores.forEach((val, i) => {
      bars[i][0].textContent = String(val);
      bars[i][1].style.width = `${val}%`;
    });

    critiqueEl.textContent = v.critique[lang];
    climbBtn.textContent = ui.climb[state.ver];
    renderCal();

    if (cleanupApp) { cleanupApp(); cleanupApp = null; }
    if (state.prompt === "timer") cleanupApp = mountTimer(state.ver, lang);
    else if (state.prompt === "cards") cleanupApp = mountCards(state.ver, lang);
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
