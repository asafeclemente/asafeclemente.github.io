/* =====================================================================
   NOSSA HISTÓRIA — Interactive Scrapbook & Web Audio Ducking Engine
   Built for iPhone Safari (vertical portrait-first experience)
   ===================================================================== */

(() => {
  "use strict";

  const TOTAL_CHAPTERS = 12;

  // 2D faithful edition loaded from book2d.js (populated after vault unlock in encrypted mode)
  let BOOK_PAGES = window.BOOK_PAGES_2D || [];
  let EXTRA_LETTERS = window.EXTRA_LETTERS_2D || {};

  // DOM References
  let scenes = Array.from(document.querySelectorAll(".scene"));
  const topBar = document.getElementById("topBar");
  const navDock = document.getElementById("navDock");
  const progressFill = document.getElementById("progressFill");
  const topCounter = document.getElementById("topCounter");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const btnStart = document.getElementById("btnStart");
  const btnStartSilent = document.getElementById("btnStartSilent");
  const voicePlayerEl = document.getElementById("voicePlayer");
  const btnToggleMusic = document.getElementById("btnToggleMusic");
  const btnVoiceToggle = document.getElementById("btnVoiceToggle");
  const voicePlayIcon = document.getElementById("voicePlayIcon");
  const voiceScrub = document.getElementById("voiceScrub");
  const voiceTime = document.getElementById("voiceTime");
  const musicStatusLbl = document.getElementById("musicStatusLbl");
  let isScrubbingVoice = false;
  let btnReplay = document.getElementById("btnReplay");
  let btnBackCover = document.getElementById("btnBackCover");
  const coverScene = document.getElementById("scene-cover");
  let isTransitioningCover = false;
  let chaptersBound = false;

  function isVaultAssetPath(p) {
    return Boolean(window.StoryVault && window.StoryVault.isVaultMode() && window.StoryVault.hasAsset(p));
  }

  function setImgSrcResolved(imgEl, rawPath, smooth) {
    if (!imgEl || !rawPath) return;
    if (rawPath.startsWith("blob:") || rawPath.startsWith("data:") || !isVaultAssetPath(rawPath)) {
      if (smooth) swapImageSmooth(imgEl, rawPath);
      else imgEl.src = rawPath;
      return;
    }
    imgEl.dataset.origSrc = rawPath;
    const cached = window.StoryVault.getCachedBlobUrl(rawPath);
    if (cached) {
      if (smooth) swapImageSmooth(imgEl, cached);
      else imgEl.src = cached;
      return;
    }
    window.StoryVault.fetchAssetBlobUrl(rawPath)
      .then((url) => {
        if (imgEl.dataset.origSrc === rawPath) {
          if (smooth) swapImageSmooth(imgEl, url);
          else imgEl.src = url;
        }
      })
      .catch(() => {});
  }

  // Audio Elements & Web Audio GainNode (for real ducking on iPhone Safari!)
  const bgMusicEl = document.getElementById("bgMusicEl");
  const voiceEl = document.getElementById("voiceEl");

  let audioCtx = null;
  let musicGain = null;
  let voiceGain = null;
  let musicAvailable = true;
  let musicEnabled = true;
  let narrationEnabled = true;
  let musicUnlocked = false;
  let currentChapter = 0; // 0 = cover, 1..12 = chapters
  let activeVideoCount = 0;
  let voicePlaying = false;
  let bookIndex = 0;
  let bookMode = "book";
  let petalsSpawned = false;

  const MUSIC_VOL_NORMAL = 0.36;
  const MUSIC_VOL_VOICE = 0.10;
  const MUSIC_VOL_VIDEO = 0.04;

  function initAudioEngine() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      bgMusicEl.volume = 1;
      voiceEl.volume = 1;
      const musicSrc = audioCtx.createMediaElementSource(bgMusicEl);
      musicGain = audioCtx.createGain();
      musicGain.gain.value = MUSIC_VOL_NORMAL;
      musicSrc.connect(musicGain);
      musicGain.connect(audioCtx.destination);

      const voiceSrc = audioCtx.createMediaElementSource(voiceEl);
      voiceGain = audioCtx.createGain();
      voiceGain.gain.value = 1.0;
      voiceSrc.connect(voiceGain);
      voiceGain.connect(audioCtx.destination);
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      musicUnlocked = true;
    } catch (err) {
      console.warn("Web Audio init fallback:", err);
    }
  }

  function updateMusicDuck() {
    let target = 0;
    if (musicEnabled && musicAvailable) {
      if (activeVideoCount > 0) target = MUSIC_VOL_VIDEO;
      else if (voicePlaying) target = MUSIC_VOL_VOICE;
      else target = MUSIC_VOL_NORMAL;
    }
    if (musicGain && audioCtx) {
      if (bgMusicEl.volume !== 1) bgMusicEl.volume = 1;
      const now = audioCtx.currentTime;
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setTargetAtTime(target, now, 0.28);
    } else {
      bgMusicEl.volume = Math.max(0, Math.min(1, target));
    }
  }

  function syncMusicUI() {
    if (!btnToggleMusic) return;
    if (!musicAvailable) {
      btnToggleMusic.classList.remove("is-on");
      btnToggleMusic.classList.add("is-muted");
      btnToggleMusic.setAttribute("aria-pressed", "false");
      btnToggleMusic.title = "Sem trilha de fundo";
      if (musicStatusLbl) musicStatusLbl.textContent = "sem trilha";
      return;
    }
    btnToggleMusic.classList.toggle("is-on", musicEnabled);
    btnToggleMusic.classList.toggle("is-muted", !musicEnabled);
    btnToggleMusic.setAttribute("aria-pressed", musicEnabled ? "true" : "false");
    btnToggleMusic.title = musicEnabled ? "Mutar música de fundo" : "Ligar música de fundo";
    if (musicStatusLbl) musicStatusLbl.textContent = musicEnabled ? "música" : "mudo";
  }

  function startBgMusic() {
    if (!musicEnabled) {
      syncMusicUI();
      return;
    }
    const playNow = () => {
      if (!musicEnabled) {
        syncMusicUI();
        return;
      }
      initAudioEngine();
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      bgMusicEl.muted = false;
      if (musicGain && audioCtx) {
        bgMusicEl.volume = 1;
      }
      if (!musicAvailable) {
        musicAvailable = true;
        bgMusicEl.load();
      }
      updateMusicDuck();
      if (!bgMusicEl.paused) {
        syncMusicUI();
        return;
      }
      bgMusicEl.play().then(() => {
        musicAvailable = true;
        syncMusicUI();
        updateMusicDuck();
      }).catch(() => {
        musicEnabled = false;
        syncMusicUI();
      });
    };

    if (!bgMusicEl.getAttribute("src")) {
      const raw = bgMusicEl.dataset.origSrc || bgMusicEl.dataset.lockedSrc || "audio/trilha.mp3";
      bgMusicEl.dataset.origSrc = raw;
      bgMusicEl.removeAttribute("data-locked-src");
      if (isVaultAssetPath(raw)) {
        const cached = window.StoryVault.getCachedBlobUrl(raw);
        if (cached) {
          bgMusicEl.setAttribute("src", cached);
          bgMusicEl.setAttribute("preload", "auto");
          bgMusicEl.load();
          playNow();
        } else {
          window.StoryVault.fetchAssetBlobUrl(raw)
            .then((url) => {
              bgMusicEl.setAttribute("src", url);
              bgMusicEl.setAttribute("preload", "auto");
              bgMusicEl.load();
              playNow();
            })
            .catch(() => {
              musicAvailable = false;
              syncMusicUI();
            });
        }
        return;
      }
      bgMusicEl.setAttribute("src", raw);
      bgMusicEl.setAttribute("preload", "auto");
      bgMusicEl.load();
    }
    playNow();
  }

  function stopBgMusic() {
    bgMusicEl.pause();
    try { bgMusicEl.currentTime = 0; } catch {}
    updateMusicDuck();
    syncMusicUI();
  }

  bgMusicEl.addEventListener("canplay", () => {
    musicAvailable = true;
    syncMusicUI();
  });

  bgMusicEl.addEventListener("loadeddata", () => {
    musicAvailable = true;
    syncMusicUI();
  });

  bgMusicEl.addEventListener("error", () => {
    musicAvailable = false;
    syncMusicUI();
  });

  bgMusicEl.addEventListener("play", syncMusicUI);
  bgMusicEl.addEventListener("pause", syncMusicUI);

  function fmtSec(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const s = Math.floor(sec);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  function syncVoiceUI() {
    const cur = voiceEl.currentTime || 0;
    const dur = voiceEl.duration || 0;
    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    if (!isScrubbingVoice && voiceScrub) {
      voiceScrub.value = String(Math.round(pct * 10));
      voiceScrub.style.setProperty("--pct", `${pct.toFixed(1)}%`);
    }
    if (voiceTime) {
      voiceTime.textContent = `${fmtSec(cur)} / ${fmtSec(dur)}`;
    }
    if (btnVoiceToggle && voicePlayIcon) {
      const playing = !voiceEl.paused && !voiceEl.ended;
      btnVoiceToggle.classList.toggle("is-playing", playing);
      voicePlayIcon.textContent = playing ? "❚❚" : "▶";
    }
  }

  function syncNarrationModeUI() {
    if (voicePlayerEl) {
      voicePlayerEl.classList.toggle("is-silent-mode", !narrationEnabled);
    }
    if (btnVoiceToggle) {
      btnVoiceToggle.title = narrationEnabled ? "Pausar/continuar narração" : "Ouvir narração deste capítulo";
      btnVoiceToggle.setAttribute("aria-label", narrationEnabled ? "Pausar ou ouvir narração" : "Ouvir narração deste capítulo");
    }
  }

  function stopVoice() {
    voiceEl.pause();
    voicePlaying = false;
    syncVoiceUI();
    updateMusicDuck();
  }

  function playChapterVoice(chapterNum) {
    stopVoice();
    if (chapterNum < 1 || chapterNum > TOTAL_CHAPTERS) return;
    if (!narrationEnabled) {
      voiceEl.removeAttribute("src");
      voiceEl.load();
      syncVoiceUI();
      return;
    }
    const padded = String(chapterNum).padStart(2, "0");
    const rawSrc = `audio/fala_${padded}.mp3`;
    voiceEl.dataset.origSrc = rawSrc;

    const startPlayback = (srcUrl) => {
      if (currentChapter !== chapterNum || !narrationEnabled) return;
      voiceEl.src = srcUrl;
      voiceEl.currentTime = 0;
      syncVoiceUI();
      voiceEl.play().then(() => {
        voicePlaying = true;
        syncVoiceUI();
        updateMusicDuck();
      }).catch(() => {
        voicePlaying = false;
        syncVoiceUI();
        updateMusicDuck();
      });
    };

    if (isVaultAssetPath(rawSrc)) {
      const cached = window.StoryVault.getCachedBlobUrl(rawSrc);
      if (cached) {
        startPlayback(cached);
      } else {
        window.StoryVault.fetchAssetBlobUrl(rawSrc)
          .then((blobUrl) => startPlayback(blobUrl))
          .catch(() => {
            voicePlaying = false;
            syncVoiceUI();
            updateMusicDuck();
          });
      }
      return;
    }

    const resolvedSrc = window.StoryPreloader ? window.StoryPreloader.resolveUrl(rawSrc) : rawSrc;
    startPlayback(resolvedSrc);
  }

  voiceEl.addEventListener("loadedmetadata", syncVoiceUI);
  voiceEl.addEventListener("timeupdate", syncVoiceUI);
  voiceEl.addEventListener("play", () => {
    voicePlaying = true;
    syncVoiceUI();
    updateMusicDuck();
  });
  voiceEl.addEventListener("pause", () => {
    voicePlaying = false;
    syncVoiceUI();
    updateMusicDuck();
  });
  voiceEl.addEventListener("ended", () => {
    voicePlaying = false;
    syncVoiceUI();
    updateMusicDuck();
  });
  voiceEl.addEventListener("error", () => {
    const cur = voiceEl.getAttribute("src") || "";
    const raw = voiceEl.dataset.origSrc || "";
    if (cur.startsWith("blob:") && raw && !isVaultAssetPath(raw)) {
      voiceEl.setAttribute("src", raw);
      voiceEl.load();
      voiceEl.play().catch(() => {});
      return;
    }
    voicePlaying = false;
    syncVoiceUI();
    updateMusicDuck();
  });

  // Pause all videos when switching chapters
  function pauseAllVideos() {
    document.querySelectorAll("video").forEach((v) => {
      if (!v.paused) v.pause();
    });
    activeVideoCount = 0;
    updateMusicDuck();
  }

  // Auto-slideshow for chapter photos (pauses on manual click, zoom, or video play)
  const SLIDESHOW_MS = 4500;
  let slideshowTimer = null;
  let isAutoSlideTick = false;

  function stopSlideshow() {
    if (slideshowTimer) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
    }
  }

  function swapImageSmooth(imgEl, newSrc) {
    if (!imgEl || !newSrc) return;
    if (imgEl.getAttribute("src") === newSrc) return;
    imgEl.classList.add("is-swapping");
    setTimeout(() => {
      imgEl.src = newSrc;
      const done = () => imgEl.classList.remove("is-swapping");
      if (imgEl.complete) done();
      else {
        imgEl.addEventListener("load", done, { once: true });
        imgEl.addEventListener("error", done, { once: true });
      }
    }, 90);
  }

  function startSlideshowForScene(sceneEl) {
    stopSlideshow();
    if (!sceneEl) return;

    const photoPane = sceneEl.querySelector('[data-pane="photo"]');
    const videoPane = sceneEl.querySelector('[data-pane="video"]');
    let photoThumbs = [];
    if (photoPane || videoPane) {
      if (!photoPane || !photoPane.classList.contains("active-pane")) return;
      photoThumbs = Array.from(sceneEl.querySelectorAll(".thumb:not(.thumb-video)"));
    } else {
      photoThumbs = Array.from(sceneEl.querySelectorAll(".polaroid-stage .thumb"));
    }
    if (photoThumbs.length < 2) return;

    slideshowTimer = setInterval(() => {
      const eeModalEl = document.getElementById("eeModal");
      if (
        activeVideoCount > 0 ||
        !lightbox.classList.contains("hidden") ||
        (readerModal && !readerModal.classList.contains("hidden")) ||
        (eeModalEl && !eeModalEl.classList.contains("hidden"))
      ) {
        return;
      }
      let curIdx = photoThumbs.findIndex((t) => t.classList.contains("active"));
      if (curIdx < 0) curIdx = 0;
      const nextIdx = (curIdx + 1) % photoThumbs.length;
      isAutoSlideTick = true;
      photoThumbs[nextIdx].click();
      isAutoSlideTick = false;
    }, SLIDESHOW_MS);
  }

  // Bind ducking to every <video>
  function bindVideoDucking() {
    document.querySelectorAll("video").forEach((v) => {
      v.addEventListener("play", () => {
        stopVoice(); // avoid voice + video talking at once
        stopSlideshow();
        activeVideoCount = Math.max(1, activeVideoCount + 1);
        updateMusicDuck();
      });
      const onStop = () => {
        activeVideoCount = Math.max(0, activeVideoCount - 1);
        updateMusicDuck();
      };
      v.addEventListener("pause", onStop);
      v.addEventListener("ended", onStop);
    });
  }

  // =====================================================================
  // SCENE NAVIGATION
  // =====================================================================
  function showScene(id) {
    if (id !== "cover" && window.StoryAuth && !window.StoryAuth.isUnlocked()) {
      id = "cover";
    }
    stopSlideshow();
    pauseAllVideos();
    scenes.forEach((s) => s.classList.remove("active"));

    let targetEl = null;
    if (id !== "cover") {
      const parsed = Number(id);
      if (!Number.isFinite(parsed)) id = "cover";
    }
    if (id === "cover") {
      targetEl = document.getElementById("scene-cover");
      currentChapter = 0;
      topBar.classList.add("hidden");
      navDock.classList.add("hidden");
      stopVoice();
      stopBgMusic();
    } else {
      const ch = Number(id);
      currentChapter = Math.max(1, Math.min(TOTAL_CHAPTERS, ch));
      targetEl = document.getElementById(`scene-${currentChapter}`);
      topBar.classList.remove("hidden");
      navDock.classList.remove("hidden");
      topCounter.textContent = `${currentChapter} / ${TOTAL_CHAPTERS}`;
      progressFill.style.width = `${(currentChapter / TOTAL_CHAPTERS) * 100}%`;
      btnPrev.disabled = false;
      btnPrev.title = currentChapter === 1 ? "Voltar para a capa" : "Cena anterior";
      btnNext.innerHTML = currentChapter >= TOTAL_CHAPTERS
        ? '<span class="next-txt">fim ♥</span>'
        : '<span class="next-txt">próxima</span> →';
      btnNext.disabled = currentChapter >= TOTAL_CHAPTERS;

      playChapterVoice(currentChapter);

      if (window.StoryPreloader) {
        window.StoryPreloader.prioritizeChapter(currentChapter);
        if (targetEl) {
          targetEl.querySelectorAll("video").forEach((v) => {
            if (v.paused && v.currentTime === 0) {
              const orig = v.dataset.origSrc || v.getAttribute("src");
              if (orig) {
                window.StoryPreloader.applyVideoCache(v, orig);
                if (v.getAttribute("preload") !== "auto") v.setAttribute("preload", "auto");
              }
            }
          });
        }
      }

      if (currentChapter === 11) animateStats();
      if (currentChapter === 12) spawnPetals();
    }

    if (targetEl) {
      targetEl.scrollTop = 0;
      targetEl.classList.add("active");
      if (currentChapter >= 1) startSlideshowForScene(targetEl);
    }

    if (window.StoryEasterEggs && typeof window.StoryEasterEggs.onSceneChange === "function") {
      window.StoryEasterEggs.onSceneChange(currentChapter);
    }
  }

  // Cover transition straight into Chapter 1 (vertical-first, no rotate screen)
  function afterCoverZoom() {
    showScene(1);
  }

  let contentUnlockedOnce = false;
  function onContentUnlocked() {
    if (window.StoryAuth) window.StoryAuth.hydrateLockedMedia();
    if (!contentUnlockedOnce) {
      contentUnlockedOnce = true;
      renderBook();
      if (window.StoryPreloader) {
        window.StoryPreloader.start();
      }
    }
  }

  function startCoverTransition(shouldStartMusic) {
    if (isTransitioningCover) return;
    isTransitioningCover = true;
    if (shouldStartMusic) startBgMusic();
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      isTransitioningCover = false;
      afterCoverZoom();
      return;
    }
    coverScene.classList.add("is-zooming");
    setTimeout(() => {
      afterCoverZoom();
      coverScene.classList.remove("is-zooming");
      isTransitioningCover = false;
    }, 480);
  }

  function launchFromCover({ withNarration }) {
    if (isTransitioningCover) return;
    if (withNarration) {
      narrationEnabled = true;
      musicEnabled = true;
      syncNarrationModeUI();
      syncMusicUI();
    } else {
      narrationEnabled = false;
      musicEnabled = false;
      bgMusicEl.muted = true;
      stopBgMusic();
      stopVoice();
      syncNarrationModeUI();
      syncMusicUI();
    }
    const proceed = () => {
      onContentUnlocked();
      startCoverTransition(withNarration);
    };
    if (window.StoryAuth) {
      window.StoryAuth.requireUnlock({
        onBeforeVerify: withNarration ? () => initAudioEngine() : undefined,
        onSuccess: proceed,
      });
    } else {
      proceed();
    }
  }

  btnStart.addEventListener("click", () => launchFromCover({ withNarration: true }));
  if (btnStartSilent) {
    btnStartSilent.addEventListener("click", () => launchFromCover({ withNarration: false }));
  }

  btnPrev.addEventListener("click", () => {
    if (currentChapter > 1) showScene(currentChapter - 1);
    else if (currentChapter === 1) showScene("cover");
  });

  btnNext.addEventListener("click", () => {
    if (currentChapter >= 1 && currentChapter < TOTAL_CHAPTERS) showScene(currentChapter + 1);
  });

  btnToggleMusic.addEventListener("click", () => {
    const isPlayingNow = musicEnabled && !bgMusicEl.paused && !bgMusicEl.muted;
    if (!isPlayingNow) {
      musicEnabled = true;
      musicAvailable = true;
      bgMusicEl.muted = false;
      syncMusicUI();
      startBgMusic();
    } else {
      musicEnabled = false;
      bgMusicEl.muted = true;
      updateMusicDuck();
      bgMusicEl.pause();
      syncMusicUI();
    }
  });

  btnVoiceToggle.addEventListener("click", () => {
    if (currentChapter < 1) return;
    initAudioEngine();
    if (!narrationEnabled) {
      narrationEnabled = true;
      syncNarrationModeUI();
      playChapterVoice(currentChapter);
      return;
    }
    if (!voiceEl.src) {
      playChapterVoice(currentChapter);
      return;
    }
    if (voiceEl.paused || voiceEl.ended) {
      if (voiceEl.ended || (voiceEl.duration && voiceEl.currentTime >= voiceEl.duration - 0.15)) {
        voiceEl.currentTime = 0;
      }
      voiceEl.play().catch(() => {});
    } else {
      voiceEl.pause();
    }
  });

  if (voiceScrub) {
    voiceScrub.addEventListener("input", () => {
      isScrubbingVoice = true;
      const pct = Number(voiceScrub.value) / 10;
      voiceScrub.style.setProperty("--pct", `${pct.toFixed(1)}%`);
      if (voiceTime && voiceEl.duration) {
        voiceTime.textContent = `${fmtSec((pct / 100) * voiceEl.duration)} / ${fmtSec(voiceEl.duration)}`;
      }
    });
    const commitScrub = () => {
      if (voiceEl.duration) {
        voiceEl.currentTime = (Number(voiceScrub.value) / 1000) * voiceEl.duration;
      }
      isScrubbingVoice = false;
      syncVoiceUI();
    };
    voiceScrub.addEventListener("change", commitScrub);
    voiceScrub.addEventListener("touchend", commitScrub, { passive: true });
    voiceScrub.addEventListener("pointerup", commitScrub);
  }

  // Keyboard navigation (desktop testing)
  document.addEventListener("keydown", (e) => {
    const authModalEl = document.getElementById("authModal");
    if (authModalEl && !authModalEl.classList.contains("hidden")) {
      if (e.key === "Escape" && window.StoryAuth) window.StoryAuth.closeModal();
      return;
    }
    const eeModalEl = document.getElementById("eeModal");
    if (eeModalEl && !eeModalEl.classList.contains("hidden")) {
      if (e.key === "Escape" && window.StoryEasterEggs) window.StoryEasterEggs.closeModal();
      return;
    }
    if (!lightbox.classList.contains("hidden")) {
      if (e.key === "Escape") closeLightbox();
      return;
    }
    if (readerModal && !readerModal.classList.contains("hidden")) {
      if (e.key === "Escape") closeReader();
      else if (bookMode === "book" && e.key === "ArrowRight" && bookIndex < BOOK_PAGES.length - 1) { bookIndex += 1; renderBook(); }
      else if (bookMode === "book" && e.key === "ArrowLeft" && bookIndex > 0) { bookIndex -= 1; renderBook(); }
      return;
    }
    if (currentChapter < 1) return;
    if (e.key === "ArrowRight") {
      if (currentChapter < TOTAL_CHAPTERS) showScene(currentChapter + 1);
    } else if (e.key === "ArrowLeft") {
      if (currentChapter > 1) showScene(currentChapter - 1);
      else if (currentChapter === 1) showScene("cover");
    }
  });

  // Gentle swipe left/right on stage (ignore when interacting with videos/buttons/lightbox/2D sheets)
  let touchStartX = 0;
  let touchStartY = 0;
  document.getElementById("stage").addEventListener("touchstart", (e) => {
    const authModalEl = document.getElementById("authModal");
    const eeModalEl = document.getElementById("eeModal");
    if (currentChapter < 1 || !lightbox.classList.contains("hidden") || (readerModal && !readerModal.classList.contains("hidden")) || (eeModalEl && !eeModalEl.classList.contains("hidden")) || (authModalEl && !authModalEl.classList.contains("hidden"))) return;
    const tag = e.target.tagName;
    if (tag === "VIDEO" || tag === "BUTTON" || tag === "INPUT" || tag === "A" || e.target.closest(".nav-dock") || e.target.closest(".book-nav") || e.target.closest(".thumb-strip") || e.target.closest(".sheet-2d-viewport") || e.target.closest(".reader-modal") || e.target.closest(".finale-toc")) {
      touchStartX = null;
      return;
    }
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });

  document.getElementById("stage").addEventListener("touchend", (e) => {
    if (touchStartX === null || currentChapter < 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    touchStartX = null;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      if (dx < 0 && currentChapter < TOTAL_CHAPTERS) showScene(currentChapter + 1);
      else if (dx > 0 && currentChapter > 1) showScene(currentChapter - 1);
      else if (dx > 0 && currentChapter === 1) showScene("cover");
    }
  }, { passive: true });

  // =====================================================================
  // MIXED PHOTO + VIDEO SWITCHERS (Ch 4, 5, 7, 8, 10)
  // =====================================================================
  function setupMixedSwitcher(rootId, prefix) {
    const root = document.getElementById(rootId);
    if (!root) return;
    const videoPane = root.querySelector('[data-pane="video"]');
    const photoPane = root.querySelector('[data-pane="photo"]');
    const videoEl = videoPane ? videoPane.querySelector("video") : null;
    const videoCap = videoPane ? videoPane.querySelector(".pol-caption") : null;
    const videoDate = videoPane ? videoPane.querySelector(".pol-date") : null;
    const photoImg = photoPane ? photoPane.querySelector(".pol-img") : null;
    const photoCap = photoPane ? photoPane.querySelector(".pol-caption") : null;
    const photoDate = photoPane ? photoPane.querySelector(".pol-date") : null;
    const thumbs = root.querySelectorAll(".thumb");

    function showPane(kind) {
      pauseAllVideos();
      if (videoPane) videoPane.classList.toggle("active-pane", kind === "video");
      if (photoPane) photoPane.classList.toggle("active-pane", kind === "photo");
    }

    thumbs.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!isAutoSlideTick) stopSlideshow();
        thumbs.forEach((t) => t.classList.remove("active"));
        btn.classList.add("active");

        const imgSrc = btn.dataset[`${prefix}Img`];
        const vidSrc = btn.dataset[`${prefix}Vid`];
        const pane = btn.dataset[`${prefix}Pane`];

        if (imgSrc && photoImg) {
          setImgSrcResolved(photoImg, imgSrc, isAutoSlideTick);
          if (photoCap) photoCap.textContent = btn.dataset.cap || "";
          if (photoDate) photoDate.textContent = btn.dataset.date || "";
          photoImg.dataset.note = btn.dataset.note || "";
          showPane("photo");
        } else if (vidSrc && videoEl) {
          const prevOrig = videoEl.dataset.origSrc || videoEl.getAttribute("src");
          const same = prevOrig === vidSrc;
          if (window.StoryPreloader) {
            const poster = window.StoryPreloader.posterForVideo(vidSrc);
            if (poster) {
              if (isVaultAssetPath(poster)) {
                window.StoryVault.hydrateVideo(videoEl, null, poster);
              } else {
                videoEl.poster = poster;
              }
            }
            window.StoryPreloader.applyVideoCache(videoEl, vidSrc);
          } else if (!same) {
            videoEl.setAttribute("src", vidSrc);
          }
          if (!same || videoEl.readyState === 0) {
            videoEl.setAttribute("preload", "auto");
            if (videoEl.getAttribute("src")) videoEl.load();
          }
          if (videoCap) videoCap.textContent = btn.dataset.cap || "";
          if (videoDate) videoDate.textContent = btn.dataset.date || "";
          showPane("video");
        } else if (pane) {
          showPane(pane);
        }
      });
    });
  }

  // =====================================================================
  // CHAPTER 6: FAITHFUL 2D INTERACTIVE FLIPBOOK + EXTRA LETTERS + READER
  // =====================================================================
  let bookSheet2D = null;
  let bookCaption = null;
  let bookPageInd = null;
  let bookNav = null;
  let bookPrev = null;
  let bookNext = null;
  let bookSideDesc = null;
  let bookSideQuote = null;
  let btnOpenReader = null;
  let btnViewOrigPhoto = null;

  const readerModal = document.getElementById("readerModal");
  const readerScroll = document.getElementById("readerScroll");
  const readerSheetHolder = document.getElementById("readerSheetHolder");
  const readerTitle = document.getElementById("readerTitle");
  const readerInd = document.getElementById("readerInd");
  const readerFooter = document.getElementById("readerFooter");
  const readerPrev = document.getElementById("readerPrev");
  const readerNext = document.getElementById("readerNext");
  const readerClose = document.getElementById("readerClose");
  const readerOrigBtn = document.getElementById("readerOrigBtn");

  function currentBookItem() {
    return bookMode === "book" ? BOOK_PAGES[bookIndex] : EXTRA_LETTERS[bookMode];
  }

  function sheetMarkup(item) {
    return `<div class="sheet-2d ${item.theme || "paper-pink"}">${item.html || ""}</div>`;
  }

  function renderBook() {
    const item = currentBookItem();
    if (!item || !bookSheet2D) return;

    bookSheet2D.innerHTML = sheetMarkup(item);
    if (window.StoryVault) window.StoryVault.hydrateContainerImages(bookSheet2D);
    bookSheet2D.scrollTop = 0;
    if (bookCaption) bookCaption.textContent = item.cap;

    if (bookMode === "book") {
      if (bookPageInd) bookPageInd.textContent = `${bookIndex + 1} / ${BOOK_PAGES.length}`;
      if (bookNav) bookNav.classList.remove("hidden");
      if (bookPrev) bookPrev.disabled = bookIndex === 0;
      if (bookNext) bookNext.disabled = bookIndex === BOOK_PAGES.length - 1;
      if (bookSideDesc) bookSideDesc.innerHTML = 'Refizemos cada página em <strong>2D nítido</strong>, preservando as cores do papel, as anotações em rosa e laranja, o print colado e a foto real da capa, mas fácil de ler no iPhone.';
      if (bookSideQuote) bookSideQuote.textContent = "“toque na página para abrir o modo leitura em tela cheia (e ainda dá pra ver a foto original quando quiser!).”";
    } else {
      if (bookNav) bookNav.classList.add("hidden");
      if (bookSideDesc) bookSideDesc.innerHTML = item.desc;
      if (bookSideQuote) bookSideQuote.textContent = item.quote;
    }

    if (readerModal && !readerModal.classList.contains("hidden")) {
      renderReader();
    }
  }

  function renderReader() {
    const item = currentBookItem();
    if (!item) return;
    readerSheetHolder.innerHTML = sheetMarkup(item);
    if (window.StoryVault) window.StoryVault.hydrateContainerImages(readerSheetHolder);
    readerScroll.scrollTop = 0;
    readerTitle.textContent = item.cap;
    if (bookMode === "book") {
      readerFooter.classList.remove("hidden");
      readerInd.textContent = `${bookIndex + 1} / ${BOOK_PAGES.length}`;
      readerPrev.disabled = bookIndex === 0;
      readerNext.disabled = bookIndex === BOOK_PAGES.length - 1;
    } else {
      readerFooter.classList.add("hidden");
    }
  }

  function openReader() {
    renderReader();
    readerModal.classList.remove("hidden");
  }

  function closeReader() {
    readerModal.classList.add("hidden");
  }

  if (readerPrev) {
    readerPrev.addEventListener("click", () => {
      if (bookMode === "book" && bookIndex > 0) { bookIndex -= 1; renderBook(); }
    });
  }

  if (readerNext) {
    readerNext.addEventListener("click", () => {
      if (bookMode === "book" && bookIndex < BOOK_PAGES.length - 1) { bookIndex += 1; renderBook(); }
    });
  }

  if (readerClose) readerClose.addEventListener("click", closeReader);
  if (readerModal) {
    readerModal.addEventListener("click", (e) => {
      if (e.target === readerModal) closeReader();
    });
  }

  function openCurrentOrigPhoto() {
    const item = currentBookItem();
    if (!item) return;
    openLightbox(item.src, item.cap, "foto original da peça física", "");
  }
  if (readerOrigBtn) readerOrigBtn.addEventListener("click", openCurrentOrigPhoto);

  // =====================================================================
  // LIGHTBOX FULLSCREEN ZOOM
  // =====================================================================
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCaption = document.getElementById("lbCaption");
  const lbDate = document.getElementById("lbDate");
  const lbNote = document.getElementById("lbNote");
  const lbClose = document.getElementById("lbClose");

  function openLightbox(src, cap, date, note) {
    stopSlideshow();
    lbImg.src = "";
    setImgSrcResolved(lbImg, src, false);
    lbCaption.textContent = cap || "";
    lbDate.textContent = date || "";
    if (note) {
      lbNote.textContent = note;
      lbNote.classList.remove("hidden");
    } else {
      lbNote.classList.add("hidden");
    }
    lightbox.classList.remove("hidden");
  }

  function closeLightbox() {
    lightbox.classList.add("hidden");
    lbImg.src = "";
  }

  lbClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // =====================================================================
  // DYNAMIC CHAPTER BINDING (called immediately in dev mode or after Vault mount)
  // =====================================================================
  function bindChapters() {
    if (chaptersBound) return;
    if (!document.getElementById("scene-1")) return;
    chaptersBound = true;

    BOOK_PAGES = window.BOOK_PAGES_2D || [];
    EXTRA_LETTERS = window.EXTRA_LETTERS_2D || {};
    scenes = Array.from(document.querySelectorAll(".scene"));

    btnReplay = document.getElementById("btnReplay");
    btnBackCover = document.getElementById("btnBackCover");
    if (btnReplay) btnReplay.addEventListener("click", () => showScene(1));
    if (btnBackCover) btnBackCover.addEventListener("click", () => showScene("cover"));

    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = Number(btn.dataset.goto);
        if (target >= 1 && target <= TOTAL_CHAPTERS) showScene(target);
      });
    });

    // Chapter 1: Chat tabs
    document.querySelectorAll("[data-chat-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-chat-tab");
        document.querySelectorAll("[data-chat-tab]").forEach((b) => b.classList.toggle("active", b === btn));
        document.getElementById("chat-ig").classList.toggle("active", target === "ig");
        document.getElementById("chat-wa").classList.toggle("active", target === "wa");
      });
    });

    // Photo-only polaroid galleries (Ch 2, 3, 9)
    document.querySelectorAll(".polaroid-stage").forEach((stageEl) => {
      const imgEl = stageEl.querySelector(".pol-img");
      const capEl = stageEl.querySelector(".pol-caption");
      const dateEl = stageEl.querySelector(".pol-date");
      const thumbs = stageEl.querySelectorAll(".thumb");
      thumbs.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!isAutoSlideTick) stopSlideshow();
          thumbs.forEach((t) => t.classList.remove("active"));
          btn.classList.add("active");
          setImgSrcResolved(imgEl, btn.dataset.src, isAutoSlideTick);
          capEl.textContent = btn.dataset.cap || "";
          dateEl.textContent = btn.dataset.date || "";
          imgEl.dataset.note = btn.dataset.note || "";
        });
      });
    });

    // Mixed photo + video switchers (Ch 4, 5, 7, 8, 10)
    setupMixedSwitcher("pedidoSwitcher", "pedido");
    setupMixedSwitcher("festaSwitcher", "festa");
    setupMixedSwitcher("funSwitcher", "fun");
    setupMixedSwitcher("agoSwitcher", "ago");
    setupMixedSwitcher("novSwitcher", "nov");

    // Chapter 6: 2D book controls
    bookSheet2D = document.getElementById("bookSheet2D");
    bookCaption = document.getElementById("bookCaption");
    bookPageInd = document.getElementById("bookPageInd");
    bookNav = document.getElementById("bookNav");
    bookPrev = document.getElementById("bookPrev");
    bookNext = document.getElementById("bookNext");
    bookSideDesc = document.getElementById("bookSideDesc");
    bookSideQuote = document.getElementById("bookSideQuote");
    btnOpenReader = document.getElementById("btnOpenReader");
    btnViewOrigPhoto = document.getElementById("btnViewOrigPhoto");

    if (bookPrev) {
      bookPrev.addEventListener("click", (e) => {
        e.stopPropagation();
        if (bookIndex > 0) { bookIndex -= 1; renderBook(); }
      });
    }
    if (bookNext) {
      bookNext.addEventListener("click", (e) => {
        e.stopPropagation();
        if (bookIndex < BOOK_PAGES.length - 1) { bookIndex += 1; renderBook(); }
      });
    }
    document.querySelectorAll("[data-item-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        bookMode = btn.dataset.itemMode;
        document.querySelectorAll("[data-item-mode]").forEach((b) => b.classList.toggle("active", b === btn));
        renderBook();
      });
    });
    if (bookSheet2D) bookSheet2D.addEventListener("click", openReader);
    if (btnOpenReader) btnOpenReader.addEventListener("click", openReader);
    if (btnViewOrigPhoto) btnViewOrigPhoto.addEventListener("click", openCurrentOrigPhoto);

    // Lightbox zoom triggers
    document.querySelectorAll("[data-zoom-trigger]").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest(".book-nav") || e.target.closest("button")) return;
        const img = card.querySelector("img");
        if (!img) return;
        const cap = card.querySelector(".pol-caption")?.textContent || "";
        const date = card.querySelector(".pol-date")?.textContent || "";
        openLightbox(img.src || img.dataset.origSrc, cap, date, img.dataset.note || "");
      });
    });

    bindVideoDucking();
  }

  // =====================================================================
  // PUBLIC COVER 3D FRAME FLIP (works even before password unlock)
  // =====================================================================
  (function bindPublicCoverFlip() {
    if (window.__coverFlipBound) return;
    const frame3dScene = document.getElementById("frame3dScene");
    const frame3d = document.getElementById("frame3d");
    const frame3dBack = document.getElementById("frame3dBack");
    const coverStamp = document.querySelector("#scene-cover .stamp-tag");
    if (!frame3d) return;
    window.__coverFlipBound = true;

    let lastFlipTs = 0;
    function markVersoFound() {
      try {
        const key = "nossa_historia_ee_v1";
        const arr = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(arr) && !arr.includes("verso")) {
          arr.push("verso");
          localStorage.setItem(key, JSON.stringify(arr));
        }
      } catch {}
    }
    function toggleFlip() {
      const now = Date.now();
      if (now - lastFlipTs < 450) return;
      lastFlipTs = now;
      const isFlipped = frame3d.classList.toggle("is-flipped");
      if (frame3dScene) frame3dScene.classList.toggle("is-flipped", isFlipped);
      if (frame3dBack) frame3dBack.setAttribute("aria-hidden", isFlipped ? "false" : "true");
      if (isFlipped) markVersoFound();
    }
    function multiTap(el, count, windowMs, cb) {
      if (!el) return;
      let taps = 0;
      let last = 0;
      el.addEventListener("click", () => {
        const now = Date.now();
        taps = now - last <= windowMs ? taps + 1 : 1;
        last = now;
        if (taps >= count) { taps = 0; last = 0; cb(); }
      });
    }
    multiTap(frame3d, 2, 750, toggleFlip);
    multiTap(coverStamp, 3, 1200, toggleFlip);
    if (frame3dBack) {
      frame3dBack.addEventListener("click", (e) => {
        if (frame3d.classList.contains("is-flipped")) {
          e.stopPropagation();
          toggleFlip();
        }
      });
    }
  })();

  // =====================================================================
  // CHAPTER 11: COUNT-UP STATS ANIMATION
  // =====================================================================
  let statsAnimated = false;
  function animateStats() {
    if (statsAnimated) return;
    statsAnimated = true;
    document.querySelectorAll(".stat-num").forEach((el) => {
      const target = Number(el.dataset.count || 0);
      const start = performance.now();
      const dur = 1350;
      function tick(now) {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(target * eased);
        el.textContent = val.toLocaleString("pt-BR");
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  // =====================================================================
  // CHAPTER 12: FALLING ROSE PETALS
  // =====================================================================
  function spawnPetals() {
    if (petalsSpawned) return;
    petalsSpawned = true;
    const layer = document.getElementById("petalsLayer");
    for (let i = 0; i < 18; i++) {
      const p = document.createElement("span");
      p.className = "petal";
      p.style.left = `${Math.random() * 100}%`;
      p.style.animationDuration = `${7 + Math.random() * 7}s`;
      p.style.animationDelay = `${Math.random() * 5}s`;
      p.style.setProperty("--drift", `${(Math.random() - 0.5) * 90}px`);
      layer.appendChild(p);
    }
  }

  window.StoryApp = { bindChapters };

  // Initialize — keep internal media & preloading completely locked until password verified
  syncNarrationModeUI();
  syncMusicUI();

  const init = () => {
    bindChapters();
    const qp = new URLSearchParams(window.location.search).get("scene");
    if (!window.StoryAuth || window.StoryAuth.isUnlocked()) {
      onContentUnlocked();
      showScene(qp || "cover");
    } else {
      showScene("cover");
    }
  };

  if (window.StoryVault && window.StoryVault.ready) {
    window.StoryVault.ready.finally(init);
  } else {
    init();
  }
})();
