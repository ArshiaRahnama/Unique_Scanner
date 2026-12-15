// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 Arshia Rahnama — see LICENSE and NOTICE.md
'use strict';
// Checks a public GitHub repo for a newer release and applies it.
// Sends nothing about this user or this machine — just a plain GET for release metadata,
// the same request any browser visiting the releases page would make.
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { spawn } = require('child_process');

const OWNER = 'ArshiaRahnama', REPO = 'Unique_Scanner';
function apiUrl() { return process.env.UNIQUE_SCANNER_UPDATE_API || `https://api.github.com/repos/${OWNER}/${REPO}/releases/latest`; }
const TIMEOUT = 6000;

function get(url, { headers = {}, timeout = TIMEOUT } = {}, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 5) return reject(new Error('too many redirects'));
    const mod = url.startsWith('http://') ? http : https; // only non-https in tests, against localhost
    const req = mod.get(url, { headers: { 'User-Agent': 'Unique-Scanner-Updater', ...headers } }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        res.resume(); return resolve(get(res.headers.location, { headers, timeout }, redirects + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('HTTP ' + res.statusCode)); }
      resolve(res);
    });
    req.on('error', reject);
    req.setTimeout(timeout, () => req.destroy(new Error('timeout')));
  });
}

function buffer(res) { return new Promise((resolve, reject) => { const c = []; res.on('data', (d) => c.push(d)); res.on('end', () => resolve(Buffer.concat(c))); res.on('error', reject); }); }

function cmpVersion(a, b) {
  const p = (v) => String(v).replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pa = p(a), pb = p(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d; }
  return 0;
}

async function checkForUpdate(currentVersion) {
  const res = await get(apiUrl(), { headers: { Accept: 'application/vnd.github+json' } });
  const rel = JSON.parse((await buffer(res)).toString('utf8'));
  const tag = String(rel.tag_name || '').trim();
  if (!tag || cmpVersion(tag, currentVersion) <= 0) return null;
  const assets = rel.assets || [];
  const asset = assets.find((a) => /\.zip$/i.test(a.name) && !/\.sha256/i.test(a.name));
  if (!asset) return null;
  const checksum = assets.find((a) => /\.sha256(\.txt)?$/i.test(a.name));
  return {
    version: tag.replace(/^v/i, ''),
    notes: String(rel.body || '').slice(0, 1500),
    url: asset.browser_download_url,
    size: asset.size,
    checksumUrl: checksum && checksum.browser_download_url,
    htmlUrl: rel.html_url,
  };
}

async function downloadTo(url, destFile, onProgress) {
  const res = await get(url, { timeout: 15000 });
  const total = Number(res.headers['content-length']) || 0;
  let done = 0;
  await new Promise((resolve, reject) => {
    const out = fs.createWriteStream(destFile);
    res.on('data', (c) => { done += c.length; onProgress(done, total); });
    res.pipe(out);
    out.on('finish', resolve); out.on('error', reject); res.on('error', reject);
  });
}

async function sha256(file) {
  return new Promise((resolve, reject) => {
    const h = crypto.createHash('sha256'), s = fs.createReadStream(file);
    s.on('data', (c) => h.update(c)); s.on('end', () => resolve(h.digest('hex'))); s.on('error', reject);
  });
}

// Stages the download, verifies it, then hands off to a detached script that waits for
// this process to exit, swaps the install folder, and relaunches. Only ever touches the
// app's own install directory — never anything the resource scan looked at.
async function applyUpdate(info, installDir, exeName, onProgress) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'uac-update-'));
  const zipFile = path.join(work, 'update.zip');
  await downloadTo(info.url, zipFile, onProgress);
  if (info.checksumUrl) {
    const res = await get(info.checksumUrl);
    const text = (await buffer(res)).toString('utf8');
    const expected = (text.match(/[0-9a-f]{64}/i) || [])[0];
    const actual = await sha256(zipFile);
    if (!expected || expected.toLowerCase() !== actual.toLowerCase()) throw new Error('checksum mismatch — update rejected');
  }
  const stage = path.join(work, 'stage');
  fs.mkdirSync(stage);
  await new Promise((resolve, reject) => {
    const p = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
      `Expand-Archive -LiteralPath '${zipFile}' -DestinationPath '${stage}' -Force`], { windowsHide: true });
    p.on('error', reject); p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error('extract failed: ' + code))));
  });
  const entries = fs.readdirSync(stage);
  const sourceRoot = entries.length === 1 && fs.statSync(path.join(stage, entries[0])).isDirectory() ? path.join(stage, entries[0]) : stage;
  const bat = path.join(work, 'apply.bat');
  fs.writeFileSync(bat, [
    '@echo off', 'setlocal',
    `set "SRC=${sourceRoot}"`, `set "DST=${installDir}"`,
    `:wait`, `tasklist /fi "imagename eq ${exeName}" | find /i "${exeName}" >nul`,
    `if not errorlevel 1 (timeout /t 1 /nobreak >nul & goto wait)`,
    `robocopy "%SRC%" "%DST%" /E /IS /IT /NFL /NDL /NJH /NJS >nul`,
    `start "" "%DST%\\${exeName}"`,
    `rmdir /s /q "${work}" >nul 2>&1`,
  ].join('\r\n'));
  spawn('cmd.exe', ['/c', bat], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
}

module.exports = { checkForUpdate, applyUpdate, cmpVersion, apiUrl };
