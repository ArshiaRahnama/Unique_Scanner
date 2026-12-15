// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 Arshia Rahnama — see LICENSE and NOTICE.md
'use strict';
const { contextBridge, ipcRenderer, webUtils } = require('electron');
const on = (ch) => (fn) => ipcRenderer.on(ch, (_, d) => fn(d));
contextBridge.exposeInMainWorld('scanner', {
  pick: () => ipcRenderer.invoke('pick'),
  start: (root) => ipcRenderer.send('scan:start', root),
  startDropped: (file) => ipcRenderer.send('scan:start', webUtils.getPathForFile(file)),
  cancel: () => ipcRenderer.send('scan:cancel'),
  reveal: (rel) => ipcRenderer.send('reveal', rel),
  ignore: (id, on_) => ipcRenderer.invoke('ignore', id, on_),
  exportReport: () => ipcRenderer.invoke('export'),
  onProgress: on('scan:progress'), onDone: on('scan:done'), onError: on('scan:error'),
  getVersion: () => ipcRenderer.invoke('update:version'),
  openLink: (key) => ipcRenderer.send('open:link', key),
  checkUpdate: () => ipcRenderer.invoke('update:check'),
  applyUpdate: (info) => ipcRenderer.invoke('update:apply', info),
  onUpdateProgress: on('update:progress'), onUpdateError: on('update:error'),
  setLang: (l) => ipcRenderer.send('lang:set', l),
});
