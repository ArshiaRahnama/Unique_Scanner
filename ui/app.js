// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 Arshia Rahnama — see LICENSE and NOTICE.md
'use strict';
// Scanned content is untrusted: it only ever reaches the DOM through textContent.
const $ = (id) => document.getElementById(id);

const SEV = {
  fa: { critical: 'بحرانی', high: 'پرخطر', medium: 'متوسط', low: 'کم‌خطر' },
  en: { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' },
};

const STR = {
  fa: {
    'splash.yes': 'آره، بگیرش',
    'splash.no': 'نه الان نه',
    'home.heading': 'ریسورس‌هاتو بررسی کن، دنبال <b>backdoor</b> بگرد',
    'home.sub': 'کاملاً آفلاین؛ <bdi>resources</bdi>هات پاشون به اینترنت نمی‌رسه',
    'home.pick': 'یه پوشه انتخاب کن',
    'home.p1.b': 'فقط می‌خونه،',
    'home.p1.span': 'دست به هیچ فایلی نمی‌زنه و چیزی رو تغییر نمی‌ده',
    'home.p2.b': 'آفلاینه،',
    'home.p2.span': 'هیچی از سیستمت رو به جایی نمی‌فرسته',
    'home.p3.b': 'گزارش ساده،',
    'home.p3.span': 'همه چیو به زبون خودمونی برات توضیح می‌ده',
    'home.dev': 'ساخته‌ی <b>Arshia Rahnama</b>',
    'busy.heading': 'دارم می‌گردم...',
    'busy.cancel': 'بی‌خیال شو',
    'busy.progress.aria': 'پیشرفت اسکن',
    'results.export': 'گزارش رو بگیر',
    'results.again': 'یه پوشه دیگه',
    'results.filters.aria': 'فیلتر شدت',
    'results.search.placeholder': 'بگرد...',
    'results.search.aria': 'جستجو در نتایج',
    'results.showIgnored': 'نادیده‌گرفته‌شده‌ها هم نشون بده',
    'results.list.aria': 'لیست یافته‌ها',
    'dialog.heading': 'فایل‌هایی که نتونستم بررسی کنم',
    'dialog.close': 'باشه',
    'js.listingFiles': 'دارم فایل‌ها رو لیست می‌کنم...',
    'js.checkingUpdate': 'یه نگاه می‌ندازم ببینم آپدیتی اومده...',
    'js.gettingUpdate': 'دارم نسخه‌ی جدید رو می‌گیرم...',
    'js.installing': 'دارم نصبش می‌کنم... چند لحظه دیگه خودش باز می‌شه',
    'js.updateFailed': 'آپدیت نگرفت؛ باشه، با همین نسخه ادامه می‌دیم',
    'js.upToDate': 'نسخه‌ت به‌روزه، همه چی اوکیه',
    'js.newVersion': (v) => `یه نسخه‌ی ${v} اومده!`,
    'js.verBtn': (v) => `v${v} · ببینم آپدیت اومده؟`,
    'js.exported': 'گزارش رو گذاشتم کنار',
    'js.scanFailed': (m) => `اسکن جلو نرفت: ${m}`,
    'js.skippedCount': (n) => `${n} مورد رو نتونستم اسکن کنم`,
    'js.tooMany': 'فقط ۱۰۰۰ مورد اول رو نشون می‌دم؛ ولی گزارش کامل رو می‌تونی بگیری.',
    'js.nothing': 'چیزی برای نشون دادن نیست.',
    'js.emptyDetail': 'یادت باشه این اسکن همه چیز رو نمی‌بینه. اسکریپت‌ها رو فقط از منبع معتبر بگیر.',
    'js.unignore': 'برش‌گردون رو لیست',
    'js.ignore': 'دیدمش، امنه',
    'js.unignoredToast': 'برگشت رو لیست',
    'js.ignoredToast': 'باشه، دیگه نشونش نمی‌دم',
    'js.why': 'چرا بهش شک دارم',
    'js.whatNow': 'حالا چیکار کن',
    'js.code': (line) => `کد (خط ${line})`,
    'js.decoded': 'وقتی رمزگشایی کردم این شد',
    'js.reveal': 'بگو کجاست، نشونم بده',
    'js.switchLangHint': 'بزن انگلیسی‌اش کن',
    'langSwitch.aria': 'زبان برنامه',
    'js.verdict.clean': 'چیز مشکوکی پیدا نکردم، خیالت راحت',
    'js.verdict.noScan': 'هیچ فایل خواندنی‌ای گیرم نیومد',
    'js.verdict.critical': 'وای، خطر جدیه! همین الان یه نگاه بنداز',
    'js.verdict.high': 'چندتا مورد خطرناک پیدا کردم',
    'js.verdict.some': 'چندتا مورد هست که بد نیست سر بزنی',
    'js.vsub': (scanned, resources, secs) => `${scanned} فایل در ${resources} ریسورس، ${secs} ثانیه`,
  },
  en: {
    'splash.yes': 'Yes, get it',
    'splash.no': 'Not now',
    'home.heading': 'Scan your resources for <b>backdoor</b>s',
    'home.sub': 'Fully offline — your <bdi>resources</bdi> never touch the internet',
    'home.pick': 'Pick a folder',
    'home.p1.b': 'Read-only,',
    'home.p1.span': "doesn't touch or change a single file",
    'home.p2.b': 'Fully offline,',
    'home.p2.span': "never sends anything off your machine",
    'home.p3.b': 'Plain reports,',
    'home.p3.span': 'explains everything in plain, friendly language',
    'home.dev': 'Made by <b>Arshia Rahnama</b>',
    'busy.heading': 'Scanning...',
    'busy.cancel': 'Cancel',
    'busy.progress.aria': 'Scan progress',
    'results.export': 'Export report',
    'results.again': 'Scan another folder',
    'results.filters.aria': 'Severity filters',
    'results.search.placeholder': 'Search...',
    'results.search.aria': 'Search results',
    'results.showIgnored': 'Also show ignored',
    'results.list.aria': 'Findings list',
    'dialog.heading': 'Files I could not scan',
    'dialog.close': 'Close',
    'js.listingFiles': 'Listing files...',
    'js.checkingUpdate': 'Checking if there is an update...',
    'js.gettingUpdate': 'Downloading the new version...',
    'js.installing': "Installing... it'll reopen in a moment",
    'js.updateFailed': "Update didn't go through — let's keep going with this version",
    'js.upToDate': "You're up to date, all good",
    'js.newVersion': (v) => `Version ${v} is here!`,
    'js.verBtn': (v) => `v${v} · Check for updates`,
    'js.exported': 'Report saved',
    'js.scanFailed': (m) => `Scan didn't go through: ${m}`,
    'js.skippedCount': (n) => `${n} item(s) I couldn't scan`,
    'js.tooMany': 'Only showing the first 1000 — but you can still export the full report.',
    'js.nothing': 'Nothing to show.',
    'js.emptyDetail': "Remember, this scan can't see everything. Only get scripts from sources you trust.",
    'js.unignore': 'Bring it back',
    'js.ignore': "Seen it, it's safe",
    'js.unignoredToast': 'Back on the list',
    'js.ignoredToast': "Got it, won't show it again",
    'js.why': "Why I'm suspicious",
    'js.whatNow': 'What to do now',
    'js.code': (line) => `Code (line ${line})`,
    'js.decoded': 'Decoded, it looks like this',
    'js.reveal': 'Show me where it is',
    'js.switchLangHint': 'Switch to Persian',
    'langSwitch.aria': 'App language',
    'js.verdict.clean': "Didn't find anything suspicious, you're all good",
    'js.verdict.noScan': "Couldn't find any readable files",
    'js.verdict.critical': 'Whoa, this is serious! Take a look right now',
    'js.verdict.high': 'Found a few dangerous ones',
    'js.verdict.some': "A few things worth checking out",
    'js.vsub': (scanned, resources, secs) => `${scanned} files in ${resources} resources, ${secs}s`,
  },
};

let lang = localStorage.getItem('lang') || (localStorage.getItem('dateLang') === 'en' ? 'en' : 'fa');
const state = { report: null, ignored: new Set(), filter: null, selected: null, root: null };
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const num = (n) => n.toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US');
const t = (k, ...args) => { const v = STR[lang][k]; return typeof v === 'function' ? v(...args) : v; };

function show(view) { for (const v of ['splash', 'home', 'busy', 'results']) $(v).hidden = v !== view; }
function toast(text) { $('toast').textContent = text; $('toast').className = 'show'; clearTimeout(toast.t); toast.t = setTimeout(() => ($('toast').className = ''), 2200); }
function begin() { $('error').textContent = ''; $('prog').removeAttribute('value'); $('count').textContent = t('js.listingFiles'); $('current').textContent = ''; show('busy'); $('cancel').focus(); }

function applyLang(l) {
  lang = l === 'en' ? 'en' : 'fa';
  localStorage.setItem('lang', lang);
  localStorage.removeItem('dateLang');
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
  for (const e of document.querySelectorAll('[data-i18n]')) {
    const k = e.getAttribute('data-i18n');
    if (STR[lang][k] != null) e.textContent = STR[lang][k];
  }
  for (const e of document.querySelectorAll('[data-i18n-html]')) {
    const k = e.getAttribute('data-i18n-html');
    if (STR[lang][k] != null) e.innerHTML = STR[lang][k];
  }
  for (const e of document.querySelectorAll('[data-i18n-attr]')) {
    for (const pair of e.getAttribute('data-i18n-attr').split('|')) {
      const [attr, key] = pair.split(':');
      if (STR[lang][key] != null) e.setAttribute(attr, STR[lang][key]);
    }
  }
  if (typeof scanner !== 'undefined' && scanner.setLang) scanner.setLang(lang);
  $('langSwitch').dataset.active = lang;
  for (const b of document.querySelectorAll('.langOpt')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  renderDate();
  if (appVersion) $('verBtn').textContent = t('js.verBtn', appVersion);
  if (state.report) render();
}

for (const b of document.querySelectorAll('.langOpt')) b.onclick = () => applyLang(b.dataset.lang);

// --- update check / download, runs before the app is usable -------------------------------
let appVersion = '';
function finishSplash() { show('home'); $('pick').focus(); }

function runDownload(info) {
  $('splashStatus').textContent = t('js.gettingUpdate');
  $('splashProg').value = 0; $('splashProg').max = 1;
  scanner.applyUpdate(info).then((ok) => {
    if (ok) { $('splashStatus').textContent = t('js.installing'); return; }
    $('splashStatus').textContent = t('js.updateFailed');
    setTimeout(finishSplash, 1400);
  });
}

async function checkUpdates(manual) {
  show('splash');
  $('splashProg').removeAttribute('value'); $('updatePrompt').hidden = true;
  $('splashStatus').textContent = t('js.checkingUpdate');
  const timeout = new Promise((r) => setTimeout(() => r(undefined), manual ? 10000 : 2500));
  let info;
  try { info = await Promise.race([scanner.checkUpdate(), timeout]); } catch { info = null; }
  if (info === undefined && !manual) return finishSplash(); // slow/offline: don't make the user wait
  if (!info) { if (manual) toast(t('js.upToDate')); return finishSplash(); }
  $('splashStatus').textContent = t('js.newVersion', info.version);
  $('splashProg').removeAttribute('value');
  $('updatePrompt').hidden = false;
  $('updYes').onclick = () => { $('updatePrompt').hidden = true; runDownload(info); };
  $('updNo').onclick = finishSplash;
  $('updYes').focus();
}
scanner.onUpdateProgress(({ done, total }) => { if (total) { $('splashProg').max = total; $('splashProg').value = done; } });
scanner.onUpdateError(() => { $('splashStatus').textContent = t('js.updateFailed'); setTimeout(finishSplash, 1400); });
$('verBtn').onclick = () => checkUpdates(true);
scanner.getVersion().then((v) => { appVersion = v; $('verBtn').textContent = t('js.verBtn', v); });
checkUpdates(false);

$('pick').onclick = async () => { const root = await scanner.pick(); if (root) { begin(); scanner.start(root); } };
$('cancel').onclick = () => { scanner.cancel(); show('home'); $('pick').focus(); };
$('again').onclick = () => { show('home'); $('pick').focus(); };
$('export').onclick = async () => { if (await scanner.exportReport()) toast(t('js.exported')); };
$('search').oninput = () => render();
$('showIgnored').onchange = () => render();
$('skippedBtn').onclick = () => $('skipped').showModal();

for (const b of document.querySelectorAll('.linkBtn')) b.onclick = () => scanner.openLink(b.dataset.link);

function renderDate() {
  const d = new Date();
  const text = lang === 'fa'
    ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d)
    : new Intl.DateTimeFormat('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  $('dateBtn').querySelector('span').textContent = text;
  $('dateBtn').dir = lang === 'fa' ? 'rtl' : 'ltr';
}

const drop = $('drop');
window.addEventListener('dragover', (e) => { e.preventDefault(); if (!$('home').hidden) drop.classList.add('over'); });
window.addEventListener('dragleave', (e) => { if (!e.relatedTarget) drop.classList.remove('over'); });
window.addEventListener('drop', (e) => {
  e.preventDefault(); drop.classList.remove('over');
  const f = e.dataTransfer.files[0];
  if (f && !$('home').hidden) { begin(); scanner.startDropped(f); }
});

scanner.onProgress((p) => {
  $('prog').max = p.total; $('prog').value = p.done;
  $('count').textContent = lang === 'fa' ? `${num(p.done)} از ${num(p.total)} فایل` : `${num(p.done)} of ${num(p.total)} files`;
  $('current').textContent = p.file;
});
scanner.onError((m) => { show('home'); $('error').textContent = t('js.scanFailed', m); });
scanner.onDone(({ report, ignored }) => {
  Object.assign(state, { report, ignored: new Set(ignored), filter: null, selected: null });
  $('search').value = '';
  $('skippedBtn').textContent = t('js.skippedCount', num(report.skipped.length));
  $('skippedBtn').hidden = !report.skipped.length;
  $('skippedList').replaceChildren(...report.skipped.map((s) => el('li', {}, el('bdi', { textContent: s.file }), ` — ${s.reason}`)));
  show('results'); render();
});

function summary() {
  const { report: r, ignored } = state;
  const open = r.findings.filter((f) => !ignored.has(f.id));
  const n = (s) => open.filter((f) => f.severity === s).length;
  let title = t('js.verdict.clean'), color = 'var(--ok)';
  if (!r.scanned) { title = t('js.verdict.noScan'); color = 'var(--medium)'; }
  else if (n('critical')) { title = t('js.verdict.critical'); color = 'var(--critical)'; }
  else if (n('high')) { title = t('js.verdict.high'); color = 'var(--high)'; }
  else if (open.length) { title = t('js.verdict.some'); color = 'var(--medium)'; }
  $('verdict').style.setProperty('--c', color);
  $('vtitle').textContent = title;
  $('vsub').textContent = t('js.vsub', num(r.scanned), num(r.resources), num(Math.max(1, Math.round(r.ms / 1000))));
  $('filters').replaceChildren(...Object.keys(SEV[lang]).map((s) => {
    const b = el('button', { className: `chip ${s}`, onclick: () => { state.filter = state.filter === s ? null : s; render(); $('filters').querySelector(`.${s}`).focus(); } }, el('b', { textContent: num(n(s)) }), SEV[lang][s]);
    b.setAttribute('aria-pressed', String(state.filter === s));
    return b;
  }));
}

function visible() {
  const q = $('search').value.trim().toLowerCase();
  return state.report.findings.filter((f) => (!state.filter || f.severity === state.filter)
    && ($('showIgnored').checked || !state.ignored.has(f.id))
    && (!q || `${f.resource} ${f.file}`.toLowerCase().includes(q)));
}

function render() {
  summary();
  const list = visible();
  if (!list.includes(state.selected)) state.selected = list[0] || null;
  const rows = list.slice(0, 1000).map((f) => {
    const b = el('button', { className: `row ${f.severity}${state.ignored.has(f.id) ? ' ignored' : ''}` },
      el('span', { className: 'tag', textContent: SEV[lang][f.severity] }), el('strong', { textContent: state.report.rules[f.rule][lang].title }),
      el('small', { textContent: `${f.file}:${f.line}` }));
    b.setAttribute('aria-current', String(f === state.selected));
    b.onclick = () => { state.selected = f; for (const r of $('list').querySelectorAll('.row')) r.setAttribute('aria-current', String(r === b)); detail(); };
    return el('li', {}, b);
  });
  if (list.length > 1000) rows.push(el('li', { className: 'empty', textContent: t('js.tooMany') }));
  if (!rows.length) rows.push(el('li', { className: 'empty', textContent: t('js.nothing') }));
  $('list').replaceChildren(...rows);
  detail();
}

function detail() {
  const f = state.selected, d = $('detail');
  if (!f) return d.replaceChildren(el('div', { className: 'empty' }, el('p', { textContent: t('js.emptyDetail') })));
  const rule = state.report.rules[f.rule][lang], done = state.ignored.has(f.id);
  const toggle = el('button', { className: 'btn', textContent: done ? t('js.unignore') : t('js.ignore') });
  toggle.onclick = async () => {
    if (!(await scanner.ignore(f.id, !done))) return;
    state.ignored[done ? 'delete' : 'add'](f.id);
    toast(done ? t('js.unignoredToast') : t('js.ignoredToast')); render();
  };
  d.replaceChildren(
    el('div', { className: f.severity }, el('span', { className: 'tag', textContent: SEV[lang][f.severity] })),
    el('h3', { textContent: rule.title }),
    el('p', { className: 'path', textContent: `${f.file}:${f.line}` }),
    el('h4', { textContent: t('js.why') }), el('p', { textContent: rule.why }),
    el('h4', { textContent: t('js.whatNow') }), el('p', { textContent: rule.fix }),
    el('h4', { textContent: t('js.code', num(f.line)) }), el('pre', { textContent: f.snippet }),
    ...(f.decoded ? [el('h4', { textContent: t('js.decoded') }), el('pre', { textContent: f.decoded })] : []),
    el('div', { className: 'actions' }, el('button', { className: 'btn primary', textContent: t('js.reveal'), onclick: () => scanner.reveal(f.file) }), toggle),
  );
  d.scrollTop = 0;
}

applyLang(lang);
