// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 Arshia Rahnama — see LICENSE and NOTICE.md
'use strict';
// Read-only static scanner for FiveM resources. Never executes or modifies scanned files.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MAX_FILE = 5 * 1024 * 1024;
const MAX_HITS_PER_RULE = 5;
const SAFE_HOSTS = ['discord.com', 'discordapp.com', 'cfx.re', 'fivem.net', 'github.com', 'githubusercontent.com', 'localhost', '127.0.0.1'];
const SEV = { critical: 4, high: 3, medium: 2, low: 1 };
const SKIP_DIRS = new Set(['node_modules', '.git']);

const RULES = {
  remote_exec: { sev: 'critical',
    fa: { title: 'کد رو از اینترنت می‌گیره و اجرا می‌کنه', why: 'این فایل هم به یه آدرس ناشناس وصل می‌شه، هم هر چی گرفته رو تبدیل به کد می‌کنه و اجرا می‌کنه. این دقیقاً رایج‌ترین الگوی backdoor هست.', fix: 'ریسورس رو همین الان متوقف کن و نسخه‌ی تازه رو از سازنده‌ی اصلی بگیر.' },
    en: { title: 'Pulls code from the internet and runs it', why: 'This file both calls an unknown address and turns whatever it gets back into code it executes. That’s the textbook backdoor pattern.', fix: 'Stop the resource right now and grab a fresh copy from the original author.' } },
  secret_exfil: { sev: 'critical',
    fa: { title: 'رمزهای سرور رو می‌خونه و می‌فرسته بیرون', why: 'این فایل اطلاعات حساس سرورت (رمز دیتابیس، RCON یا لایسنس) رو می‌خونه و برای یه آدرس ناشناس می‌فرسته.', fix: 'ریسورس رو متوقف کن و رمز دیتابیس، RCON و کلید لایسنس رو عوض کن.' },
    en: { title: 'Reads your server secrets and ships them out', why: 'This file reads sensitive server data (DB password, RCON, or license key) and sends it to an unknown address.', fix: 'Stop the resource and rotate your DB password, RCON password, and license key.' } },
  admin_backdoor: { sev: 'high',
    fa: { title: 'از داخل اسکریپت دسترسی ادمین می‌ده', why: 'اسکریپت با یه دستور کنسول دسترسی ACE یا گروه ادمین اضافه می‌کنه.', fix: 'ببین چه کسی و با چه شرطی این دسترسی رو می‌گیره.' },
    en: { title: 'Grants admin access from inside the script', why: 'The script adds an ACE permission or admin group through a console command.', fix: 'Check exactly who gets this access, and under what condition.' } },
  hidden_string: { sev: 'high',
    fa: { title: 'یه تیکه کد یا آدرس رو قایم کرده', why: 'یه متن با کدگذاری (hex، عدد یا base64) پنهان شده که وقتی بازش می‌کنی، یه دستور یا آدرس حساس توشه.', fix: 'متن رمزگشایی‌شده رو ببین. اسکریپت سالم معمولاً دلیلی برای قایم کردن چیزی نداره.' },
    en: { title: 'Hides a chunk of code or an address', why: 'Some text was encoded (hex, numeric, or base64) and decodes to a command or sensitive address.', fix: 'Look at the decoded text. A clean script usually has no reason to hide anything.' } },
  exec_dynamic: { sev: 'medium',
    fa: { title: 'یه متن رو مثل کد اجرا می‌کنه', why: 'load / loadstring / eval یه متن رو تبدیل به کد می‌کنه و اجراش می‌کنه. البته بعضی کتابخونه‌ها هم همین‌طوری ازش استفاده می‌کنن.', fix: 'ببین اون متن از کجا میاد. اگه از شبکه یا یه متن رمزشده میاد، خطرناکه.' },
    en: { title: 'Runs a piece of text as code', why: 'load / loadstring / eval turns text into code and runs it. Some libraries do use this legitimately.', fix: 'Check where that text comes from. If it’s from the network or an encoded string, it’s risky.' } },
  os_exec: { sev: 'high',
    fa: { title: 'روی سیستم‌عامل دستور اجرا می‌کنه', why: 'این اسکریپت می‌تونه یه برنامه روی خود سرور اجرا کنه.', fix: 'یه اسکریپت بازی معمولاً به این نیازی نداره؛ حتماً بررسیش کن.' },
    en: { title: 'Runs a command on the operating system', why: 'This script can launch a program directly on the server machine.', fix: 'A game script usually has no need for this — look into it.' } },
  secret_read: { sev: 'medium',
    fa: { title: 'داره یه تنظیمات محرمانه رو می‌خونه', why: 'این فایل به رمز دیتابیس، RCON یا کلید لایسنس دست می‌زنه.', fix: 'اگه این ریسورسِ دیتابیس نیست، ببین چرا بهش نیاز داره.' },
    en: { title: 'Reads a confidential setting', why: 'This file touches your DB password, RCON password, or license key.', fix: 'If this isn’t your database resource, find out why it needs that.' } },
  unknown_http: { sev: 'low',
    fa: { title: 'با یه آدرس ناشناس حرف می‌زنه', why: 'یه درخواست به دامنه‌ای می‌فرسته که توی فهرست شناخته‌شده‌ها نیست. تنهایی که زیاد نگران‌کننده نیست.', fix: 'مطمئن شو اون دامنه مال سازنده‌ی همین ریسورسه.' },
    en: { title: 'Talks to an unknown address', why: 'It sends a request to a domain outside the known-safe list. Not alarming on its own.', fix: 'Make sure that domain belongs to this resource’s author.' } },
  blob: { sev: 'medium',
    fa: { title: 'یه رشته‌ی کدگذاری‌شده‌ی خیلی بلند داره', why: 'یه بلوک طولانی و غیرقابل‌خوندن داخل کدش قایم شده.', fix: 'اگه تصویر یا داده نیست، منبع ریسورس رو بررسی کن.' },
    en: { title: 'Has one very long encoded string', why: 'A long, unreadable block is buried inside the code.', fix: 'If it isn’t an image or data blob, check this resource’s source.' } },
  disguised_entry: { sev: 'high',
    fa: { title: 'یه فایل غیرکد رو جا زده به اسکریپت', why: 'توی fxmanifest یه فایل با پسوند عکس، فونت یا متن به‌عنوان اسکریپت بارگذاری شده.', fix: 'برو محتوای اون فایل رو ببین.' },
    en: { title: 'Disguises a non-code file as a script', why: 'fxmanifest loads a file with an image, font, or text extension as if it were a script.', fix: 'Go look at what’s actually inside that file.' } },
};

const lineOf = (src, i) => { let n = 1; for (let p = src.indexOf('\n'); p !== -1 && p < i; p = src.indexOf('\n', p + 1)) n++; return n; };
const snippetAt = (src, i) => {
  const a = Math.max(src.lastIndexOf('\n', i) + 1, i - 80);
  let b = src.indexOf('\n', i); if (b === -1) b = src.length;
  return src.slice(a, Math.min(b, i + 160)).trim();
};

function matches(src, re) {
  const out = []; re.lastIndex = 0; let m;
  while ((m = re.exec(src)) && out.length < MAX_HITS_PER_RULE) { out.push(m); if (m[0] === '') re.lastIndex++; }
  return out;
}

function hostOf(url) { const m = /^https?:\/\/(?:[^/@\s]*@)?([^/:\s?#'"]+)/i.exec(url); return m ? m[1].toLowerCase() : null; }
const safeHost = (h) => SAFE_HOSTS.some((s) => h === s || h.endsWith('.' + s));

function decodeEscapes(s) {
  return s.replace(/\\x([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\u\{?([0-9a-fA-F]{2,4})\}?/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\(\d{1,3})/g, (_, d) => String.fromCharCode(+d));
}

const SENSITIVE = /https?:\/\/|PerformHttpRequest|loadstring|\bload\b|\beval\b|os\.execute|io\.popen|add_ace|add_principal|rcon_password|sv_licenseKey|mysql_connection_string|child_process/i;

function hiddenStrings(src) {
  const found = [];
  const push = (index, text) => { if (found.length < MAX_HITS_PER_RULE && SENSITIVE.test(text)) found.push({ index, decoded: text.slice(0, 300) }); };
  for (const m of src.matchAll(/(?:\\x[0-9a-fA-F]{2}|\\\d{1,3}){4,}/g)) push(m.index, decodeEscapes(m[0]));
  for (const m of src.matchAll(/(?:string\.char|String\.fromCharCode)\s*\(\s*((?:(?:0x[0-9a-fA-F]+|\d+)\s*,\s*){3,}(?:0x[0-9a-fA-F]+|\d+))\s*\)/g))
    push(m.index, m[1].split(',').map((n) => String.fromCharCode(Number(n.trim()))).join(''));
  for (const m of src.matchAll(/["'`]([A-Za-z0-9+/]{16,}={0,2})["'`]/g)) {
    const t = Buffer.from(m[1], 'base64').toString('latin1');
    if (/^[\x09\x0a\x0d\x20-\x7e]+$/.test(t)) push(m.index, t);
  }
  return found;
}

function analyze(src, isManifest) {
  const hits = [];
  const add = (rule, index, extra) => hits.push({ rule, line: lineOf(src, index), snippet: snippetAt(src, index), ...extra });

  const hidden = hiddenStrings(src);
  hidden.forEach((h) => add('hidden_string', h.index, { decoded: h.decoded }));
  const all = src + '\n' + hidden.map((h) => h.decoded).join('\n');

  const exec = matches(src, /(?<![\w.:])(?<!function\s)(?:loadstring|load|eval)\s*\(|\bnew\s+Function\s*\(|\bvm\.runIn\w+\s*\(|_G\s*\[[^\]\n]{1,80}\]\s*\(/g);
  exec.forEach((m) => add('exec_dynamic', m.index));

  matches(src, /\bos\.execute\s*\(|\bio\.popen\s*\(|require\s*\(\s*['"](?:node:)?child_process['"]\s*\)/g).forEach((m) => add('os_exec', m.index));

  const secrets = matches(src, /rcon_password|sv_licenseKey|mysql_connection_string|steam_webApiKey/g);

  const httpCall = /PerformHttpRequest|\bfetch\s*\(|https?\.(?:get|request)\s*\(|require\s*\(\s*['"](?:node:)?https?['"]\s*\)|XMLHttpRequest|axios/.exec(all);
  const unknownUrls = [];
  for (const m of src.matchAll(/https?:\/\/[^\s'"`)\]<>]{3,300}/g)) {
    const h = hostOf(m[0]); if (h && h.includes('.') && !safeHost(h)) unknownUrls.push({ index: m.index, host: h });
  }
  for (const h of hidden) for (const m of h.decoded.matchAll(/https?:\/\/[^\s'"`)\]<>]{3,300}/g)) {
    const host = hostOf(m[0]); if (host && !safeHost(host)) unknownUrls.push({ index: h.index, host });
  }
  if (httpCall) unknownUrls.slice(0, MAX_HITS_PER_RULE).forEach((u) => add('unknown_http', u.index, { host: u.host }));

  // combinations
  const hiddenExec = hidden.some((h) => /loadstring|\bload\b|\beval\b/.test(h.decoded));
  const usesHttp = httpCall && unknownUrls.length > 0;
  if (usesHttp && (exec.length || hiddenExec)) add('remote_exec', unknownUrls[0].index, { host: unknownUrls[0].host });
  if (secrets.length) {
    if (usesHttp) add('secret_exfil', secrets[0].index, { host: unknownUrls[0].host });
    else add('secret_read', secrets[0].index);
  }
  matches(src, /ExecuteCommand\s*\([^\n]{0,120}?add_(?:ace|principal)/g).forEach((m) => add('admin_backdoor', m.index));
  if (!hits.some((h) => h.rule === 'admin_backdoor') && /ExecuteCommand/.test(all) && hidden.some((h) => /add_(ace|principal)/.test(h.decoded))) add('admin_backdoor', hidden[0].index);

  const blob = /[A-Za-z0-9+/=]{600,}/.exec(src);
  if (blob && !/data:(image|font|audio)\//.test(src.slice(Math.max(0, blob.index - 60), blob.index))) add('blob', blob.index);

  if (isManifest) {
    for (const m of src.matchAll(/(?:server|client|shared)_scripts?\s*(?:\(\s*)?(\{[^}]{0,5000}\}|['"][^'"\n]*['"])/g))
      for (const f of m[1].matchAll(/['"]([^'"\n]+\.(?:png|jpe?g|gif|ttf|woff2?|txt|dat|ogg|mp3|ico))['"]/gi)) add('disguised_entry', m.index + m[0].indexOf(f[0]));
  }
  const seen = new Set();
  return hits.filter((h) => !seen.has(h.rule + h.line) && seen.add(h.rule + h.line));
}

function findResourceName(rel) {
  const parts = rel.split('/').slice(0, -1).filter((p) => !/^\[.*\]$/.test(p));
  return parts[0] || '(ریشه)';
}

async function walk(root) {
  const files = [], skipped = [];
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop();
    let entries;
    try { entries = await fs.promises.readdir(dir, { withFileTypes: true }); }
    catch { skipped.push({ file: dir, reason: 'دسترسی به پوشه ممکن نشد' }); continue; }
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isSymbolicLink()) skipped.push({ file: full, reason: 'میان‌بر (symlink) دنبال نشد' });
      else if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name)) skipped.push({ file: full, reason: 'پوشه‌ی وابستگی‌ها اسکن نشد' });
        else stack.push(full);
      } else if (e.isFile()) files.push(full);
    }
  }
  return { files, skipped };
}

async function scan(root, onProgress = () => {}) {
  const started = Date.now();
  const { files, skipped } = await walk(root);
  // Resource = nearest folder holding a manifest.
  const manifests = files.filter((f) => /[\\/](fxmanifest|__resource)\.lua$/i.test(f)).map((f) => path.dirname(f)).sort((a, b) => b.length - a.length);
  const targets = files.filter((f) => /\.(lua|js|cjs|mjs)$/i.test(f));
  // Files a manifest loads as scripts despite a non-script extension.
  for (const dir of manifests) for (const name of ['fxmanifest.lua', '__resource.lua']) {
    let text; try { text = await fs.promises.readFile(path.join(dir, name), 'utf8'); } catch { continue; }
    for (const h of analyze(text, true)) if (h.rule === 'disguised_entry') {
      for (const m of h.snippet.matchAll(/['"]([^'"*@]+\.\w+)['"]/g)) {
        const f = path.resolve(dir, m[1]);
        if (files.includes(f) && !targets.includes(f)) targets.push(f);
      }
    }
  }
  const findings = [];
  let scanned = 0, done = 0;
  const resources = new Set();
  for (const file of targets) {
    const rel = path.relative(root, file).split(path.sep).join('/');
    const owner = manifests.find((d) => file.startsWith(d + path.sep));
    const resource = owner ? path.basename(owner) : findResourceName(rel);
    resources.add(resource);
    done++;
    if (done % 10 === 0 || done === targets.length) onProgress({ done, total: targets.length, file: rel });
    try {
      const st = await fs.promises.stat(file);
      if (st.size > MAX_FILE) { skipped.push({ file, reason: 'فایل بزرگ‌تر از ۵ مگابایت' }); continue; }
      const buf = await fs.promises.readFile(file);
      if (buf.subarray(0, 4).toString('latin1') === '\x1bLua') { skipped.push({ file, reason: 'bytecode (قابل خواندن نیست)' }); continue; }
      if (buf.subarray(0, 4).toString('latin1') === 'FXAP') { skipped.push({ file, reason: 'رمزشده با Escrow' }); continue; }
      scanned++;
      const hash = crypto.createHash('sha256').update(buf).digest('hex');
      for (const h of analyze(buf.toString('utf8'), /(fxmanifest|__resource)\.lua$/i.test(file))) {
        findings.push({ ...h, severity: RULES[h.rule].sev, resource, file: rel, id: `${hash}:${h.rule}:${h.line}` });
      }
    } catch { skipped.push({ file, reason: 'خواندن فایل ممکن نشد' }); }
  }
  findings.sort((a, b) => SEV[b.severity] - SEV[a.severity] || a.resource.localeCompare(b.resource));
  return {
    root, at: new Date().toISOString(), ms: Date.now() - started,
    scanned, resources: resources.size, findings,
    skipped: skipped.map((s) => ({ file: path.relative(root, s.file).split(path.sep).join('/'), reason: s.reason })),
    rules: RULES,
  };
}

module.exports = { scan, analyze, RULES };
