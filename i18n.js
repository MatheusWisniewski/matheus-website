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
      "t1": "Sobre",
      "t2": "Experiência",
      "t4": "Formação",
      "t5": "Idiomas",
      "t6": "Contato",
      "t7": "<span class=\"pulse-dot\"></span> Engenheiro de Software @ Google DeepMind",
      "t8": "Olá, sou o <span class=\"gradient-text\">Matheus Wisniewski</span>.",
      "t9": "Construo as interfaces que conectam pessoas à IA de ponta.",
      "t10": "Conhecer meu trabalho",
      "t13": "Sobre mim",
      "t14": "Sou <strong>Engenheiro de Software Full Stack</strong> no <strong>Google DeepMind</strong>, em Londres, onde desenvolvo o <a href=\"https://ai.dev/build\" target=\"_blank\" rel=\"noopener\" class=\"inline-link\">Google AI Studio Build</a> — nossa plataforma de <em>vibe coding</em> que transforma prompts em aplicações completas — e os pipelines de <strong>avaliação com LLM-as-a-judge</strong> que melhoram continuamente a qualidade dos apps gerados.",
      "t15": "Mesmo lidando com desafios bem técnicos, tenho facilidade para me conectar com as pessoas e gosto muito de apresentar para grandes públicos. Meu lado empreendedor me leva a buscar soluções criativas para problemas difíceis.",
      "t16": "Minha trajetória passa por engenharia de controle e automação, óptica, sistemas aeroportuários, dashboards para o mercado financeiro, parcerias no YouTube e agora IA generativa — além do <strong>mestrado (MSc) em Integrated Machine Learning Systems que estou cursando na UCL</strong>.",
      "t17": "🗣️ Estudar idiomas",
      "t18": "🧘 Meditação",
      "t19": "📚 Leitura",
      "t20": "🏃 Corrida",
      "t21": "🏊 Natação",
      "t22": "Anos desenvolvendo software",
      "t23": "Idiomas falados",
      "t24": "Países onde morei e trabalhei",
      "t25": "Início no Google DeepMind",
      "t26": "Engenheiro de Software",
      "t26_co": "Google DeepMind · Londres, Reino Unido",
      "t27": "Engenheiro de Software Full Stack na área de IA Generativa, desenvolvendo a arquitetura de produto e os pipelines automatizados de avaliação por trás do <a href=\"https://ai.dev/build\" target=\"_blank\" rel=\"noopener\" class=\"inline-link\"><strong>Google AI Studio Build</strong> (ai.dev/build)</a> — a plataforma de <em>vibe coding</em> do Google AI Studio que transforma prompts em aplicações web completas.",
      "t27_h1": "Plataforma de Vibe Coding · UI e Backend",
      "t27_p1": "Desenvolvi de ponta a ponta os fluxos de interface e a orquestração de backend que sustentam a geração de apps por prompt, sandboxes em tempo real e o refinamento iterativo de código.",
      "t27_h2": "Pipeline de Evals · Hill Climbing com LLM-as-a-Judge",
      "t27_tag2": "LLM-as-a-Judge",
      "t27_p2": "Implementei pipelines automatizados de avaliação com LLM-as-a-judge para guiar melhorias contínuas (hill climbing) na qualidade dos apps gerados — avaliando compilação, UX e funcionamento.",
      "t28_eval": "Evals com LLM",
      "t28": "IA Generativa",
      "t29": "Partner Technology Manager · YouTube",
      "t30": "Atuei na frente técnica com os maiores parceiros de mídia do Reino Unido no YouTube — automações via API, upload em massa de vídeos, transmissões ao vivo, análise de dados e proteção de direitos autorais via Content ID. Criei dashboards internos, fiz a ponte com os times de produto, automatizei operações de parceiros e levei novas iniciativas da ideia ao lançamento.",
      "t31": "Engenheiro de Software Front-End · ML (projeto 20%)",
      "t32": "Interface de uma ferramenta de rotulagem de dados para machine learning.",
      "t33": "Engenheiro de Software Front-End · NBU (projeto 20%)",
      "t34": "Portal interno de busca para facilitar o acesso e a descoberta do acervo de pesquisas do Google.",
      "t35": "Análise de Dados",
      "t36": "Engenheiro JavaScript Sênior",
      "t37": "Luxoft · Cracóvia, Polônia",
      "t38": "Desenvolvi dashboards de investimentos e análise de dados para o mercado financeiro.",
      "t39": "Engenheiro de Software Front-End (Angular)",
      "t40": "James Delivery · Curitiba, Brasil",
      "t41": "Desenvolvi o dashboard interno de operações de entrega, o aplicativo web e desktop para estabelecimentos parceiros (pedidos, financeiro e cardápios) e o site institucional da empresa.",
      "t42": "Desenvolvedor de Software (C++ / iOS)",
      "t43": "CINQ Technologies · Curitiba, Brasil",
      "t44": "Desenvolvi software de mensageria para sistemas aeroportuários e um app de rastreamento de bagagens para iPad, trabalhando em times Scrum com comunicação em inglês.",
      "t45": "Estagiário de Engenharia de Telecomunicações",
      "t46": "Prestei suporte técnico a projetos FTTH (Fiber to the Home) na América Latina, elaborei diagramas de redes ópticas passivas e desenvolvi automações em VBA.",
      "t47": "Redes Ópticas",
      "t48": "Iniciação Científica e Monitoria",
      "t49": "UTFPR · Curitiba, Brasil",
      "t50": "Pesquisei e desenvolvi um sistema óptico para medição de ressonância de plásmons de superfície (com fomento da Fundação Araucária). Atuei como monitor de Cálculo IV — transformadas de Fourier e Laplace.",
      "t51": "Óptica",
      "t52": "Pesquisa",
      "t53": "Matemática",
      "t64": "Em andamento",
      "t65": "Mestrado (MSc) em Integrated Machine Learning Systems",
      "t66": "Especialização em Engenharia de Software",
      "t67": "Graduação em Engenharia Óptica",
      "t68": "Institut d'Optique · França <span class=\"muted\">— bolsista do Ciência sem Fronteiras</span>",
      "t69": "Graduação em Engenharia de Controle e Automação",
      "t70": "Universidade Tecnológica Federal do Paraná (UTFPR) <span class=\"muted\">— melhor aluno da turma de 2016</span>",
      "t71": "🏆 Prêmios e reconhecimentos",
      "t72": "Melhor aluno da turma de Engenharia de Controle e Automação (2016)",
      "t73": "Bolsista integral do programa Ciência sem Fronteiras",
      "t74": "1º lugar (Grupo A) — 32º Concurso de Oratória em Japonês do Paraná <span class=\"muted\">(パラナ・スピーチ・コンテスト)</span>",
      "t75": "3º lugar — Startup Weekend Education Curitiba",
      "t76": "2º lugar — Hackathon Copel",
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
      "t91": "Vamos construir algo <span class=\"gradient-text\">inteligente</span>.",
      "t92": "Seja para falar de IA, produto ou bater um papo em qualquer um dos sete idiomas — é só me escrever.",
      "contact_mailto": "mailto:oi@matheuswisniewski.com",
      "contact_email": "oi@matheuswisniewski.com",
      "t93": "Conectar no LinkedIn",
      "t94": "Londres, Reino Unido",
      "lab_nav": "Lab",
      "lab_title": "Como a IA escreve",
      "lab_lead": "No dia a dia trabalho no <a href=\"https://ai.dev/build\" target=\"_blank\" rel=\"noopener\" class=\"inline-link\">Google AI Studio Build</a> e em evals com LLM-as-a-judge — abaixo preparei uma demonstração interativa (e simplificada) dos três passos por trás de cada resposta de IA, feita para qualquer pessoa curiosa.",
      "lab_modes_aria": "Três passos de como a IA escreve",
      "lab_s1": "1 · Quebrar em pedaços",
      "lab_s2": "2 · Conectar pistas",
      "lab_s3": "3 · Prever a próxima palavra",
      "lab_tok_label": "Digite qualquer frase — teste seu nome ou um emoji:",
      "lab_tok_ph": "Digite qualquer frase — teste seu nome ou um emoji!",
      "lab_view_aria": "Modo de exibição",
      "lab_v_pieces": "Pedaços",
      "lab_v_nums": "IDs ilustrativos",
      "lab_attn_prompt": "Toque na palavra em destaque para inverter o sentido — ou clique em qualquer palavra para ver o foco mudar",
      "lab_mood_aria": "Estilo de resposta",
      "lab_m_safe": "Seguro",
      "lab_m_bal": "Equilibrado",
      "lab_m_wild": "Criativo",
      "lab_pred_hint": "Clique em qualquer opção acima para continuar — ou deixe a IA sortear",
      "lab_pred_reset": "Recomeçar",
      "lab_pred_roll": "Sortear próxima",
      "a1": "Voltar ao topo",
      "a2": "Abrir ou fechar menu",
      "a3": "Rolar para baixo",
      "a4": "Foto de Matheus Wisniewski",
      "a6": "Pausar ou retomar animação de saudação"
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
      description: "Matheus Wisniewski — Engenheiro de Software Full Stack no Google DeepMind, em Londres. Desenvolvendo o Google AI Studio Build (ai.dev/build) e pipelines de avaliação com LLM-as-a-judge.",
      ogTitle: "Matheus Wisniewski — Engenheiro de Software @ Google DeepMind",
      ogDescription: "Construindo as interfaces que conectam pessoas à IA de ponta.",
      htmlLang: "pt-BR",
    },
  };

  // Dynamic strings consumed by script.js
  const DYN = {
    en: {
      typed: [
        "Building Google AI Studio Build (ai.dev/build)",
        "Hill-climbing app quality via LLM-as-a-judge",
        "Angular · TypeScript · Kotlin · Python",
        "MSc Integrated ML Systems @ UCL",
        "7 languages spoken — currently learning 日本語",
      ],
      switchLabel: "Switch to Portuguese",
    },
    pt: {
      typed: [
        "Desenvolvendo o Google AI Studio Build (ai.dev/build)",
        "Melhorando apps gerados com LLM-as-a-judge",
        "Angular · TypeScript · Kotlin · Python",
        "Mestrado em Integrated ML Systems @ UCL",
        "Falo 7 idiomas — aprendendo 日本語",
      ],
      switchLabel: "Mudar para inglês",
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
