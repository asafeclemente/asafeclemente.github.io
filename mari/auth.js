/* =====================================================================
   NOSSA HISTÓRIA — PBKDF2-SHA256 + AES-256-GCM Password Gate
   Delegates cryptographic unlock to window.StoryVault (mari/vault.js).
   Zero plaintext secrets or fast SHA-256 hashes are stored here.
   ===================================================================== */

(() => {
  "use strict";

  const DEV_SESSION_KEY = "nh_unlocked_dev_v1";

  function isVaultActive() {
    return Boolean(window.StoryVault && window.StoryVault.isVaultMode());
  }

  function isUnlocked() {
    if (isVaultActive()) {
      return window.StoryVault.isUnlocked();
    }
    try {
      return sessionStorage.getItem(DEV_SESSION_KEY) === "1";
    } catch {
      return false;
    }
  }

  function hydrateLockedMedia() {
    if (window.StoryVault && typeof window.StoryVault.hydrateLockedMedia === "function") {
      window.StoryVault.hydrateLockedMedia();
      return;
    }
    const bgMusic = document.getElementById("bgMusicEl");
    if (bgMusic && bgMusic.dataset.lockedSrc) {
      bgMusic.setAttribute("src", bgMusic.dataset.lockedSrc);
      bgMusic.removeAttribute("data-locked-src");
      bgMusic.setAttribute("preload", "auto");
      bgMusic.load();
    }
    const stage = document.getElementById("stage");
    if (!stage) return;
    stage.querySelectorAll("[data-locked-poster]").forEach((el) => {
      el.setAttribute("poster", el.dataset.lockedPoster);
      el.removeAttribute("data-locked-poster");
    });
    stage.querySelectorAll("[data-locked-src]").forEach((el) => {
      el.setAttribute("src", el.dataset.lockedSrc);
      el.removeAttribute("data-locked-src");
    });
  }

  // Modal references
  const modalEl = document.getElementById("authModal");
  const cardEl = document.getElementById("authCard");
  const closeBtn = document.getElementById("authClose");
  const formEl = document.getElementById("authForm");
  const inputEl = document.getElementById("authInput");
  const errEl = document.getElementById("authError");
  const submitBtn = document.getElementById("authSubmit");

  let pendingOnSuccess = null;
  let pendingOnBeforeVerify = null;
  let checking = false;

  function closeModal() {
    if (!modalEl) return;
    modalEl.classList.add("hidden");
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }
  }

  function showError(msg) {
    if (errEl) {
      errEl.textContent = msg;
      errEl.classList.remove("hidden");
    }
    if (cardEl) {
      cardEl.classList.remove("is-shaking");
      void cardEl.offsetWidth;
      cardEl.classList.add("is-shaking");
    }
  }

  function requireUnlock(opts) {
    const onSuccess = typeof opts === "function" ? opts : opts && opts.onSuccess;
    const onBeforeVerify = typeof opts === "object" && opts ? opts.onBeforeVerify : null;

    if (isUnlocked()) {
      hydrateLockedMedia();
      if (onBeforeVerify) onBeforeVerify();
      if (onSuccess) onSuccess();
      return;
    }

    pendingOnSuccess = onSuccess || null;
    pendingOnBeforeVerify = onBeforeVerify || null;

    if (!modalEl) return;
    modalEl.classList.remove("hidden");
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }
    setTimeout(() => {
      if (inputEl) inputEl.focus();
    }, 80);
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (modalEl) {
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeModal();
    });
  }

  if (formEl) {
    formEl.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (checking) return;
      const val = inputEl ? inputEl.value : "";
      if (!val.trim()) {
        showError("digite a frase secreta primeiro 😉");
        if (inputEl) inputEl.focus();
        return;
      }

      // Unlock AudioContext synchronously inside the user submit gesture
      if (pendingOnBeforeVerify) {
        try { pendingOnBeforeVerify(); } catch {}
      }

      checking = true;
      const origBtnText = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "desbloqueando…";
      }

      let ok = false;
      let errMsg = "";
      try {
        if (window.StoryVault) {
          await window.StoryVault.ready;
        }
        if (isVaultActive()) {
          ok = await window.StoryVault.unlockWithPassphrase(val);
        } else {
          // Local unencrypted dev mode (before running encrypt-mari.mjs)
          ok = true;
          try { sessionStorage.setItem(DEV_SESSION_KEY, "1"); } catch {}
        }
      } catch (err) {
        ok = false;
        errMsg = err && err.message ? err.message : "";
      }

      checking = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = origBtnText || "desbloquear ♥";
      }

      if (ok) {
        hydrateLockedMedia();
        closeModal();
        const cb = pendingOnSuccess;
        pendingOnSuccess = null;
        pendingOnBeforeVerify = null;
        if (cb) cb();
      } else {
        showError(errMsg || "hmm… não bateu! tenta escrever a frase secreta certinha 😉");
        if (inputEl) {
          inputEl.focus();
          inputEl.select();
        }
      }
    });
  }

  window.StoryAuth = {
    isUnlocked,
    requireUnlock,
    hydrateLockedMedia,
    closeModal,
  };
})();
