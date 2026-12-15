// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 Arshia Rahnama — see LICENSE and NOTICE.md
'use strict';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const T = {
  fa: {
    dir: 'rtl', sevLabel: { critical: 'بحرانی', high: 'پرخطر', medium: 'متوسط', low: 'کم‌خطر' },
    pageTitle: 'گزارش Unique Scanner', h1: 'گزارش اسکن Unique Scanner', suggestion: 'پیشنهاد',
    scanLine: (r, n) => `${r.scanned} فایل در ${r.resources} ریسورس — ${n} مورد — ${r.skipped.length} مورد اسکن نشد`,
    note: 'این فقط یه اسکن ایستاست؛ اگه چیزی پیدا نشده، معنیش این نیست که صد در صد امنه.',
    clean: 'چیز مشکوکی پیدا نشد، خیالتون راحت.', skippedHeading: 'اسکن نشده‌ها',
  },
  en: {
    dir: 'ltr', sevLabel: { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' },
    pageTitle: 'Unique Scanner Report', h1: 'Unique Scanner Scan Report', suggestion: 'Fix',
    scanLine: (r, n) => `${r.scanned} files in ${r.resources} resources — ${n} finding(s) — ${r.skipped.length} not scanned`,
    note: 'This is a static scan only; nothing found doesn’t mean it’s 100% safe.',
    clean: 'Nothing suspicious found — you’re good.', skippedHeading: 'Not scanned',
  },
};

exports.buildReport = (r, ignored, lang) => {
  const L = T[lang === 'en' ? 'en' : 'fa'];
  const list = r.findings.filter((f) => !ignored.has(f.id));
  const items = list.map((f) => { const rule = r.rules[f.rule][lang === 'en' ? 'en' : 'fa']; return `<article class="${f.severity}"><h3>[${L.sevLabel[f.severity]}] ${esc(rule.title)}</h3>
<p dir="ltr"><b>${esc(f.resource)}</b> — ${esc(f.file)}:${f.line}</p><p>${esc(rule.why)}</p><p><b>${L.suggestion}:</b> ${esc(rule.fix)}</p>
<pre dir="ltr">${esc(f.snippet.slice(0, 240))}${f.decoded ? '\n\ndecoded: ' + esc(f.decoded) : ''}</pre></article>`; }).join('\n');
  return `<!doctype html><html lang="${lang === 'en' ? 'en' : 'fa'}" dir="${L.dir}"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>${L.pageTitle}</title><style>
body{font-family:Vazirmatn,Tahoma,sans-serif;background:#0b0a08;color:#eee8da;max-width:900px;margin:40px auto;padding:0 20px;line-height:1.9}
h1{color:#e8c268}article{background:#15130f;border:1px solid #2d2819;border-radius:12px;padding:4px 20px;margin:14px 0}
article.critical{border-color:#ff6b5e}article.high{border-color:#ff9f43}pre{background:#080705;padding:12px;border-radius:8px;white-space:pre-wrap;word-break:break-all}
</style><h1>${L.h1}</h1>
<p>${esc(r.at.slice(0, 19).replace('T', ' '))} UTC — ${L.scanLine(r, list.length)}</p>
<p>${L.note}</p>
${items || `<p>${L.clean}</p>`}
${r.skipped.length ? `<h2>${L.skippedHeading}</h2><ul>` + r.skipped.map((s) => `<li><bdi>${esc(s.file)}</bdi> — ${esc(s.reason)}</li>`).join('') + '</ul>' : ''}
</html>`;
};
