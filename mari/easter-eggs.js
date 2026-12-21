/* =====================================================================
   NOSSA HISTÓRIA — 8 Easter Eggs + Caderninho Discreto de Segredos
   100% toque no iPhone Safari (multi-tap & long-press), sem teclado/hover.
   Aprovados: #1 (verso com declaração), #2, #3, #5, #6, #7, #8, #9.
   Excluídos: #4 (CHECK, MARI) e #10 (Cápsula do Futuro).
   ===================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "nossa_historia_ee_v1";

  const SECRETS = [
    {
      id: "verso",
      name: "Verso Secreto do Porta-Retrato",
      where: "Capa",
      hint: "clica duas vezes no porta-retrato da capa…",
    },
    {
      id: "visto",
      name: "Visto Azul Só Pra Você",
      where: "Cap. 01",
      hint: "alguém desativou o visto no WhatsApp…",
    },
    {
      id: "batata",
      name: "Chuva de Batata Sorriso",
      where: "Cap. 07",
      hint: "quem pediu Combo Kids merece aplausos",
    },
    {
      id: "enem",
      name: "Recurso ENEM: Nota 1000!",
      where: "Cap. 06",
      hint: "-40 pontos numa redação do ENEM?",
    },
    {
      id: "ladob",
      name: "Lado B das Estatísticas",
      where: "Cap. 11",
      hint: "segure num número pra virar a página",
    },
    {
      id: "coracoes",
      name: "Os Três Corações Acesos",
      where: "Cap. 08",
      hint: "toque 3 vezes nos três corações…",
    },
    {
      id: "bastidores",
      name: "Bastidores Proibidos de Março",
      where: "Cap. 03",
      hint: "segure um pouquinho em cima das 27 horas",
    },
    {
      id: "campainha",
      name: "A Campainha do Vizinho",
      where: "Topo",
      hint: "bata 5 vezes no coração… só cuidado pra não tocar no vizinho!",
    },
  ];

  const TOTAL = SECRETS.length;
  const unlocked = new Set(loadUnlocked());

  // DOM refs
  const trackerBtn = document.getElementById("eeTrackerBtn");
  const modalEl = document.getElementById("eeModal");
  const modalCard = document.getElementById("eeCard");
  const modalKicker = document.getElementById("eeKicker");
  const modalTitle = document.getElementById("eeTitle");
  const modalBody = document.getElementById("eeBody");
  const modalClose = document.getElementById("eeClose");
  const toastEl = document.getElementById("eeToast");

  let toastTimer = null;

  // -------------------------------------------------------------------
  // Persistence & Tracker
  // -------------------------------------------------------------------
  function loadUnlocked() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      const validIds = new Set(SECRETS.map((s) => s.id));
      return parsed.filter((id) => validIds.has(id));
    } catch {
      return [];
    }
  }

  function saveUnlocked() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(unlocked)));
    } catch {}
  }

  function updateTrackerUI(pulse) {
    if (!trackerBtn) return;
    if (unlocked.size === 0) {
      trackerBtn.classList.add("hidden");
      return;
    }
    trackerBtn.classList.remove("hidden");
    trackerBtn.textContent = unlocked.size === TOTAL ? `♥ ${TOTAL}/${TOTAL}` : `✨ ${unlocked.size}/${TOTAL}`;
    trackerBtn.classList.toggle("is-complete", unlocked.size === TOTAL);
    if (pulse) {
      trackerBtn.classList.remove("is-pulsing");
      void trackerBtn.offsetWidth;
      trackerBtn.classList.add("is-pulsing");
    }
  }

  function showToast(text, durationMs = 3400) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.remove("hidden", "is-visible");
    void toastEl.offsetWidth;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      setTimeout(() => toastEl.classList.add("hidden"), 280);
    }, durationMs);
  }

  function unlock(id) {
    const isNew = !unlocked.has(id);
    if (isNew) {
      unlocked.add(id);
      saveUnlocked();
      updateTrackerUI(true);
      if (unlocked.size === TOTAL) {
        showToast(`♥ ${TOTAL}/${TOTAL} • Mestra da Nossa História!`, 4200);
      } else {
        showToast(`✨ segredo ${unlocked.size}/${TOTAL} descoberto!`, 3000);
      }
    } else {
      updateTrackerUI(false);
    }
  }

  // -------------------------------------------------------------------
  // Modal Controls
  // -------------------------------------------------------------------
  function openModal({ kicker, title, bodyHtml, theme = "cream" }) {
    if (!modalEl || !modalCard) return;
    modalCard.className = `ee-card ee-theme-${theme}`;
    modalKicker.textContent = kicker || "segredo descoberto";
    modalTitle.textContent = title || "";
    modalBody.innerHTML = bodyHtml || "";
    modalEl.classList.remove("hidden");
  }

  function closeModal() {
    if (!modalEl) return;
    modalEl.classList.add("hidden");
  }

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalEl) {
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeModal();
    });
  }

  function openTrackerNotebook() {
    const doneCount = unlocked.size;
    const rows = SECRETS.map((s) => {
      const found = unlocked.has(s.id);
      return found
        ? `<li class="ee-list-item is-found">
            <span class="ee-check">✓</span>
            <div class="ee-item-txt">
              <strong>${s.name}</strong>
              <small>${s.where}</small>
            </div>
            <button type="button" class="ee-review-btn" data-ee-replay="${s.id}">rever</button>
          </li>`
        : `<li class="ee-list-item is-locked">
            <span class="ee-check">?</span>
            <div class="ee-item-txt">
              <strong>${s.where}</strong>
              <small>${s.hint}</small>
            </div>
          </li>`;
    }).join("");

    const badge = doneCount === TOTAL
      ? `<div class="ee-stamp ee-stamp-rose">♥ ${TOTAL}/${TOTAL} • Mestra da Nossa História</div>`
      : "";

    openModal({
      kicker: `caderninho de segredos • ${doneCount}/${TOTAL}`,
      title: doneCount === TOTAL ? "você achou todos os segredos!" : "segredos escondidos por aqui",
      theme: doneCount === TOTAL ? "gold" : "cream",
      bodyHtml: `${badge}<ul class="ee-list">${rows}</ul>`,
    });

    modalBody.querySelectorAll("[data-ee-replay]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.eeReplay;
        if (id === "enem") triggerEnem();
        else if (id === "coracoes") triggerCoracoes();
        else if (id === "bastidores") triggerBastidores();
        else if (id === "campainha") triggerCampainha();
        else if (id === "batata") triggerBatata();
        else {
          closeModal();
          const mapMsg = {
            verso: "Toque 2x no porta-retrato da capa pra virar ele!",
            visto: "Abra a aba WhatsApp do Cap. 01 pra ver o visto azul ✓✓!",
            ladob: "Abra o Cap. 11 e segure num número pra virar os cards!",
          };
          showToast(mapMsg[id] || "Volte no capítulo pra rever!");
        }
      });
    });
  }

  if (trackerBtn) trackerBtn.addEventListener("click", openTrackerNotebook);

  // -------------------------------------------------------------------
  // Touch-safe gesture helpers (iPhone Safari)
  // -------------------------------------------------------------------
  function onMultiTap(el, count, windowMs, cb, opts = {}) {
    if (!el) return;
    let taps = 0;
    let lastTs = 0;
    el.addEventListener("click", (e) => {
      if (opts.stopProp) e.stopPropagation();
      const now = Date.now();
      taps = now - lastTs <= windowMs ? taps + 1 : 1;
      lastTs = now;
      if (taps >= count) {
        taps = 0;
        lastTs = 0;
        cb(e);
      }
    });
  }

  function onLongPress(el, ms, cb, opts = {}) {
    if (!el) return;
    let timer = null;
    let startX = 0;
    let startY = 0;
    let fired = false;

    const clear = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };

    const start = (clientX, clientY, e) => {
      if (opts.stopProp) e.stopPropagation();
      fired = false;
      startX = clientX;
      startY = clientY;
      clear();
      timer = setTimeout(() => {
        fired = true;
        cb(e);
      }, ms);
    };

    const move = (clientX, clientY) => {
      if (!timer) return;
      if (Math.abs(clientX - startX) > 12 || Math.abs(clientY - startY) > 12) {
        clear();
      }
    };

    if (window.PointerEvent) {
      el.addEventListener("pointerdown", (e) => start(e.clientX, e.clientY, e));
      el.addEventListener("pointermove", (e) => move(e.clientX, e.clientY));
      el.addEventListener("pointerup", clear);
      el.addEventListener("pointercancel", clear);
      el.addEventListener("pointerleave", clear);
    } else {
      el.addEventListener("touchstart", (e) => {
        const t = e.changedTouches[0];
        start(t.clientX, t.clientY, e);
      }, { passive: true });
      el.addEventListener("touchmove", (e) => {
        const t = e.changedTouches[0];
        move(t.clientX, t.clientY);
      }, { passive: true });
      el.addEventListener("touchend", clear, { passive: true });
      el.addEventListener("touchcancel", clear, { passive: true });
    }

    el.addEventListener("click", (e) => {
      if (fired) {
        fired = false;
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  }

  // -------------------------------------------------------------------
  // #1 — Verso Secreto do Porta-Retrato (Capa)
  // -------------------------------------------------------------------
  const frame3dScene = document.getElementById("frame3dScene");
  const frame3d = document.getElementById("frame3d");
  const frame3dBack = document.getElementById("frame3dBack");
  const coverStamp = document.querySelector("#scene-cover .stamp-tag");

  let lastFlipTs = 0;

  function toggleFrameFlip() {
    if (!frame3d) return;
    const now = Date.now();
    if (now - lastFlipTs < 450) return;
    lastFlipTs = now;
    const isFlipped = frame3d.classList.toggle("is-flipped");
    if (frame3dScene) frame3dScene.classList.toggle("is-flipped", isFlipped);
    if (frame3dBack) frame3dBack.setAttribute("aria-hidden", isFlipped ? "false" : "true");
    if (isFlipped) unlock("verso");
  }

  onMultiTap(frame3d, 2, 750, toggleFrameFlip);
  onMultiTap(coverStamp, 3, 1200, toggleFrameFlip);
  if (frame3dBack) {
    frame3dBack.addEventListener("click", (e) => {
      if (frame3d && frame3d.classList.contains("is-flipped")) {
        e.stopPropagation();
        toggleFrameFlip();
      }
    });
  }

  // -------------------------------------------------------------------
  // #2 — Visto Azul Ativado Só Pra Você (Cap. 1, WhatsApp)
  // -------------------------------------------------------------------
  const chatWa = document.getElementById("chat-wa");
  const vistoBtn = document.getElementById("eeVistoTrigger");
  const asafinhoBtn = document.getElementById("eeAsafinhoTrigger");

  function triggerVisto() {
    if (!chatWa) return;
    if (!chatWa.classList.contains("visto-ativo")) {
      chatWa.classList.add("visto-ativo");
      chatWa.querySelectorAll(".bubble").forEach((b) => {
        if (!b.querySelector(".ee-visto-ticks")) {
          const tick = document.createElement("span");
          tick.className = "ee-visto-ticks";
          tick.setAttribute("aria-hidden", "true");
          tick.textContent = " ✓✓";
          b.appendChild(tick);
        }
      });
      if (!document.getElementById("eeVistoBubble")) {
        const extra = document.createElement("div");
        extra.id = "eeVistoBubble";
        extra.className = "bubble bubble-asafe ee-visto-extra";
        extra.innerHTML = 'Pronto, ativei o visto só pra você saber que eu reli tudo com um sorriso bobo. Ass: safesafe <span class="ee-visto-ticks" aria-hidden="true">✓✓</span>';
        chatWa.appendChild(extra);
        chatWa.scrollTop = chatWa.scrollHeight;
      }
    }
    unlock("visto");
  }

  if (vistoBtn) vistoBtn.addEventListener("click", triggerVisto);
  if (asafinhoBtn) asafinhoBtn.addEventListener("click", triggerVisto);

  // -------------------------------------------------------------------
  // #3 — Chuva de Batata Sorriso (Cap. 7)
  // -------------------------------------------------------------------
  function spawnSmileRain() {
    const layer = document.createElement("div");
    layer.className = "ee-rain-layer";
    layer.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 22; i++) {
      const drop = document.createElement("span");
      drop.className = "ee-smile-drop";
      drop.textContent = "☺";
      drop.style.left = `${4 + Math.random() * 92}%`;
      drop.style.animationDuration = `${2.2 + Math.random() * 1.4}s`;
      drop.style.animationDelay = `${Math.random() * 0.9}s`;
      drop.style.fontSize = `${22 + Math.round(Math.random() * 16)}px`;
      layer.appendChild(drop);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 4200);
  }

  function triggerBatata() {
    spawnSmileRain();
    openModal({
      kicker: "veredito oficial • cap. 07",
      title: "0% julgamento, 100% apaixonado",
      theme: "gold",
      bodyHtml: `
        <div class="ee-stamp ee-stamp-gold">COMBO KIDS APROVADO ✓</div>
        <p class="ee-text">Pode pedir batata sorriso quantas vezes quiser, prometo manter a paz, dar risada com você e cumprir o acordo oficial:</p>
        <p class="ee-quote">“0% comida japonesa, 100% amor pela sua companhia.”</p>
      `,
    });
    unlock("batata");
  }

  onMultiTap(document.querySelector("#scene-7 .scene-title"), 3, 1300, triggerBatata);
  onMultiTap(document.querySelector("#funSwitcher .pol-caption"), 3, 1300, triggerBatata, { stopProp: true });

  // -------------------------------------------------------------------
  // #5 — Recurso Oficial do ENEM: Nota 1000! (Cap. 6, Pág. 8)
  // -------------------------------------------------------------------
  function triggerEnem() {
    openModal({
      kicker: "boletim de revisão da banca • cap. 06",
      title: "recurso deferido!",
      theme: "gold",
      bodyHtml: `
        <p class="ee-text ee-strike-line"><span class="ee-strike">-40 pontos na competência 4 do ENEM</span></p>
        <div class="ee-stamp ee-stamp-green">NOTA 1000 ✓</div>
        <p class="ee-text">
          Recurso deferido pelo <strong>Prof. Asafe</strong> (Kumon de Matemática &amp; Português): <strong>+40 pontos extras</strong> por excesso de fofura.
        </p>
        <p class="ee-quote">“Aprovada com louvor em Medicina e no meu coração.”</p>
      `,
    });
    unlock("enem");
  }

  ["bookSheet2D", "readerSheetHolder"].forEach((holderId) => {
    const holder = document.getElementById(holderId);
    if (!holder) return;
    holder.addEventListener("click", (e) => {
      if (e.target.closest(".enem-footnote") || e.target.closest(".box-orange")) {
        e.stopPropagation();
        triggerEnem();
      }
    }, true);
  });

  // -------------------------------------------------------------------
  // #6 — O Lado B das Estatísticas Reais (Cap. 11)
  // -------------------------------------------------------------------
  const statGrid = document.querySelector("#scene-11 .stat-grid");
  const wrappedWrap = document.querySelector("#scene-11 .wrapped-wrap");
  const SIDE_B_DATA = [
    { num: "0", lbl: "vezes “rsrs”", sub: "proibido na nossa gestão!", cls: "stat-rose" },
    { num: "291", lbl: "“amorzinho”", sub: "e 150 vezes “uai”", cls: "" },
    { num: "13", lbl: "“asafinho”", sub: "7 “safesafe” e vários “Asapiu”", cls: "stat-sage" },
    { num: "1", lbl: "enquete icônica", sub: "“treinar de luvinha 🌈” (óbvio)", cls: "" },
    { num: "1", lbl: "debate eterno", sub: "YouTube Music × Spotify + 50 Cent!", cls: "stat-rose" },
    { num: "1", lbl: "pausa rara", sub: "17–18/06 • a única em 365 dias", cls: "stat-sage" },
  ];

  let sideBActive = false;
  let sideAOriginalHtml = "";
  let sideBToggleBtn = null;

  function ensureSideBButton() {
    if (sideBToggleBtn || !wrappedWrap) return;
    sideBToggleBtn = document.createElement("button");
    sideBToggleBtn.type = "button";
    sideBToggleBtn.className = "ee-sideb-btn";
    sideBToggleBtn.addEventListener("click", toggleSideB);
    wrappedWrap.appendChild(sideBToggleBtn);
  }

  function toggleSideB() {
    if (!statGrid) return;
    if (!sideAOriginalHtml) {
      sideAOriginalHtml = statGrid.innerHTML;
    }
    ensureSideBButton();
    sideBActive = !sideBActive;
    statGrid.classList.add("is-flipping");
    setTimeout(() => {
      if (sideBActive) {
        statGrid.classList.add("is-side-b");
        statGrid.innerHTML = SIDE_B_DATA.map((item) => `
          <div class="stat-card ${item.cls}">
            <span class="stat-num">${item.num}</span>
            <span class="stat-lbl">${item.lbl}</span>
            <span class="stat-sub">${item.sub}</span>
          </div>
        `).join("");
        sideBToggleBtn.textContent = "voltar para o Lado A ↺";
        unlock("ladob");
      } else {
        statGrid.classList.remove("is-side-b");
        statGrid.innerHTML = sideAOriginalHtml;
        statGrid.querySelectorAll(".stat-num").forEach((el) => {
          const val = Number(el.dataset.count || 0);
          if (val > 0) el.textContent = val.toLocaleString("pt-BR");
        });
        sideBToggleBtn.textContent = "ver Lado B secreto ↻";
      }
      statGrid.classList.remove("is-flipping");
    }, 220);
  }

  if (statGrid) {
    statGrid.querySelectorAll(".stat-card").forEach((card) => {
      const n = card.querySelector(".stat-num")?.dataset?.count;
      if (n === "5224" || n === "365") {
        onLongPress(card, 550, toggleSideB);
        onMultiTap(card, 3, 1300, toggleSideB);
      }
    });
  }

  // -------------------------------------------------------------------
  // #7 — Os Três Corações Acesos + Destino Secreto (Cap. 8)
  // -------------------------------------------------------------------
  function triggerCoracoes() {
    openModal({
      kicker: "cartinha do Chile • cap. 08",
      title: "três corações, um só elo",
      theme: "gold",
      bodyHtml: `
        <div class="ee-hearts-seq">
          <div class="ee-heart-step" style="animation-delay:0.1s"><span>♡</span> Mari</div>
          <div class="ee-heart-step" style="animation-delay:0.55s"><span>♡</span> Asafe</div>
          <div class="ee-heart-step ee-heart-elo" style="animation-delay:1.0s"><span>♥</span> Jesus, o nosso elo</div>
        </div>
        <p class="ee-quote">“Te amo um universo inteiro, amor da minha vida! Faremos muitas viagens juntos ainda, em família.”</p>
        <div class="ee-stamp ee-stamp-passport">PRÓXIMA PARADA DA CATEDRAL (#2): CARIBE ✈</div>
      `,
    });
    unlock("coracoes");
  }

  onMultiTap(document.querySelector("#scene-8 .scene-title"), 3, 1300, triggerCoracoes);
  onLongPress(document.querySelector('#agoSwitcher [data-pane="photo"]'), 550, triggerCoracoes);

  // -------------------------------------------------------------------
  // #8 — Bastidores Proibidos de Março (Cap. 3)
  // -------------------------------------------------------------------
  function triggerBastidores() {
    openModal({
      kicker: "bastidores proibidos • março/2026",
      title: "antes do “guarde pro namoro!”",
      theme: "rose",
      bodyHtml: `
        <div class="ee-chat-snip">
          <span class="ee-snip-date">02/03/2026 &bull; clássico Cruzeiro × Galo</span>
          <p><strong>Mari:</strong> “já tava preocupada se vc me pediria em namoro no jogo… se eu usaria a blusa do cruzeiro ou algum vestido formal”</p>
          <p><strong>Asafe:</strong> “Usa um vestido do cruzeiro”</p>
        </div>
        <div class="ee-chat-snip">
          <span class="ee-snip-date">13/03/2026 &bull; 23:17 (minutos antes!)</span>
          <p><strong>Mari:</strong> “Lola te amo”</p>
          <p><strong>Asafe:</strong> “Lola vc ama e eu vc gosta” 😂</p>
        </div>
      `,
    });
    unlock("bastidores");
  }

  onLongPress(document.getElementById("ee27h"), 550, triggerBastidores, { stopProp: true });
  onMultiTap(document.querySelector("#scene-3 .washi-sage"), 5, 1600, triggerBastidores, { stopProp: true });

  // -------------------------------------------------------------------
  // #9 — Plantão de Ontem à Noite: A Campainha do Vizinho (Global)
  // -------------------------------------------------------------------
  function triggerCampainha() {
    openModal({
      kicker: "plantão urgente • 19/12/2026 às 23:58",
      title: "ding-dong! campainha errada",
      theme: "cream",
      bodyHtml: `
        <div class="ee-bell-anim" aria-hidden="true">🔔</div>
        <p class="ee-text">
          Aviso importante antes de sair apertando botões: <strong>confira se é o elevador e não a campainha do vizinho!</strong> 😂
        </p>
        <p class="ee-quote">“A memória mais fresquinha do nosso 1º ano. Obrigado por rir comigo até nos detalhes, minha maritaca favoritinha!”</p>
      `,
    });
    unlock("campainha");
  }

  onMultiTap(document.querySelector("#topBar .top-brand"), 5, 1700, triggerCampainha, { stopProp: true });

  // Init tracker if user already unlocked secrets in a previous visit
  updateTrackerUI(false);

  window.StoryEasterEggs = {
    closeModal,
    openTrackerNotebook,
    getUnlocked: () => Array.from(unlocked),
  };
})();
