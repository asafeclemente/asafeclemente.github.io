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
      chapter: 0,
      name: "Verso Secreto do Porta-Retrato",
      where: "Capa",
      hint: "<strong>Toque 2×</strong> em qualquer parte do porta-retrato da capa para virar ele.",
    },
    {
      id: "visto",
      chapter: 1,
      name: "Visto Azul Só Pra Você",
      where: "Cap. 01",
      hint: "Abra a aba <strong>whatsapp • 27/12</strong> e <strong>toque 1×</strong> na mensagem <em>“VC TEM VISTO DESATIVADO?”</em> ou em <em>“asafinho”</em>.",
    },
    {
      id: "bastidores",
      chapter: 3,
      name: "Bastidores Proibidos de Março",
      where: "Cap. 03",
      hint: "<strong>Segure o dedo</strong> em cima de <strong>“27 horas”</strong> no texto (ou <strong>toque 5×</strong> na fitinha verde acima da foto).",
    },
    {
      id: "enem",
      chapter: 6,
      name: "Recurso ENEM: Nota 1000!",
      where: "Cap. 06",
      hint: "No livrinho, avance até a <strong>página 8 (10 / 15)</strong> e <strong>toque 1×</strong> na nota <strong>“-40 pontos”</strong> (no fim da página, na legenda abaixo ou numa palavra com caixinha laranja).",
    },
    {
      id: "batata",
      chapter: 7,
      name: "Chuva de Batata Sorriso",
      where: "Cap. 07",
      hint: "<strong>Toque 3× seguidas</strong> no <strong>título</strong> do capítulo (ou na legenda embaixo da foto/vídeo).",
    },
    {
      id: "coracoes",
      chapter: 8,
      name: "Os Três Corações Acesos",
      where: "Cap. 08",
      hint: "<strong>Toque 3× seguidas</strong> no <strong>título</strong> do capítulo (ou <strong>segure o dedo</strong> em cima da foto).",
    },
    {
      id: "ladob",
      chapter: 11,
      name: "Lado B das Estatísticas",
      where: "Cap. 11",
      hint: "<strong>Segure o dedo</strong> (ou <strong>toque 3×</strong>) no card do número <strong>5.224</strong> ou <strong>365</strong> para virar as estatísticas.",
    },
    {
      id: "campainha",
      chapter: null,
      name: "A Campainha do Vizinho",
      where: "Topo (qualquer cap.)",
      hint: "<strong>Toque 5× seguidas</strong> em <strong>“♥ nossa história”</strong> lá no canto superior esquerdo.",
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
  let currentSceneChapter = 0;
  let openedHintInCurrentScene = false;
  let pulseResetTimer = null;

  function getPendingSecretForChapter(ch) {
    if (ch < 1) return null;
    const direct = SECRETS.find((s) => s.chapter === ch && !unlocked.has(s.id));
    if (direct) return direct;
    if (ch === 12 && !unlocked.has("campainha")) {
      return SECRETS.find((s) => s.id === "campainha") || null;
    }
    return null;
  }

  function syncHintPulse() {
    if (!trackerBtn) return;
    const shouldPulse =
      currentSceneChapter >= 1 &&
      !openedHintInCurrentScene &&
      Boolean(getPendingSecretForChapter(currentSceneChapter));
    trackerBtn.classList.toggle("is-hint-pulse", shouldPulse);
  }

  function onSceneChange(chapter) {
    currentSceneChapter = Number(chapter) || 0;
    openedHintInCurrentScene = false;
    syncHintPulse();
  }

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
    trackerBtn.classList.remove("hidden");
    trackerBtn.textContent = unlocked.size === TOTAL ? `♥ ${TOTAL}/${TOTAL}` : `✨ ${unlocked.size}/${TOTAL}`;
    trackerBtn.classList.toggle("is-complete", unlocked.size === TOTAL);
    if (pulse) {
      trackerBtn.classList.remove("is-hint-pulse", "is-pulsing");
      void trackerBtn.offsetWidth;
      trackerBtn.classList.add("is-pulsing");
      if (pulseResetTimer) clearTimeout(pulseResetTimer);
      pulseResetTimer = setTimeout(() => {
        trackerBtn.classList.remove("is-pulsing");
        syncHintPulse();
      }, 680);
    } else {
      syncHintPulse();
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
    openedHintInCurrentScene = true;
    syncHintPulse();

    const doneCount = unlocked.size;
    const currentPending = getPendingSecretForChapter(currentSceneChapter);
    const currentHintCard = currentPending
      ? `<div class="ee-current-hint">
          <span class="ee-current-hint-badge">✨ pista deste capítulo (${currentPending.where})</span>
          <p>${currentPending.hint}</p>
        </div>`
      : "";

    const rows = SECRETS.map((s) => {
      const found = unlocked.has(s.id);
      const isCurrent = Boolean(currentPending && currentPending.id === s.id);
      return found
        ? `<li class="ee-list-item is-found">
            <span class="ee-check">✓</span>
            <div class="ee-item-txt">
              <strong>${s.name}</strong>
              <small>${s.where}</small>
            </div>
            <button type="button" class="ee-review-btn" data-ee-replay="${s.id}">rever</button>
          </li>`
        : `<li class="ee-list-item is-locked${isCurrent ? " is-current" : ""}">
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
      title: doneCount === TOTAL ? "você achou todos os segredos!" : "pistas dos segredos",
      theme: doneCount === TOTAL ? "gold" : "cream",
      bodyHtml: `${badge}${currentHintCard}<ul class="ee-list">${rows}</ul>`,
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

  if (!window.__coverFlipBound) {
    window.__coverFlipBound = true;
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
          Recurso deferido pelo <strong>Prof. Asafe</strong>, honrando os 10 anos de Kumon da Mariprof: <strong>+40 pontos extras</strong> por excesso de fofura.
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
        e.preventDefault();
        e.stopImmediatePropagation();
        triggerEnem();
      }
    }, true);
  });

  ["bookCaption", "readerTitle"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", () => {
      if (el.textContent && el.textContent.includes("-40")) {
        triggerEnem();
      }
    });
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
        <p class="ee-quote">“A memória mais fresquinha do nosso 1º ano. Obrigado por rir comigo até nos detalhes, minha pessoa favorita!”</p>
      `,
    });
    unlock("campainha");
  }

  onMultiTap(document.querySelector("#topBar .top-brand"), 5, 1700, triggerCampainha, { stopProp: true });

  // Init tracker and sync with whichever scene is already active (e.g. ?scene=1)
  const initialActiveScene = document.querySelector(".scene.active");
  currentSceneChapter = Number(initialActiveScene?.dataset?.chapter || 0);
  updateTrackerUI(false);

  window.StoryEasterEggs = {
    closeModal,
    openTrackerNotebook,
    onSceneChange,
    getUnlocked: () => Array.from(unlocked),
  };
})();
