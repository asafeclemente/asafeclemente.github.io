/* =====================================================================
   NOSSA HISTÓRIA — Adaptive Network-Aware Background Preloader
   Starts on the Cover screen (before Play) and keeps photos, audio,
   and videos warm in memory according to live network speed.
   Safe for iPhone Safari (does not require navigator.connection).
   ===================================================================== */

(() => {
  "use strict";

  const TOTAL_CHAPTERS = 12;
  const VIDEO_RAM_BUDGET = 32 * 1024 * 1024; // 32 MB — fits all 10 optimized videos
  const DEFAULT_TIER = "4g";

  // State
  const decodedImages = new Map(); // url -> HTMLImageElement
  const blobUrls = new Map();      // origUrl -> blob: URL
  const assetStatus = new Map();   // origUrl -> "pending" | "loading" | "done" | "error"
  const videoBytesMap = new Map(); // origUrl -> byteLength
  let videoBytesTotal = 0;

  let queue = [];                  // Array<{ url, kind, priority, chapter, retries }>
  let started = false;
  let activeImg = 0;
  let activeMedia = 0;
  let currentChapter = 0;
  let throughputMbps = null;
  let tier = detectInitialTier();

  // Optional subtle status element on cover screen
  const statusEl = document.getElementById("preloadStatus");

  // -------------------------------------------------------------------
  // Network tier detection (API hint + live EMA download measurement)
  // -------------------------------------------------------------------
  function detectInitialTier() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!conn) return DEFAULT_TIER;
    if (conn.saveData) return "slow";
    const eff = conn.effectiveType || "";
    if (eff === "slow-2g" || eff === "2g") return "slow";
    if (typeof conn.downlink === "number") {
      if (conn.downlink >= 10) return "fast";
      if (conn.downlink < 2.5) return "slow";
    }
    if (eff === "3g") return "slow";
    return "4g";
  }

  function recordThroughput(bytes, elapsedMs) {
    if (!bytes || bytes < 16384 || !elapsedMs || elapsedMs < 15) return;
    const sampleMbps = (bytes * 8) / (elapsedMs * 1000);
    if (!Number.isFinite(sampleMbps) || sampleMbps <= 0) return;
    throughputMbps = throughputMbps === null
      ? sampleMbps
      : throughputMbps * 0.65 + sampleMbps * 0.35;

    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && conn.saveData) {
      tier = "slow";
      return;
    }
    if (throughputMbps >= 10) tier = "fast";
    else if (throughputMbps >= 2.5) tier = "4g";
    else tier = "slow";
  }

  function getConcurrency() {
    if (tier === "fast") return { img: 4, media: 2 };
    if (tier === "slow") return { img: 2, media: 1 };
    return { img: 3, media: 1 };
  }

  // Listen for live connection changes when supported
  const netConn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (netConn && typeof netConn.addEventListener === "function") {
    netConn.addEventListener("change", () => {
      tier = detectInitialTier();
      pump();
    });
  }

  // -------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------
  function normUrl(raw) {
    if (!raw || typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("data:") || trimmed.startsWith("blob:") || trimmed.startsWith("http")) {
      return "";
    }
    return trimmed;
  }

  function posterForVideo(videoUrl) {
    const clean = normUrl(videoUrl);
    if (!clean) return "";
    const match = clean.match(/([^/]+)\.mp4$/i);
    if (!match) return "";
    return `media/posters/${match[1]}.jpg`;
  }

  function addTask(url, kind, basePriority, chapter) {
    const clean = normUrl(url);
    if (!clean || assetStatus.has(clean)) return;
    assetStatus.set(clean, "pending");
    queue.push({
      url: clean,
      kind,
      basePriority,
      priority: basePriority,
      chapter: Number.isFinite(chapter) ? chapter : 99,
      retries: 0,
    });
  }

  function sortQueue() {
    queue.sort((a, b) => a.priority - b.priority || a.chapter - b.chapter);
  }

  // -------------------------------------------------------------------
  // Automatic discovery across DOM (#scene-1..12) + book2d.js
  // -------------------------------------------------------------------
  function discoverAssets() {
    // Priority 0: Cover bg + background music + first two narrations
    addTask("media/bg-scrapbook.jpg", "image", 0, 0);
    addTask("audio/trilha.mp3", "audio", 0, 0);
    addTask("audio/fala_01.mp3", "audio", 0, 1);
    addTask("audio/fala_02.mp3", "audio", 0, 2);

    for (let ch = 1; ch <= TOTAL_CHAPTERS; ch++) {
      const section = document.getElementById(`scene-${ch}`);
      if (!section) continue;

      const padded = String(ch).padStart(2, "0");
      if (ch === 3 || ch === 4) addTask(`audio/fala_${padded}.mp3`, "audio", 1, ch);
      else if (ch >= 5) addTask(`audio/fala_${padded}.mp3`, "audio", 2, ch);

      // Images priority by chapter
      const imgPrio = ch <= 3 ? 0 : ch <= 5 ? 1 : 2;
      const vidPrio = ch <= 5 ? 1 : 3;

      // img[src] or locked data-locked-src
      section.querySelectorAll("img").forEach((img) => {
        const src = img.getAttribute("src") || img.dataset.lockedSrc;
        if (src) addTask(src, "image", imgPrio, ch);
      });

      // video[poster] & video[src] (or locked equivalents)
      section.querySelectorAll("video").forEach((vid) => {
        const poster = vid.getAttribute("poster") || vid.dataset.lockedPoster;
        if (poster) addTask(poster, "image", imgPrio, ch);
        const src = vid.getAttribute("src") || vid.dataset.origSrc || vid.dataset.lockedSrc;
        if (src) {
          addTask(src, "video", vidPrio, ch);
          addTask(posterForVideo(src), "image", imgPrio, ch);
        }
      });

      // Thumb/switcher data-* attributes (data-src, data-*-img, data-*-vid)
      section.querySelectorAll("[data-src], button[class*='thumb']").forEach((el) => {
        if (el.dataset) {
          Object.keys(el.dataset).forEach((key) => {
            const val = el.dataset[key];
            if (key === "src" || key.endsWith("Img")) {
              addTask(val, "image", imgPrio, ch);
            } else if (key.endsWith("Vid")) {
              addTask(val, "video", vidPrio, ch);
              addTask(posterForVideo(val), "image", imgPrio, ch);
            }
          });
        }
      });
    }

    // Priority 4: original cartinhas scans from book2d.js (loaded after core chapters; skipped on slow)
    const pages = Array.isArray(window.BOOK_PAGES_2D) ? window.BOOK_PAGES_2D : [];
    pages.forEach((p) => {
      if (p && p.src) addTask(p.src, "image", 4, 6);
    });
    const extras = window.EXTRA_LETTERS_2D && typeof window.EXTRA_LETTERS_2D === "object"
      ? Object.values(window.EXTRA_LETTERS_2D)
      : [];
    extras.forEach((ex) => {
      if (ex && ex.src) addTask(ex.src, "image", 4, 6);
    });

    sortQueue();
  }

  // -------------------------------------------------------------------
  // Cover progress feedback (subtle, never blocks Play)
  // -------------------------------------------------------------------
  function updateStatusUI() {
    if (!statusEl) return;
    let coreTotal = 0;
    let coreDone = 0;
    assetStatus.forEach((state, url) => {
      // Only count P0–P3 core assets (skip optional raw cartinhas scans if slow)
      const inQueue = queue.find((t) => t.url === url);
      if (inQueue && inQueue.basePriority >= 4) return;
      coreTotal += 1;
      if (state === "done" || state === "error") coreDone += 1;
    });
    if (coreTotal === 0) return;

    const pct = Math.round((coreDone / coreTotal) * 100);
    if (coreDone >= coreTotal) {
      statusEl.textContent = "pronto em memória ♥";
      statusEl.classList.add("is-ready");
    } else if (tier === "slow") {
      statusEl.textContent = `rede leve • preparando fotos e vídeos… ${pct}%`;
      statusEl.classList.remove("is-ready");
    } else {
      statusEl.textContent = `preparando fotos e vídeos… ${pct}%`;
      statusEl.classList.remove("is-ready");
    }
  }

  // -------------------------------------------------------------------
  // Fetch / decode loaders
  // -------------------------------------------------------------------
  function isVaultAsset(url) {
    return Boolean(window.StoryVault && window.StoryVault.isVaultMode() && window.StoryVault.hasAsset(url));
  }

  async function loadImage(task) {
    let targetSrc = task.url;
    if (isVaultAsset(task.url)) {
      try {
        const t0 = performance.now();
        targetSrc = await window.StoryVault.fetchAssetBlobUrl(task.url);
        blobUrls.set(task.url, targetSrc);
        recordThroughput(65536, performance.now() - t0);
      } catch {
        return false;
      }
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        decodedImages.set(task.url, img);
        if (typeof img.decode === "function") {
          img.decode().catch(() => {}).finally(() => resolve(true));
        } else {
          resolve(true);
        }
      };
      img.onerror = () => resolve(false);
      img.src = targetSrc;
    });
  }

  async function loadMediaBlob(task) {
    // Respect RAM budget for videos
    if (task.kind === "video" && videoBytesTotal >= VIDEO_RAM_BUDGET) {
      return false;
    }
    const t0 = performance.now();
    try {
      let blobUrl = "";
      let byteSize = 0;

      if (isVaultAsset(task.url)) {
        blobUrl = await window.StoryVault.fetchAssetBlobUrl(task.url);
        const elapsed = performance.now() - t0;
        recordThroughput(131072, elapsed);
        byteSize = 2 * 1024 * 1024; // conservative estimate for RAM budget accounting
      } else {
        const res = await fetch(task.url, { cache: "force-cache" });
        if (!res.ok) return false;
        const blob = await res.blob();
        const elapsed = performance.now() - t0;
        recordThroughput(blob.size, elapsed);
        byteSize = blob.size;
        if (task.kind === "video" && videoBytesTotal + byteSize > VIDEO_RAM_BUDGET) {
          return true;
        }
        blobUrl = URL.createObjectURL(blob);
      }

      if (task.kind === "video") {
        videoBytesTotal += byteSize;
        videoBytesMap.set(task.url, byteSize);
      }

      blobUrls.set(task.url, blobUrl);

      // Keep already-idle video elements wired to cached blob only if still on original unloaded state
      if (task.kind === "video") {
        document.querySelectorAll("video").forEach((v) => {
          const orig = v.dataset.origSrc || v.getAttribute("src");
          if (orig === task.url && v.paused && v.currentTime === 0 && v.readyState === 0) {
            applyVideoCache(v, orig);
          }
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  function pickNextTask(kindFilter) {
    const isMedia = kindFilter === "media";
    for (let i = 0; i < queue.length; i++) {
      const t = queue[i];
      const matchesKind = isMedia ? (t.kind === "audio" || t.kind === "video") : t.kind === "image";
      if (!matchesKind) continue;

      // On slow networks, defer raw cartinhas scans and videos more than 2 chapters ahead
      if (tier === "slow") {
        if (t.basePriority >= 4) continue;
        if (t.kind === "video" && currentChapter >= 0 && t.chapter > currentChapter + 2) {
          continue;
        }
      }
      queue.splice(i, 1);
      return t;
    }
    return null;
  }

  function runTask(task) {
    const isMedia = task.kind === "audio" || task.kind === "video";
    if (isMedia) activeMedia += 1;
    else activeImg += 1;
    assetStatus.set(task.url, "loading");

    const promise = isMedia ? loadMediaBlob(task) : loadImage(task);
    promise.then((ok) => {
      if (ok) {
        assetStatus.set(task.url, "done");
      } else if (task.retries < 1 && !blobUrls.has(task.url)) {
        task.retries += 1;
        task.priority += 3;
        assetStatus.set(task.url, "pending");
        queue.push(task);
        sortQueue();
      } else {
        assetStatus.set(task.url, "error");
      }
    }).finally(() => {
      if (isMedia) activeMedia -= 1;
      else activeImg -= 1;
      updateStatusUI();
      pump();
    });
  }

  function pump() {
    if (!started) return;
    const limits = getConcurrency();
    while (activeImg < limits.img) {
      const nextImg = pickNextTask("image");
      if (!nextImg) break;
      runTask(nextImg);
    }
    while (activeMedia < limits.media) {
      const nextMedia = pickNextTask("media");
      if (!nextMedia) break;
      runTask(nextMedia);
    }
  }

  // -------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------
  function resolveUrl(origUrl) {
    const clean = normUrl(origUrl);
    if (!clean) return origUrl;
    const vaultCached = window.StoryVault && window.StoryVault.getCachedBlobUrl(clean);
    return vaultCached || blobUrls.get(clean) || clean;
  }

  function applyVideoCache(videoEl, origUrl) {
    if (!videoEl) return false;
    const clean = normUrl(origUrl || videoEl.dataset.origSrc || videoEl.getAttribute("src"));
    if (!clean) return false;
    videoEl.dataset.origSrc = clean;

    if (isVaultAsset(clean)) {
      const cached = window.StoryVault.getCachedBlobUrl(clean) || blobUrls.get(clean);
      if (cached) {
        const changed = videoEl.getAttribute("src") !== cached;
        if (changed) videoEl.setAttribute("src", cached);
        return changed;
      }
      window.StoryVault.fetchAssetBlobUrl(clean)
        .then((blobUrl) => {
          blobUrls.set(clean, blobUrl);
          if (videoEl.dataset.origSrc === clean && videoEl.getAttribute("src") !== blobUrl) {
            videoEl.setAttribute("src", blobUrl);
            videoEl.load();
          }
        })
        .catch(() => {});
      return true;
    }

    // Attach one-time fallback so iOS Safari falls back cleanly if a blob: video URL ever fails
    if (!videoEl.dataset.cacheFallbackBound) {
      videoEl.dataset.cacheFallbackBound = "1";
      videoEl.addEventListener("error", () => {
        const curSrc = videoEl.getAttribute("src") || "";
        const raw = videoEl.dataset.origSrc || "";
        if (curSrc.startsWith("blob:") && raw && !isVaultAsset(raw)) {
          const deadBlob = blobUrls.get(raw);
          blobUrls.delete(raw);
          const sz = videoBytesMap.get(raw) || 0;
          videoBytesTotal = Math.max(0, videoBytesTotal - sz);
          videoBytesMap.delete(raw);
          if (deadBlob) {
            try { URL.revokeObjectURL(deadBlob); } catch {}
          }
          videoEl.setAttribute("src", raw);
          videoEl.load();
        }
      });
    }

    const desired = blobUrls.get(clean) || clean;
    const changed = videoEl.getAttribute("src") !== desired;
    if (changed) {
      videoEl.setAttribute("src", desired);
    }
    return changed;
  }

  function prioritizeChapter(ch) {
    const chapterNum = Number(ch);
    if (!Number.isFinite(chapterNum)) return;
    currentChapter = chapterNum;

    queue.forEach((task) => {
      if (task.chapter === chapterNum) task.priority = -20;
      else if (task.chapter === chapterNum + 1) task.priority = -10;
      else if (task.chapter === chapterNum + 2) task.priority = -5;
      else task.priority = task.basePriority;
    });
    sortQueue();
    pump();
  }

  function start() {
    if (started) return;
    discoverAssets();

    const begin = () => {
      if (started) return;
      started = true;
      updateStatusUI();
      pump();
    };

    // Wait briefly for the Cover frame image so it paints immediately first
    const coverImg = document.querySelector("#scene-cover .frame-3d-img");
    if (coverImg && !coverImg.complete) {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        begin();
      };
      coverImg.addEventListener("load", done, { once: true });
      coverImg.addEventListener("error", done, { once: true });
      setTimeout(done, 200);
    } else {
      setTimeout(begin, 40);
    }
  }

  function getStats() {
    let done = 0;
    assetStatus.forEach((s) => { if (s === "done") done += 1; });
    return {
      tier,
      throughputMbps: throughputMbps !== null ? Number(throughputMbps.toFixed(2)) : null,
      done,
      total: assetStatus.size,
      remaining: queue.length,
      videoRamMB: Number((videoBytesTotal / (1024 * 1024)).toFixed(2)),
    };
  }

  window.StoryPreloader = {
    start,
    prioritizeChapter,
    resolveUrl,
    applyVideoCache,
    posterForVideo,
    getStats,
  };
})();
