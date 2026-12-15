// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 Arshia Rahnama — see LICENSE and NOTICE.md
'use strict';
const { parentPort, workerData } = require('worker_threads');
const { scan } = require('./engine');
scan(workerData.root, (p) => parentPort.postMessage({ type: 'progress', ...p }))
  .then((report) => parentPort.postMessage({ type: 'done', report }))
  .catch((e) => parentPort.postMessage({ type: 'error', message: String(e.message || e) }));
