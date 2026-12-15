<div align="center">

<img src="docs/assets/logo.png" width="96" alt="Unique Scanner logo">

# UNIQUE SCANNER

**Read-only backdoor scanner for FiveM resources**

[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-e8c268?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.3.1-e8c268?style=flat-square)](https://github.com/ArshiaRahnama/Unique_Scanner/releases/latest)
[![Platform](https://img.shields.io/badge/platform-Windows%20x64-444?style=flat-square)](#-installation)
[![Languages](https://img.shields.io/badge/UI-فارسی%20%7C%20English-444?style=flat-square)](#)

[**English**](README.md) · [**فارسی**](README.fa.md) · [**Website**](https://arshiahub.ir/Scanner) · [**Download**](https://github.com/ArshiaRahnama/Unique_Scanner/releases/latest)

</div>

---

## 🛡️ What is it?

Unique Scanner looks through your server's `resources` folder and flags code patterns that backdoors
commonly use — remote code execution, stolen RCON/DB/license secrets, hidden admin grants, obfuscated
payloads and more. Every finding comes with a plain-language explanation and a suggested fix, in
**Persian or English**.

> It is a **static** scanner. It never runs, edits, moves or deletes any scanned file.

## 📸 Screenshots

<div align="center">

<img src="docs/screenshots/results-en.png" width="860" alt="Unique Scanner — results screen (English)">

<sub>Results screen — every finding comes with a plain explanation and a fix. (Sample data)</sub>

<br><br>

<img src="docs/screenshots/results-fa.png" width="860" alt="Unique Scanner — نتایج اسکن (فارسی)">

<sub>همون صفحه به فارسی و راست‌به‌چپ</sub>

<br><br>

| Home | Scanning |
|:---:|:---:|
| <img src="docs/screenshots/home-en.png" width="420" alt="Home screen"> | <img src="docs/screenshots/scanning-fa.png" width="420" alt="Scan in progress"> |

</div>

## ✨ Features

| | |
|---|---|
| 🔒 **Read-only** | Files are only read — never executed, modified or uploaded anywhere. |
| 🧠 **10 detection rules** | Remote exec, secret exfiltration, admin backdoors, hidden strings, OS commands and more. |
| 🔍 **Decodes hidden strings** | Looks inside `\x..`, `string.char`, `fromCharCode` and Base64 strings for sensitive content. |
| 🧩 **Resource-aware** | Groups findings by resource (nearest `fxmanifest.lua` / `__resource.lua`). |
| 🧾 **HTML report** | One-click export of a standalone report to share with your team. |
| 🙈 **Ignore list** | Mark false positives once; they stay hidden in later scans. |
| 🌐 **Bilingual UI** | Persian (RTL) and English (LTR), switch any time. |
| 🔄 **Safe updates** | Optional update check against GitHub Releases, SHA-256 verified. |

## 🚀 Installation

1. Open the [**Releases**](https://github.com/ArshiaRahnama/Unique_Scanner/releases/latest) page.
2. Download `Unique-Scanner-<version>.zip` (and optionally the `.sha256` file to verify it).
3. Extract it and run **`Unique Scanner.exe`**.
4. Click **Choose folder**, pick your server's `resources` folder, and read the results.

> If the release is offered as split parts (`.zip.1` … `.zip.5`), put them next to `join.bat` and run it,
> then extract the resulting zip.

### Verify the download (optional)

```powershell
Get-FileHash .\Unique-Scanner-1.3.1.zip -Algorithm SHA256
```

Compare the result with the `.sha256` file attached to the release.

## 🔎 What it detects

| Severity | Rule | Meaning |
|---|---|---|
| 🔴 Critical | `remote_exec` | Fetches code from an unknown address **and** executes it. |
| 🔴 Critical | `secret_exfil` | Reads RCON / DB / license secrets **and** sends them to an unknown address. |
| 🟠 High | `admin_backdoor` | Grants ACE / admin-group access via `ExecuteCommand`. |
| 🟠 High | `hidden_string` | Encoded text that decodes to a command, URL or secret. |
| 🟠 High | `os_exec` | `os.execute`, `io.popen`, `child_process`. |
| 🟠 High | `disguised_entry` | Image/font/text file loaded as a script in `fxmanifest`. |
| 🟡 Medium | `exec_dynamic` | `load`, `loadstring`, `eval`, `new Function`, `vm.runIn*`. |
| 🟡 Medium | `secret_read` | Touches RCON password, license key or DB connection string. |
| 🟡 Medium | `blob` | One very long encoded string (600+ characters). |
| 🔵 Low | `unknown_http` | HTTP request to a domain outside the known-safe list. |

## ⚠️ Limitations

- Static analysis only — **no findings ≠ 100% safe**, and some findings can be false positives.
- Not scanned (but listed in the app): Lua bytecode, Escrow-encrypted files (`FXAP`), files over 5 MB,
  symlinks, and `node_modules` / `.git` folders.
- Only `.lua`, `.js`, `.cjs`, `.mjs` files (plus files a manifest disguises as scripts) are analysed.

## 🔐 Privacy

Unique Scanner does not collect or send any data about you, your server or your scan results.
The only network request is an **optional update check** — a plain `GET` for the latest release metadata
from the GitHub API. If you are offline, scanning works exactly the same.

## 🧑‍💻 Build from source

Requires [Node.js](https://nodejs.org) (LTS).

```bash
git clone https://github.com/ArshiaRahnama/Unique_Scanner.git
cd Unique_Scanner
npm install
npm start            # run in development
npm run pack:win     # build a Windows x64 package into ./dist
```

```
Unique_Scanner/
├── src/
│   ├── main.js       # Electron main process, IPC, window
│   ├── engine.js     # Detection rules + scanner
│   ├── worker.js     # Runs the scan in a worker thread
│   ├── report.js     # HTML report builder
│   ├── updater.js    # GitHub release update check
│   └── preload.js    # Safe bridge to the UI
├── ui/               # Interface (HTML / CSS / JS, fonts, logo)
└── docs/             # Project website (GitHub Pages)
```

## 🤝 Contributing

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).
Found a vulnerability? Please read [SECURITY.md](SECURITY.md) first.

## 📜 License

Unique Scanner is **free and open source** under the **GNU AGPL-3.0** — see [LICENSE](LICENSE).

Additional terms under Section 7 (see [NOTICE.md](NOTICE.md)): you may use, study, modify and share it,
but you must **keep the author credit**, **not claim it as your own**, **mark modified versions as
modified**, **not reuse the “Unique Scanner” name/logo** for a fork, and **release your changes under the
same license with source code**.

```
Unique Scanner — Copyright © 2026 Arshia Rahnama
```

<div align="center">

Developed by **[Arshia Rahnama](https://github.com/ArshiaRahnama)** · [arshiahub.ir/Scanner](https://arshiahub.ir/Scanner)

</div>
