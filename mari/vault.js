/* =====================================================================
   NOSSA HISTÓRIA — Client-Side AES-256-GCM + PBKDF2-SHA256 Vault Engine
   Decrypts chapters HTML, book2d.js, easter-eggs.js, photos, videos,
   and audio on-the-fly in memory using Web Crypto API (SubtleCrypto).
   Zero plaintext secrets or media filenames exist in the public repo.
   ===================================================================== */

(() => {
  "use strict";

  const SESSION_MK_KEY = "nh_vault_mk_v1";
  const MANIFEST_URL = "vault/manifest.json";

  let manifest = null;
  let vaultMode = false;
  let masterKey = null;      // CryptoKey (AES-GCM)
  let assetIndex = null;     // { origPath: { file, mime, bytes } }
  let mounted = false;

  const blobCache = new Map();      // origPath -> blob: URL
  const pendingAssets = new Map();  // origPath -> Promise<string>

  function normalizeInput(raw) {
    return String(raw || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/(.)\1+/g, "$1");
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function bytesToB64(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function normPath(raw) {
    if (!raw || typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("blob:") || trimmed.startsWith("data:") || trimmed.startsWith("http")) {
      return "";
    }
    return trimmed.replace(/^\.\//, "");
  }

  async function decryptBuffer(encArrayBuffer, key = masterKey) {
    if (!key) throw new Error("Vault locked");
    const u8 = encArrayBuffer instanceof Uint8Array ? encArrayBuffer : new Uint8Array(encArrayBuffer);
    const iv = u8.subarray(0, 12);
    const ctWithTag = u8.subarray(12);
    return window.crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ctWithTag);
  }

  async function fetchAndDecrypt(url) {
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
    const buf = await res.arrayBuffer();
    return decryptBuffer(buf);
  }

  async function loadManifest() {
    if (manifest) return manifest;
    try {
      const res = await fetch(MANIFEST_URL, { cache: "no-cache" });
      if (!res.ok) {
        vaultMode = false;
        return null;
      }
      manifest = await res.json();
      vaultMode = Boolean(manifest && manifest.v === 1 && Array.isArray(manifest.keys));
      return manifest;
    } catch {
      vaultMode = false;
      return null;
    }
  }

  async function importMasterKey(rawBytes) {
    return window.crypto.subtle.importKey(
      "raw",
      rawBytes,
      { name: "AES-GCM" },
      false,
      ["decrypt"]
    );
  }

  async function mountVaultContent() {
    if (mounted || !masterKey || !manifest) return;

    const decoder = new TextDecoder();
    const [indexPlain, chaptersPlain, book2dPlain, eePlain] = await Promise.all([
      fetchAndDecrypt(manifest.payloads.index),
      fetchAndDecrypt(manifest.payloads.chapters),
      fetchAndDecrypt(manifest.payloads.book2d),
      fetchAndDecrypt(manifest.payloads.easterEggs),
    ]);

    assetIndex = JSON.parse(decoder.decode(indexPlain));

    // 1. Mount decrypted chapters HTML into #stage
    const chaptersHtml = decoder.decode(chaptersPlain);
    const mountEl = document.getElementById("vaultMount");
    if (mountEl) {
      const tpl = document.createElement("template");
      tpl.innerHTML = chaptersHtml;
      mountEl.replaceWith(tpl.content);
    }

    // 2. Execute decrypted book2d.js (sets window.BOOK_PAGES_2D & window.EXTRA_LETTERS_2D)
    const book2dCode = decoder.decode(book2dPlain);
    new Function(book2dCode)();

    // 3. Bind chapter interactions in app.js
    if (window.StoryApp && typeof window.StoryApp.bindChapters === "function") {
      window.StoryApp.bindChapters();
    }

    // 4. Execute decrypted easter-eggs.js (now that #scene-1..12 are in the DOM)
    const eeCode = decoder.decode(eePlain);
    new Function(eeCode)();

    mounted = true;
  }

  async function unlockWithPassphrase(raw) {
    const m = await loadManifest();
    if (!m) return false;
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("HTTPS obrigatório para descriptografia (Web Crypto API indisponível).");
    }

    const norm = normalizeInput(raw);
    if (!norm) return false;

    const passKey = await window.crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(norm),
      "PBKDF2",
      false,
      ["deriveKey"]
    );

    const kek = await window.crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: b64ToBytes(m.salt),
        iterations: m.iterations,
        hash: "SHA-256",
      },
      passKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );

    let rawMk = null;
    for (const entry of m.keys) {
      try {
        const plain = await window.crypto.subtle.decrypt(
          { name: "AES-GCM", iv: b64ToBytes(entry.iv) },
          kek,
          b64ToBytes(entry.ct)
        );
        rawMk = new Uint8Array(plain);
        break;
      } catch {
        // Not this wrapped key variation
      }
    }

    if (!rawMk) return false;

    masterKey = await importMasterKey(rawMk);
    try {
      sessionStorage.setItem(SESSION_MK_KEY, bytesToB64(rawMk));
    } catch {}

    await mountVaultContent();
    return true;
  }

  async function tryRestoreSession() {
    const m = await loadManifest();
    if (!m) return false;
    try {
      const saved = sessionStorage.getItem(SESSION_MK_KEY);
      if (!saved) return false;
      const rawMk = b64ToBytes(saved);
      if (rawMk.length !== 32) return false;
      masterKey = await importMasterKey(rawMk);
      await mountVaultContent();
      return true;
    } catch {
      try { sessionStorage.removeItem(SESSION_MK_KEY); } catch {}
      masterKey = null;
      return false;
    }
  }

  function hasAsset(origPath) {
    const clean = normPath(origPath);
    return Boolean(clean && assetIndex && assetIndex[clean]);
  }

  function getCachedBlobUrl(origPath) {
    const clean = normPath(origPath);
    if (!clean) return "";
    return blobCache.get(clean) || "";
  }

  async function fetchAssetBlobUrl(origPath) {
    const clean = normPath(origPath);
    if (!clean) return origPath || "";
    if (!vaultMode || !assetIndex || !assetIndex[clean]) {
      return origPath;
    }
    if (blobCache.has(clean)) {
      return blobCache.get(clean);
    }
    if (pendingAssets.has(clean)) {
      return pendingAssets.get(clean);
    }

    const info = assetIndex[clean];
    const p = (async () => {
      const plainBuf = await fetchAndDecrypt(info.file);
      const blob = new Blob([plainBuf], { type: info.mime || "application/octet-stream" });
      const blobUrl = URL.createObjectURL(blob);
      blobCache.set(clean, blobUrl);
      return blobUrl;
    })().finally(() => {
      pendingAssets.delete(clean);
    });

    pendingAssets.set(clean, p);
    return p;
  }

  function hydrateImg(imgEl, origPath) {
    const clean = normPath(origPath);
    if (!imgEl || !clean) return;
    imgEl.dataset.origSrc = clean;
    const cached = getCachedBlobUrl(clean);
    if (cached) {
      if (imgEl.getAttribute("src") !== cached) imgEl.setAttribute("src", cached);
      return;
    }
    fetchAssetBlobUrl(clean)
      .then((url) => {
        if (imgEl.dataset.origSrc === clean && imgEl.getAttribute("src") !== url) {
          imgEl.setAttribute("src", url);
        }
      })
      .catch(() => {});
  }

  function hydrateVideo(vidEl, origSrc, origPoster) {
    if (!vidEl) return;
    if (origPoster) {
      const cleanPoster = normPath(origPoster);
      if (cleanPoster) {
        vidEl.dataset.origPoster = cleanPoster;
        const cachedPoster = getCachedBlobUrl(cleanPoster);
        if (cachedPoster) {
          vidEl.setAttribute("poster", cachedPoster);
        } else {
          fetchAssetBlobUrl(cleanPoster)
            .then((url) => {
              if (vidEl.dataset.origPoster === cleanPoster) vidEl.setAttribute("poster", url);
            })
            .catch(() => {});
        }
      }
    }
    if (origSrc) {
      const cleanSrc = normPath(origSrc);
      if (cleanSrc) {
        vidEl.dataset.origSrc = cleanSrc;
        const cachedSrc = getCachedBlobUrl(cleanSrc);
        if (cachedSrc && vidEl.getAttribute("src") !== cachedSrc) {
          vidEl.setAttribute("src", cachedSrc);
        }
      }
    }
  }

  function hydrateContainerImages(rootEl) {
    if (!rootEl || !vaultMode) return;
    rootEl.querySelectorAll("img").forEach((img) => {
      const raw = img.dataset.origSrc || img.dataset.lockedSrc || img.getAttribute("src");
      if (raw && hasAsset(raw)) {
        img.removeAttribute("data-locked-src");
        hydrateImg(img, raw);
      }
    });
  }

  function hydrateLockedMedia() {
    const bgMusic = document.getElementById("bgMusicEl");
    if (bgMusic && bgMusic.dataset.lockedSrc) {
      const raw = bgMusic.dataset.lockedSrc;
      bgMusic.dataset.origSrc = raw;
      bgMusic.removeAttribute("data-locked-src");
      if (vaultMode && hasAsset(raw)) {
        fetchAssetBlobUrl(raw)
          .then((url) => {
            bgMusic.setAttribute("src", url);
            bgMusic.setAttribute("preload", "auto");
            bgMusic.load();
          })
          .catch(() => {});
      } else {
        bgMusic.setAttribute("src", raw);
        bgMusic.setAttribute("preload", "auto");
        bgMusic.load();
      }
    }

    const stage = document.getElementById("stage");
    if (!stage) return;

    stage.querySelectorAll("video[data-locked-poster], video[data-locked-src]").forEach((vid) => {
      const rawPoster = vid.dataset.lockedPoster || "";
      const rawSrc = vid.dataset.lockedSrc || "";
      vid.removeAttribute("data-locked-poster");
      vid.removeAttribute("data-locked-src");
      if (vaultMode) {
        hydrateVideo(vid, rawSrc, rawPoster);
      } else {
        if (rawPoster) vid.setAttribute("poster", rawPoster);
        if (rawSrc) vid.setAttribute("src", rawSrc);
      }
    });

    stage.querySelectorAll("img[data-locked-src]").forEach((img) => {
      const raw = img.dataset.lockedSrc;
      img.removeAttribute("data-locked-src");
      if (vaultMode && hasAsset(raw)) {
        hydrateImg(img, raw);
      } else {
        img.setAttribute("src", raw);
      }
    });
  }

  // Kick off manifest detection + session restore immediately
  const ready = tryRestoreSession();

  window.StoryVault = {
    ready,
    isVaultMode: () => vaultMode,
    isUnlocked: () => Boolean(masterKey && mounted),
    unlockWithPassphrase,
    hasAsset,
    getCachedBlobUrl,
    fetchAssetBlobUrl,
    hydrateImg,
    hydrateVideo,
    hydrateContainerImages,
    hydrateLockedMedia,
    normalizeInput,
  };
})();
