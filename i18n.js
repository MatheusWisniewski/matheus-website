/*
 * Lightweight EN / PT-BR switcher.
 * English lives in the HTML (source of truth); this file only holds Portuguese.
 * - [data-i18n="key"]            -> innerHTML swapped
 * - [data-i18n-attr="attr:key;"] -> attributes swapped
 * - .date elements               -> month names / "Present" localised
 * - img[alt$=" logo"]            -> alt localised
 * Choice priority: ?lang= param > localStorage > browser language (pt*) / Brazil timezone > English.
 */
(() => {
  "use strict";

  const PT = {
      "skip_link": "Ir para o conteúdo",
      "t1": "Sobre",
      "t2": "Experiência",
      "t4": "Formação",
      "t5": "Idiomas",
      "t6": "Contato",
      "t7": "Engenheiro de Software · Londres",
      "t8": "Olá, sou o <span class=\"nowrap\">Matheus Wisniewski.</span>",
      "t9": "Construindo as interfaces onde pessoas encontram IA de fronteira: o Google AI Studio Build e os juízes de LLM que avaliam seus apps.",
      "t10": "Meu trabalho",
      "t13": "Sobre mim",
      "t14": "Passei minha carreira na fronteira entre sinais complexos do mundo real e sistemas que precisam interpretá-los — de ressonância de plásmons em Curitiba e óptica na França a sistemas aeroportuários, fintech na Cracóvia e os maiores parceiros do YouTube no Reino Unido.",
      "t16": "Hoje, no <strong>Google DeepMind</strong> em Londres, desenvolvo o <a href=\"https://ai.dev/build\" target=\"_blank\" rel=\"noopener\" class=\"inline-link\">Google AI Studio Build</a> e as avaliações com <strong>LLM-as-a-judge</strong> que ensinam modelos a reconhecer bom software, enquanto curso o <strong>mestrado (MSc) em Integrated Machine Learning Systems na UCL</strong>.",
      "t17": "Estudar idiomas",
      "t18": "Meditação",
      "t19": "Leitura",
      "t20": "Corrida",
      "t21": "Natação",
      "t22": "Anos desenvolvendo software",
      "t23": "Idiomas · 4 fluentes, 3 em estudo",
      "t24": "Países onde morei e trabalhei",
      "t25_num": "1º",
      "t25": "Concurso de Oratória em Japonês do Paraná",
      "t26": "Engenheiro de Software",
      "t26_co": "Google DeepMind · Londres, Reino Unido",
      "t27_h1": "Plataforma de Vibe Coding · UI e Backend",
      "t27_p1": "Projetei os fluxos de interface e o pipeline de backend por trás do <a href=\"https://ai.dev/build\" target=\"_blank\" rel=\"noopener\" class=\"inline-link\">ai.dev/build</a> — geração de apps por prompt, sandboxes no navegador e refinamento iterativo de código.",
      "t27_h2": "Pipeline de Evals · Hill Climbing com LLM-as-a-Judge",
      "t27_tag2": "LLM-as-a-Judge",
      "t27_p2": "Implementei pipelines automatizados com LLM-as-a-judge guiados por rubricas para medir e evoluir apps gerados — em compilação, UX e comportamento interativo real.",
      "t28_eval": "Evals com LLM",
      "t28": "IA Generativa",
      "t29": "Partner Technology Manager · YouTube",
      "t30": "Liderei a frente técnica com os maiores parceiros de mídia do Reino Unido no YouTube — automações via API, ingestão de vídeos em massa, transmissões ao vivo, analytics e proteção de direitos autorais via Content ID. Criei dashboards internos e automatizei operações recorrentes de parceiros.",
      "t31": "Engenheiro de Software Front-End · ML (projeto 20%)",
      "t32": "Interface de uma ferramenta de rotulagem de dados para machine learning.",
      "t33": "Engenheiro de Software Front-End · NBU (projeto 20%)",
      "t34": "Portal interno de busca para facilitar o acesso e a descoberta do acervo de pesquisas do Google.",
      "t35": "Análise de Dados",
      "earlier_title": "Experiências anteriores · Engenharia e Pesquisa",
      "earlier_co": "Polônia e Brasil",
      "earlier_h1": "Interfaces para Fintech e Delivery · Luxoft &amp; James Delivery",
      "earlier_p1": "Criei dashboards de análise de investimentos para o mercado financeiro na Cracóvia, além do painel de operações de entrega, apps web/Electron para estabelecimentos e site institucional em Curitiba.",
      "earlier_h2": "Sistemas Aeroportuários e Redes Ópticas · CINQ &amp; Furukawa",
      "earlier_p2": "Projetei software de mensageria aeroportuária e app de rastreamento de bagagens para iPad em C++/Objective-C; apoiei projetos FTTH pela América Latina com diagramas PON e automações em VBA.",
      "earlier_h3": "Pesquisa em Óptica e Monitoria · UTFPR",
      "earlier_p3": "Pesquisei e montei um sistema óptico para medir ressonância de plásmons de superfície (fomento da Fundação Araucária) e fui monitor de Cálculo IV — transformadas de Fourier e Laplace.",
      "t51": "Óptica",
      "t64": "Em andamento",
      "t65": "Mestrado (MSc) em Integrated Machine Learning Systems",
      "t66": "Especialização em Engenharia de Software",
      "t67": "Graduação em Engenharia Óptica",
      "t68": "Institut d'Optique · França <span class=\"muted\">— bolsista do Ciência sem Fronteiras</span>",
      "t69": "Graduação em Engenharia de Controle e Automação",
      "t70": "Universidade Tecnológica Federal do Paraná (UTFPR) <span class=\"muted\">— melhor aluno da turma de 2016</span>",
      "t71": "Prêmios e reconhecimentos",
      "t74": "1º lugar (Grupo A) — 32º Concurso de Oratória em Japonês do Paraná <span class=\"muted\">(パラナ・スピーチ・コンテスト)</span>",
      "t75": "3º lugar — Startup Weekend Education Curitiba",
      "t76": "2º lugar — Hackathon Copel",
      "lang_lead": "Quatro fluentes (português, inglês, francês DALF C2 e espanhol) e três em evolução — incluindo japonês, que rendeu o 1º lugar no 32º Concurso de Oratória em Japonês do Paraná, e polonês aprendido na Cracóvia.",
      "t78": "Português",
      "t79": "Nativo",
      "t80": "Inglês",
      "t81": "Fluente · CPE",
      "t82": "Francês",
      "t83": "Fluente · DALF C2",
      "t84": "Espanhol",
      "t85": "Fluente",
      "t86": "Japonês",
      "t87": "Intermediário · estudando",
      "t88": "Italiano",
      "t89": "Básico",
      "t90": "Polonês",
      "t91": "Mande um oi — em qualquer um dos sete idiomas.",
      "t92": "Vamos conversar sobre evals de LLM, interfaces para IA de fronteira, mudanças entre quatro países ou sotaque no japonês.",
      "contact_mailto": "mailto:oi@matheuswisniewski.com?subject=Ol%C3%A1%20Matheus",
      "contact_email": "oi@matheuswisniewski.com",
      "t93": "Conectar no LinkedIn",
      "t94": "Londres, Reino Unido",
      "lab_nav": "Lab",
      "lab_title": "Laboratório de controle: PID vs. rede neural",
      "lab_lead": "Minha primeira formação foi em engenharia de controle e automação; hoje construo sistemas de ML. Este é o problema clássico dos dois mundos: manter um pêndulo em pé sobre um carrinho. Ajuste um PID na mão ou veja uma pequena rede neural aprender o próprio controlador, ao vivo no seu navegador.",
      "lab_mode_aria": "Controlador",
      "lab_mode_nn": "Rede neural",
      "lab_push": "Empurrar o pêndulo",
      "lab_reset": "Reiniciar",
      "lab_canvas_aria": "Simulação de cart-pole: um carrinho num trilho equilibrando um pêndulo em pé. Use Empurrar o pêndulo para perturbá-lo.",
      "lab_r_time": "Equilibrado",
      "lab_r_best": "Recorde",
      "lab_r_angle": "Ângulo",
      "lab_r_cart": "Carrinho",
      "lab_plot_label": "Ângulo θ do pêndulo, últimos 10 s (tracejado: limite de queda de ±12°)",
      "lab_pid_note": "O PID só enxerga o ângulo θ do pêndulo, então nada impede o carrinho de ir derivando até o fim do trilho.",
      "lab_presets_aria": "Ganhos predefinidos",
      "lab_pre_slow": "Lento",
      "lab_pre_tuned": "Ajustado",
      "lab_pre_osc": "Oscilante",
      "lab_kp": "proporcional",
      "lab_ki": "integral",
      "lab_kd": "derivativo",
      "lab_nn_note": "Uma rede 4→6→1 enxerga o estado completo (x, ẋ, θ, θ̇). Ela começa com pesos aleatórios; a cada geração testa 24 mutações e fica com a que equilibra por mais tempo, mesmo levando um empurrão.",
      "lab_gen": "Geração",
      "lab_fit": "Melhor execução",
      "lab_curve_label": "Curva de aprendizado: segundos equilibrados (de 15) por geração",
      "lab_foot": "Cart-pole clássico (Barto, Sutton e Anderson, 1983) simulado a 50 Hz, com força limitada a ±15 N. Toque na cena para empurrar o pêndulo.",
      "a1": "Voltar ao topo",
      "a2": "Abrir ou fechar menu",
      "a4": "Foto de Matheus Wisniewski",
      "a6": "Pausar ou retomar animação de saudação",
      "copy_email": "Copiar e-mail"
  };

  const META = {
    en: {
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content || "",
      ogTitle: document.querySelector('meta[property="og:title"]')?.content || "",
      ogDescription: document.querySelector('meta[property="og:description"]')?.content || "",
      htmlLang: "en",
    },
    pt: {
      title: "Matheus Wisniewski — Engenheiro de Software @ Google DeepMind",
      description: "Matheus Wisniewski — Engenheiro de Software no Google DeepMind em Londres, construindo o Google AI Studio Build (ai.dev/build) e os pipelines de avaliação com LLM-as-a-judge que avaliam seus apps.",
      ogTitle: "Matheus Wisniewski — Engenheiro de Software @ Google DeepMind",
      ogDescription: "Construindo as interfaces onde pessoas encontram IA de fronteira.",
      htmlLang: "pt-BR",
    },
  };

  // Dynamic strings consumed by script.js
  const DYN = {
    en: {
      switchLabel: "Switch to Portuguese",
      copyEmail: "Copy email",
      copied: "Copied ✓",
    },
    pt: {
      switchLabel: "Mudar para inglês",
      copyEmail: "Copiar e-mail",
      copied: "Copiado ✓",
    },
  };

  const MONTHS = { Jan: "Jan", Feb: "Fev", Mar: "Mar", Apr: "Abr", May: "Mai", Jun: "Jun", Jul: "Jul", Aug: "Ago", Sep: "Set", Oct: "Out", Nov: "Nov", Dec: "Dez" };
  const ptDate = (s) => s.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (m) => MONTHS[m]).replace("Present", "Atual");

  // Snapshot English originals once
  const textEls = [...document.querySelectorAll("[data-i18n]")].map((el) => ({ el, en: el.innerHTML, key: el.dataset.i18n }));
  const attrEls = [...document.querySelectorAll("[data-i18n-attr]")].flatMap((el) =>
    el.dataset.i18nAttr.split(";").filter(Boolean).map((pair) => {
      const [attr, key] = pair.split(":");
      return { el, attr, key, en: el.getAttribute(attr) };
    })
  );
  const dateEls = [...document.querySelectorAll(".date")].map((el) => ({ el, en: el.textContent }));
  const logoAlts = [...document.querySelectorAll('img[alt$=" logo"]')].map((el) => ({ el, en: el.alt }));
  const descMeta = document.querySelector('meta[name="description"]');
  const ogTitleMeta = document.querySelector('meta[property="og:title"]');
  const ogDescMeta = document.querySelector('meta[property="og:description"]');

  function getInitial() {
    if (window.__LANG__ === "pt" || window.__LANG__ === "en") return window.__LANG__;
    const q = (new URLSearchParams(location.search).get("lang") || "").toLowerCase().slice(0, 2);
    if (q === "pt" || q === "en") return q;
    try {
      const saved = localStorage.getItem("lang");
      if (saved === "pt" || saved === "en") return saved;
    } catch {}
    const primary = ((navigator.languages && navigator.languages[0]) || navigator.language || "").toLowerCase();
    return primary.startsWith("pt") ? "pt" : "en";
  }

  let current = "en";

  function apply(lang, { persist = false } = {}) {
    current = lang;
    const pt = lang === "pt";
    textEls.forEach(({ el, en, key }) => { el.innerHTML = pt && PT[key] ? PT[key] : en; });
    attrEls.forEach(({ el, attr, key, en }) => el.setAttribute(attr, pt && PT[key] ? PT[key] : en));
    dateEls.forEach(({ el, en }) => { el.textContent = pt ? ptDate(en) : en; });
    logoAlts.forEach(({ el, en }) => { el.alt = pt ? "Logo " + en.replace(/ logo$/, "") : en; });

    document.documentElement.lang = META[lang].htmlLang;
    document.title = META[lang].title;
    if (descMeta) descMeta.content = META[lang].description;
    if (ogTitleMeta) ogTitleMeta.content = META[lang].ogTitle;
    if (ogDescMeta) ogDescMeta.content = META[lang].ogDescription;

    document.querySelectorAll(".lang-switch").forEach((btn) => {
      btn.setAttribute("aria-label", DYN[lang].switchLabel);
      btn.querySelectorAll("[data-lang]").forEach((s) => s.classList.toggle("is-active", s.dataset.lang === lang));
    });

    if (persist) { try { localStorage.setItem("lang", lang); } catch {} }
    window.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
  }

  window.I18N = {
    get lang() { return current; },
    t: (name) => DYN[current][name],
    set: (lang) => apply(lang, { persist: true }),
  };

  document.querySelectorAll(".lang-switch").forEach((btn) =>
    btn.addEventListener("click", () => {
      const next = current === "pt" ? "en" : "pt";
      apply(next, { persist: true });
      const url = new URL(location.href);
      if (url.searchParams.has("lang")) { url.searchParams.set("lang", next); history.replaceState(null, "", url); }
    })
  );

  apply(getInitial());
  document.documentElement.classList.remove("i18n-pending");
})();
