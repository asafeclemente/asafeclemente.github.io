#!/usr/bin/env node
/**
 * decrypt-mari.mjs — Restores plaintext files from mari/vault/ using your passphrase
 *
 * Useful when you want to edit chapters, photos, videos, or easter eggs locally
 * on any machine, then re-run `node scripts/encrypt-mari.mjs` before pushing.
 *
 * Usage:
 *   node scripts/decrypt-mari.mjs
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const MARI_DIR = path.join(REPO_ROOT, "mari");
const VAULT_DIR = path.join(MARI_DIR, "vault");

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

function decryptAesGcm(encBuf, keyBuf) {
  const iv = encBuf.subarray(0, 12);
  const tag = encBuf.subarray(encBuf.length - 16);
  const ct = encBuf.subarray(12, encBuf.length - 16);
  const decipher = crypto.createDecipheriv("aes-256-gcm", keyBuf, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]);
}

async function promptPassphrase() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ans = await new Promise((resolve) => rl.question("Digite a frase secreta para restaurar os arquivos locais: ", resolve));
  rl.close();
  return ans;
}

async function main() {
  const manifestPath = path.join(VAULT_DIR, "manifest.json");
  if (!fs.existsSync(manifestPath)) {
    console.error("Erro: mari/vault/manifest.json não encontrado.");
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const raw = process.env.MARI_PASSPHRASE || (await promptPassphrase());
  const norm = normalizeInput(raw);
  if (!norm) {
    console.error("Frase secreta vazia.");
    process.exit(1);
  }

  const salt = Buffer.from(manifest.salt, "base64");
  const kek = crypto.pbkdf2Sync(Buffer.from(norm, "utf8"), salt, manifest.iterations, 32, "sha256");

  let masterKey = null;
  for (const entry of manifest.keys) {
    try {
      const iv = Buffer.from(entry.iv, "base64");
      const ctWithTag = Buffer.from(entry.ct, "base64");
      const tag = ctWithTag.subarray(ctWithTag.length - 16);
      const ct = ctWithTag.subarray(0, ctWithTag.length - 16);
      const decipher = crypto.createDecipheriv("aes-256-gcm", kek, iv);
      decipher.setAuthTag(tag);
      masterKey = Buffer.concat([decipher.update(ct), decipher.final()]);
      break;
    } catch {
      // try next wrapped key
    }
  }

  if (!masterKey) {
    console.error("Erro: frase secreta incorreta.");
    process.exit(1);
  }

  // Restore book2d.js and easter-eggs.js
  const book2d = decryptAesGcm(fs.readFileSync(path.join(MARI_DIR, manifest.payloads.book2d)), masterKey);
  const easterEggs = decryptAesGcm(fs.readFileSync(path.join(MARI_DIR, manifest.payloads.easterEggs)), masterKey);
  fs.writeFileSync(path.join(MARI_DIR, "book2d.js"), book2d);
  fs.writeFileSync(path.join(MARI_DIR, "easter-eggs.js"), easterEggs);

  // Restore chapters into index.html
  const chaptersHtml = decryptAesGcm(fs.readFileSync(path.join(MARI_DIR, manifest.payloads.chapters)), masterKey).toString("utf8");
  let html = fs.readFileSync(path.join(MARI_DIR, "index.html"), "utf8");
  html = html.replace(
    /\s*(?:<!--\s*Encrypted chapters[\s\S]*?-->\s*)?<div\s+id="vaultMount"[^>]*><\/div>/i,
    "\n\n    " + chaptersHtml + "\n"
  );
  if (!/src="book2d\.js/i.test(html)) {
    html = html.replace(
      /(<script\s+src="preloader\.js)/i,
      '<script src="book2d.js"></script>\n  $1'
    );
  }
  if (!/src="easter-eggs\.js/i.test(html)) {
    html = html.replace(
      /(<script\s+src="app\.js[^>]*><\/script>)/i,
      '$1\n  <script src="easter-eggs.js?v=20261221h"></script>'
    );
  }
  fs.writeFileSync(path.join(MARI_DIR, "index.html"), html, "utf8");

  // Restore all media & audio files
  const indexBuf = decryptAesGcm(fs.readFileSync(path.join(MARI_DIR, manifest.payloads.index)), masterKey);
  const assetIndex = JSON.parse(indexBuf.toString("utf8"));

  let restored = 0;
  for (const [origRel, info] of Object.entries(assetIndex)) {
    const outPath = path.join(MARI_DIR, origRel);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const plain = decryptAesGcm(fs.readFileSync(path.join(MARI_DIR, info.file)), masterKey);
    fs.writeFileSync(outPath, plain);
    restored += 1;
  }

  console.log(`✓ Restaurado com sucesso! ${restored} mídias/áudios + capítulos + scripts em mari/.`);
}

main().catch((err) => {
  console.error("Erro:", err);
  process.exit(1);
});
