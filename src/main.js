// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 Arshia Rahnama — see LICENSE and NOTICE.md
'use strict';
const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const { Worker } = require('worker_threads');
const fs = require('fs');
const path = require('path');
const { buildReport } = require('./report');
const updater = require('./updater');

let win, worker = null, last = null;
const exeName = path.basename(process.execPath);
const installDir = path.resolve(path.dirname(process.execPath));
const isPackaged = app.isPackaged || process.env.UNIQUE_SCANNER_FORCE_UPDATE_CHECK === '1'; // test hook only
const ignoreFile = () => path.join(app.getPath('userData'), 'ignored.json');
const readIgnored = () => { try { return new Set(JSON.parse(fs.readFileSync(ignoreFile(), 'utf8'))); } catch { return new Set(); } };
const writeIgnored = (s) => fs.writeFileSync(ignoreFile(), JSON.stringify([...s]));

function stop() { if (worker) { worker.terminate(); worker = null; } }

let uiLang = 'fa';
const T = {
  fa: { pickTitle: 'پوشه‌ی resources را انتخاب کنید', notFolder: 'این مسیر یک پوشه نیست.' },
  en: { pickTitle: 'Choose the resources folder', notFolder: 'That path is not a folder.' },
};
ipcMain.on('lang:set', (_, l) => { uiLang = l === 'en' ? 'en' : 'fa'; });

function startScan(root) {
  stop();
  try { if (!fs.statSync(root).isDirectory()) throw 0; }
  catch { return win.webContents.send('scan:error', T[uiLang].notFolder); }
  const w = new Worker(path.join(__dirname, 'worker.js'), { workerData: { root } });
  worker = w;
  w.on('message', (m) => {
    if (w !== worker) return;
    if (m.type === 'progress') win.webContents.send('scan:progress', m);
    else if (m.type === 'done') { worker = null; last = m.report; win.webContents.send('scan:done', { report: m.report, ignored: [...readIgnored()] }); }
    else { worker = null; win.webContents.send('scan:error', m.message); }
  });
  w.on('error', (e) => { if (w === worker) { worker = null; win.webContents.send('scan:error', e.message); } });
}

ipcMain.handle('pick', async () => {
  const r = await dialog.showOpenDialog(win, { title: T[uiLang].pickTitle, properties: ['openDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.on('scan:start', (_, root) => { if (typeof root === 'string' && root) startScan(root); });
ipcMain.on('scan:cancel', stop);
ipcMain.on('reveal', (_, rel) => {
  if (!last || typeof rel !== 'string') return;
  const full = path.resolve(last.root, rel);
  if (full.startsWith(path.resolve(last.root) + path.sep)) shell.showItemInFolder(full); // shows, never opens
});
ipcMain.handle('ignore', (_, id, on) => {
  if (!last || !last.findings.some((f) => f.id === id)) return false;
  const s = readIgnored(); if (on) s.add(id); else s.delete(id); writeIgnored(s); return true;
});
ipcMain.handle('export', async () => {
  if (!last) return false;
  const r = await dialog.showSaveDialog(win, { defaultPath: `unique-scan-${last.at.slice(0, 10)}.html`, filters: [{ name: 'HTML', extensions: ['html'] }] });
  if (r.canceled) return false;
  await fs.promises.writeFile(r.filePath, buildReport(last, readIgnored(), uiLang), 'utf8');
  return true;
});

const LINKS = { site: 'https://arshiahub.ir/Scanner', github: 'https://github.com/ArshiaRahnama' };
ipcMain.on('open:link', (_, key) => { if (LINKS[key]) shell.openExternal(LINKS[key]); }); // fixed allowlist, never a renderer-supplied URL
ipcMain.handle('update:version', () => app.getVersion());
ipcMain.handle('update:check', async () => {
  if (!isPackaged) return null; // dev runs never phone home
  try { return await updater.checkForUpdate(app.getVersion()); }
  catch { return null; } // offline or GitHub unreachable: fail silent, scanning still works
});
ipcMain.handle('update:apply', async (_, info) => {
  try {
    await updater.applyUpdate(info, installDir, exeName, (done, total) => win.webContents.send('update:progress', { done, total }));
    setTimeout(() => app.quit(), 400);
    return true;
  } catch (e) { win.webContents.send('update:error', e.message); return false; }
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1240, height: 800, minWidth: 960, minHeight: 620, backgroundColor: '#0b0a08', title: 'Unique Scanner',
    titleBarStyle: 'hidden', titleBarOverlay: { color: '#0b0a08', symbolColor: '#e8c268', height: 40 },
    icon: path.join(__dirname, '..', 'ui', 'logo.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.loadFile(path.join(__dirname, '..', 'ui', 'index.html'));
});
app.on('window-all-closed', () => { stop(); app.quit(); });
