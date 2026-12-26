#!/usr/bin/env node
/**
 * encrypt-mari.mjs — Zero-dependency AES-256-GCM + PBKDF2-SHA256 vault builder
 *
 * Encrypts all private content inside mari/ (chapters HTML, book2d.js,
 * easter-eggs.js, photos, cartinhas, posters, videos, and audio) into
 * mari/vault/ with randomized filenames so zero personal data or filenames
 * remain in plaintext in the public repository.
 *
 * Usage:
 *   node scripts/encrypt-mari.mjs
 *   node scripts/encrypt-mari.mjs --passphrases-file .mari-passphrases.txt
 *   node scripts/encrypt-mari.mjs --from-backup
 *   node scripts/encrypt-mari.mjs --text-only
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const MARI_DIR = path.join(REPO_ROOT, "mari");
const BACKUP_DIR = path.join(REPO_ROOT, ".mari-private");
const VAULT_DIR = path.join(MARI_DIR, "vault");
const VAULT_ASSETS_DIR = path.join(VAULT_DIR, "assets");

const PBKDF2_ITERATIONS = 310000;

const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
};

// Public cover assets that stay unencrypted so the Cover screen renders immediately
const PUBLIC_MEDIA_FILES = new Set([
  "media/porta-retrato.jpg",
  "media/bg-scrapbook.jpg",
]);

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

function encryptAesGcm(plaintextBuf, keyBuf) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", keyBuf, iv);
  const ct = Buffer.concat([cipher.update(plaintextBuf), cipher.final()]);
  const tag = cipher.getAuthTag(); // 16 bytes
  // Format: [12-byte IV][ciphertext][16-byte auth tag] (matches Web Crypto AES-GCM)
  return Buffer.concat([iv, ct, tag]);
}

function walkFiles(dir, baseDir = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".DS_Store") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, baseDir));
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, full).split(path.sep).join("/");
      out.push({ full, rel });
    }
  }
  return out;
}

function copyDirRecursive(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === ".DS_Store") continue;
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else if (entry.isFile()) fs.copyFileSync(s, d);
  }
}

function shuffleInPlace(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function parseArgs(argv) {
  const args = { passphrasesFile: null, fromBackup: false, textOnly: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--passphrases-file" && argv[i + 1]) {
      args.passphrasesFile = path.resolve(process.cwd(), argv[++i]);
    } else if (argv[i] === "--from-backup") {
      args.fromBackup = true;
    } else if (argv[i] === "--text-only") {
      args.textOnly = true;
    }
  }
  return args;
}

async function promptSinglePassphrase(promptText) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ans = await new Promise((resolve) => rl.question(promptText, resolve));
  rl.close();
  return ans;
}

function unwrapMasterKeyFromManifest(manifest, rawPhrase) {
  const norm = normalizeInput(rawPhrase);
  if (!norm) return null;
  const salt = Buffer.from(manifest.salt, "base64");
  const kek = crypto.pbkdf2Sync(Buffer.from(norm, "utf8"), salt, manifest.iterations, 32, "sha256");

  for (const entry of manifest.keys) {
    try {
      const iv = Buffer.from(entry.iv, "base64");
      const ctWithTag = Buffer.from(entry.ct, "base64");
      const tag = ctWithTag.subarray(ctWithTag.length - 16);
      const ct = ctWithTag.subarray(0, ctWithTag.length - 16);
      const decipher = crypto.createDecipheriv("aes-256-gcm", kek, iv);
      decipher.setAuthTag(tag);
      return Buffer.concat([decipher.update(ct), decipher.final()]);
    } catch {
      // try next wrapped key
    }
  }
  return null;
}

async function promptPassphrases() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const ask = (q) => new Promise((resolve) => rl.question(q, resolve));

  console.log("\n=== Criptografia do projeto Mari (AES-256-GCM + PBKDF2-SHA256) ===");
  console.log("Digite a frase secreta principal (e, se quiser, variações aceitas).");
  console.log("Acentuação, maiúsculas e espaços extras são normalizados automaticamente.");
  console.log("Pressione ENTER em uma linha vazia para finalizar.\n");

  const phrases = [];
  while (true) {
    const label = phrases.length === 0 ? "Frase secreta #1: " : `Variação #${phrases.length + 1} (ou ENTER para continuar): `;
    const ans = await ask(label);
    if (!ans.trim()) {
      if (phrases.length === 0) {
        console.log("Você precisa informar pelo menos 1 frase secreta.");
        continue;
      }
      break;
    }
    phrases.push(ans);
  }
  rl.close();
  return phrases;
}

function extractChaptersFromHtml(html) {
  // Find start of Chapter 1 comment or <section ... data-scene="1"
  const sec1Match = html.match(/(\s*<!--[\s\S]*?CAP[ÍI]TULO 1[\s\S]*?-->\s*)?<section\b[^>]*\bdata-scene="1"[^>]*>/i);
  if (!sec1Match) {
    throw new Error("Não foi possível localizar o Capítulo 1 (data-scene=\"1\") em mari/index.html.");
  }
  const startIdx = sec1Match.index;
  const mainCloseIdx = html.indexOf("</main>", startIdx);
  if (mainCloseIdx === -1) {
    throw new Error("Não foi possível localizar </main> em mari/index.html.");
  }

  const chaptersHtml = html.slice(startIdx, mainCloseIdx).trim();
  let publicHtml =
    html.slice(0, startIdx) +
    "\n    <!-- Encrypted chapters mounted here after PBKDF2 + AES-256-GCM unlock -->\n" +
    '    <div id="vaultMount" aria-hidden="true"></div>\n\n  ' +
    html.slice(mainCloseIdx);

  // Remove plaintext script tags for book2d.js and easter-eggs.js (loaded from vault after unlock)
  publicHtml = publicHtml.replace(/\s*<script\s+src="book2d\.js(?:\?[^"]*)?"\s*><\/script>/gi, "");
  publicHtml = publicHtml.replace(/\s*<script\s+src="easter-eggs\.js(?:\?[^"]*)?"\s*><\/script>/gi, "");

  // Ensure vault.js is loaded right before auth.js
  if (!/src="vault\.js/i.test(publicHtml)) {
    publicHtml = publicHtml.replace(
      /(<script\s+src="auth\.js(?:\?[^"]*)?"\s*><\/script>)/i,
      '<script src="vault.js?v=20261226a"></script>\n  $1'
    );
  }

  // Update cache-busting query strings for updated scripts
  publicHtml = publicHtml.replace(/src="preloader\.js(?:\?[^"]*)?"/i, 'src="preloader.js?v=20261226a"');
  publicHtml = publicHtml.replace(/src="auth\.js(?:\?[^"]*)?"/i, 'src="auth.js?v=20261226a"');
  publicHtml = publicHtml.replace(/src="app\.js(?:\?[^"]*)?"/i, 'src="app.js?v=20261226a"');

  return { publicHtml, chaptersHtml };
}

async function runTextOnly(args) {
  const t0 = Date.now();
  const manifestPath = path.join(VAULT_DIR, "manifest.json");
  if (!fs.existsSync(manifestPath)) {
    console.error("Erro: mari/vault/manifest.json não encontrado.");
    console.error("Rode primeiro a criptografia completa: node scripts/encrypt-mari.mjs");
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

  // Check where plaintext text files live (mari/ if decrypted, otherwise .mari-private/)
  const mariHtmlExists = fs.existsSync(path.join(MARI_DIR, "index.html"));
  const mariHasChapters =
    mariHtmlExists &&
    /data-scene="1"/i.test(fs.readFileSync(path.join(MARI_DIR, "index.html"), "utf8")) &&
    fs.existsSync(path.join(MARI_DIR, "book2d.js")) &&
    fs.existsSync(path.join(MARI_DIR, "easter-eggs.js"));

  let srcDir = BACKUP_DIR;
  if (!args.fromBackup && mariHasChapters) {
    srcDir = MARI_DIR;
    // Keep .mari-private/ text backup in sync
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    fs.copyFileSync(path.join(MARI_DIR, "index.html"), path.join(BACKUP_DIR, "index.html"));
    fs.copyFileSync(path.join(MARI_DIR, "book2d.js"), path.join(BACKUP_DIR, "book2d.js"));
    fs.copyFileSync(path.join(MARI_DIR, "easter-eggs.js"), path.join(BACKUP_DIR, "easter-eggs.js"));
    console.log("Lendo textos editados de mari/ (e sincronizando backup em .mari-private/)...");
  } else {
    if (
      !fs.existsSync(path.join(BACKUP_DIR, "index.html")) ||
      !fs.existsSync(path.join(BACKUP_DIR, "book2d.js")) ||
      !fs.existsSync(path.join(BACKUP_DIR, "easter-eggs.js"))
    ) {
      console.error("Erro: arquivos de texto não encontrados em .mari-private/ nem em mari/.");
      console.error("Se quiser restaurar a partir do vault, rode primeiro: node scripts/decrypt-mari.mjs");
      process.exit(1);
    }
    console.log(`Lendo textos editados de ${path.relative(REPO_ROOT, BACKUP_DIR)}/...`);
  }

  // Obtain 1 current passphrase to unwrap existing masterKey
  let rawPhrase = "";
  if (args.passphrasesFile) {
    if (!fs.existsSync(args.passphrasesFile)) {
      console.error(`Arquivo de senhas não encontrado: ${args.passphrasesFile}`);
      process.exit(1);
    }
    const first = fs
      .readFileSync(args.passphrasesFile, "utf8")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l && !l.startsWith("#"));
    rawPhrase = first || "";
  } else if (process.env.MARI_PASSPHRASE) {
    rawPhrase = process.env.MARI_PASSPHRASE;
  } else if (process.env.MARI_PASSPHRASES) {
    rawPhrase = process.env.MARI_PASSPHRASES.split(/\r?\n/).find((l) => l.trim()) || "";
  } else {
    rawPhrase = await promptSinglePassphrase("Digite uma frase secreta atual para destravar a chave mestra: ");
  }

  const masterKey = unwrapMasterKeyFromManifest(manifest, rawPhrase);
  if (!masterKey) {
    console.error("Erro: frase secreta incorreta (não foi possível abrir a chave mestra atual).");
    process.exit(1);
  }

  // Re-encrypt ONLY chapters.html.enc, book2d.js.enc, easter-eggs.js.enc with fresh random IVs
  const fullHtml = fs.readFileSync(path.join(srcDir, "index.html"), "utf8");
  const { publicHtml, chaptersHtml } = extractChaptersFromHtml(fullHtml);
  fs.writeFileSync(path.join(MARI_DIR, manifest.payloads.chapters), encryptAesGcm(Buffer.from(chaptersHtml, "utf8"), masterKey));

  const book2dBuf = fs.readFileSync(path.join(srcDir, "book2d.js"));
  const eeBuf = fs.readFileSync(path.join(srcDir, "easter-eggs.js"));
  fs.writeFileSync(path.join(MARI_DIR, manifest.payloads.book2d), encryptAesGcm(book2dBuf, masterKey));
  fs.writeFileSync(path.join(MARI_DIR, manifest.payloads.easterEggs), encryptAesGcm(eeBuf, masterKey));

  // Update public mari/index.html shell and ensure plaintext JS scripts are not left behind
  fs.writeFileSync(path.join(MARI_DIR, "index.html"), publicHtml, "utf8");
  fs.rmSync(path.join(MARI_DIR, "book2d.js"), { force: true });
  fs.rmSync(path.join(MARI_DIR, "easter-eggs.js"), { force: true });

  const elapsedMs = Date.now() - t0;
  console.log(`\n✓ Modo --text-only concluído em ${elapsedMs} ms!`);
  console.log("  • Atualizados: chapters.html.enc, book2d.js.enc, easter-eggs.js.enc e mari/index.html");
  console.log("  • Preservados (intocados): manifest.json, index.json.enc e todos os arquivos em mari/vault/assets/");
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.textOnly) {
    await runTextOnly(args);
    return;
  }

  // Determine source directory (mari/ if plaintext exists, or .mari-private/ if already encrypted)
  const hasPlaintextInMari =
    fs.existsSync(path.join(MARI_DIR, "book2d.js")) &&
    fs.existsSync(path.join(MARI_DIR, "easter-eggs.js")) &&
    fs.existsSync(path.join(MARI_DIR, "audio"));

  let srcDir = MARI_DIR;
  if (args.fromBackup || !hasPlaintextInMari) {
    if (!fs.existsSync(path.join(BACKUP_DIR, "index.html"))) {
      console.error("Erro: arquivos em texto claro não encontrados em mari/ nem em .mari-private/.");
      console.error("Se quiser restaurar a partir do vault, rode primeiro: node scripts/decrypt-mari.mjs");
      process.exit(1);
    }
    srcDir = BACKUP_DIR;
    console.log(`Usando backup privado em: ${path.relative(REPO_ROOT, BACKUP_DIR)}/`);
  } else {
    // Save clean backup into .mari-private/ (gitignored)
    console.log(`Salvando backup dos arquivos originais em ${path.relative(REPO_ROOT, BACKUP_DIR)}/ (ignorado no .gitignore)...`);
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    fs.copyFileSync(path.join(MARI_DIR, "index.html"), path.join(BACKUP_DIR, "index.html"));
    fs.copyFileSync(path.join(MARI_DIR, "book2d.js"), path.join(BACKUP_DIR, "book2d.js"));
    fs.copyFileSync(path.join(MARI_DIR, "easter-eggs.js"), path.join(BACKUP_DIR, "easter-eggs.js"));
    copyDirRecursive(path.join(MARI_DIR, "audio"), path.join(BACKUP_DIR, "audio"));
    copyDirRecursive(path.join(MARI_DIR, "media"), path.join(BACKUP_DIR, "media"));
  }

  // Gather passphrases
  let rawPhrases = [];
  if (args.passphrasesFile) {
    if (!fs.existsSync(args.passphrasesFile)) {
      console.error(`Arquivo de senhas não encontrado: ${args.passphrasesFile}`);
      process.exit(1);
    }
    rawPhrases = fs
      .readFileSync(args.passphrasesFile, "utf8")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));
  } else if (process.env.MARI_PASSPHRASES) {
    rawPhrases = process.env.MARI_PASSPHRASES.split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
  } else {
    rawPhrases = await promptPassphrases();
  }

  const normalizedSet = new Set();
  for (const p of rawPhrases) {
    const n = normalizeInput(p);
    if (n) normalizedSet.add(n);
  }
  const normalizedList = Array.from(normalizedSet);
  if (normalizedList.length === 0) {
    console.error("Erro: nenhuma frase secreta válida informada.");
    process.exit(1);
  }

  console.log(`\nGerando chave mestra AES-256 e envelopando ${normalizedList.length} variação(ões) com PBKDF2-SHA256 (${PBKDF2_ITERATIONS.toLocaleString("pt-BR")} iterações)...`);

  const masterKey = crypto.randomBytes(32);
  const kdfSalt = crypto.randomBytes(16);

  const wrappedKeys = normalizedList.map((norm) => {
    const kek = crypto.pbkdf2Sync(Buffer.from(norm, "utf8"), kdfSalt, PBKDF2_ITERATIONS, 32, "sha256");
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", kek, iv);
    const ct = Buffer.concat([cipher.update(masterKey), cipher.final(), cipher.getAuthTag()]);
    return {
      iv: iv.toString("base64"),
      ct: ct.toString("base64"),
    };
  });
  shuffleInPlace(wrappedKeys);

  // Clean and recreate vault/
  fs.rmSync(VAULT_DIR, { recursive: true, force: true });
  fs.mkdirSync(VAULT_ASSETS_DIR, { recursive: true });

  // 1. Extract & encrypt chapters HTML
  const fullHtml = fs.readFileSync(path.join(srcDir, "index.html"), "utf8");
  const { publicHtml, chaptersHtml } = extractChaptersFromHtml(fullHtml);
  fs.writeFileSync(path.join(VAULT_DIR, "chapters.html.enc"), encryptAesGcm(Buffer.from(chaptersHtml, "utf8"), masterKey));

  // 2. Encrypt book2d.js and easter-eggs.js
  const book2dBuf = fs.readFileSync(path.join(srcDir, "book2d.js"));
  const eeBuf = fs.readFileSync(path.join(srcDir, "easter-eggs.js"));
  fs.writeFileSync(path.join(VAULT_DIR, "book2d.js.enc"), encryptAesGcm(book2dBuf, masterKey));
  fs.writeFileSync(path.join(VAULT_DIR, "easter-eggs.js.enc"), encryptAesGcm(eeBuf, masterKey));

  // 3. Encrypt all private audio & media files with opaque random names
  const assetIndex = {};
  const audioFiles = walkFiles(path.join(srcDir, "audio"), srcDir);
  const mediaFiles = walkFiles(path.join(srcDir, "media"), srcDir);
  const allAssets = [...audioFiles, ...mediaFiles];

  let encryptedCount = 0;
  let totalBytes = 0;

  for (const item of allAssets) {
    // Keep public cover assets unencrypted
    if (PUBLIC_MEDIA_FILES.has(item.rel)) continue;
    // Skip unreferenced couple frame photo (kept safe in .mari-private/)
    if (item.rel === "media/porta-retrato-casal.jpg") continue;

    const ext = path.extname(item.rel).toLowerCase();
    const mime = MIME_BY_EXT[ext] || "application/octet-stream";
    const id = crypto.randomBytes(8).toString("hex");
    const encRel = `vault/assets/${id}.enc`;

    const plainBuf = fs.readFileSync(item.full);
    const encBuf = encryptAesGcm(plainBuf, masterKey);
    fs.writeFileSync(path.join(MARI_DIR, encRel), encBuf);

    assetIndex[item.rel] = { file: encRel, mime, bytes: plainBuf.length };
    encryptedCount += 1;
    totalBytes += plainBuf.length;
  }

  // 4. Encrypt asset index
  const indexJson = Buffer.from(JSON.stringify(assetIndex), "utf8");
  fs.writeFileSync(path.join(VAULT_DIR, "index.json.enc"), encryptAesGcm(indexJson, masterKey));

  // 5. Write public manifest.json (contains ONLY salt, iterations, wrapped keys, and payload paths)
  const manifest = {
    v: 1,
    kdf: "PBKDF2-SHA256",
    iterations: PBKDF2_ITERATIONS,
    salt: kdfSalt.toString("base64"),
    keys: wrappedKeys,
    payloads: {
      index: "vault/index.json.enc",
      chapters: "vault/chapters.html.enc",
      book2d: "vault/book2d.js.enc",
      easterEggs: "vault/easter-eggs.js.enc",
    },
  };
  fs.writeFileSync(path.join(VAULT_DIR, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

  // 6. Write public mari/index.html shell and remove plaintext private files from mari/
  fs.writeFileSync(path.join(MARI_DIR, "index.html"), publicHtml, "utf8");

  const toRemove = [
    path.join(MARI_DIR, "book2d.js"),
    path.join(MARI_DIR, "easter-eggs.js"),
    path.join(MARI_DIR, "audio"),
    path.join(MARI_DIR, "media", "photos"),
    path.join(MARI_DIR, "media", "cartinhas"),
    path.join(MARI_DIR, "media", "posters"),
    path.join(MARI_DIR, "media", "videos"),
    path.join(MARI_DIR, "media", "porta-retrato-casal.jpg"),
  ];
  for (const target of toRemove) {
    fs.rmSync(target, { recursive: true, force: true });
  }

  const mb = (totalBytes / (1024 * 1024)).toFixed(2);
  console.log(`\n✓ Concluído!`);
  console.log(`  • ${encryptedCount} mídias/áudios criptografados (${mb} MB) com nomes aleatórios em mari/vault/assets/`);
  console.log(`  • Capítulos HTML, book2d.js e easter-eggs.js criptografados em mari/vault/`);
  console.log(`  • Arquivos originais preservados localmente em .mari-private/ (não vão para o Git)`);
  console.log(`  • Apenas a capa pública (porta-retrato.jpg + bg-scrapbook.jpg) permanece aberta em mari/media/`);
}

main().catch((err) => {
  console.error("Erro:", err);
  process.exit(1);
});
