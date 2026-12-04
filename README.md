# Easy Organizer (GoldVersion)

A fast, safe **Windows desktop file organizer and duplicate finder** built with **Tauri v2 (Rust)** and **React + TypeScript + Tailwind CSS**.

![Easy Organizer Dashboard](docs/preview.png)

---

## Features

- **Smart Folder Organization:** Automatically classifies loose files in Windows libraries (`Downloads`, `Documents`, `Desktop`, `Pictures`, `Videos`, `Music`) using customizable keyword rules (`smart_rules`) and file extension mappings (`categories`).
- **Dry Run Preview:** Simulate organization (`scan_preview_cmd`) to review every planned file move before touching disk.
- **Safe Move Guards:** Skips temporary, hidden, lock, and in-progress download files (`.crdownload`, `.part`, `.partial`, `.tmp`, `~$`, `desktop.ini`, `Thumbs.db`, etc.).
- **Atomic Batch Undo & History:** Every organization run is recorded as a transaction batch so you can revert an entire batch at any time.
- **3-Phase Parallel Duplicate Finder:** Scans directories with `walkdir`, narrows candidates via partial MD5 (4 KB header + 4 KB tail + size), verifies full MD5 hashes in parallel with `rayon`, and deletes selected duplicates safely to the Windows Recycle Bin (`trash`).
- **Real-Time Folder Monitor & Autostart:** Optional background watcher (`notify`) with Windows Registry autostart support (`winreg`).
- **Multi-Language UI (i18n):** Built-in support for Spanish (`es`), English (`en`), German (`de`), French (`fr`), and Portuguese (`pt`).
- **Keyboard Navigation:** Press `1`–`5` to switch between Organizer, Duplicates, Rules, History, and Settings.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Desktop Core** | Tauri v2, Rust 2021, Tokio, Rayon, Walkdir, Notify, Trash, Winreg, AES-GCM |
| **Frontend UI** | React 18, TypeScript, Vite 5, Tailwind CSS, Framer Motion, Lucide React |

---

## Project Structure

```text
easy-organizer/
├── src/                      # React + TypeScript UI
│   ├── components/           # Dashboard, Duplicates, Rules, History, Settings, Modals
│   ├── i18n/                 # Language loader (es, en, de, fr, pt)
│   └── services/             # Tauri IPC bridge
├── src-tauri/                # Rust backend (Tauri v2)
│   ├── src/
│   │   ├── commands.rs       # Tauri IPC command handlers
│   │   ├── file_organizer.rs # Classification, dry run preview & batch undo
│   │   ├── duplicates.rs     # 3-phase parallel MD5 duplicate detector
│   │   ├── monitor.rs        # Real-time directory watcher
│   │   ├── core_utilities.rs # Windows system paths & JSON persistence
│   │   ├── data_security.rs  # AES-256-GCM encryption & HWID utilities
│   │   └── startup_handler.rs# Windows autostart registry integration
│   ├── Cargo.toml
│   └── tauri.conf.json
├── lang_*.json               # Translation dictionaries
└── package.json
```

---

## Getting Started (Development)

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Rust & Cargo](https://www.rust-lang.org/tools/install)
- Windows WebView2 & MSVC Build Tools (required by Tauri on Windows)

### Run Locally

```bash
# 1. Install frontend dependencies
npm install

# 2. Launch the Tauri desktop app in development mode
npm run tauri dev
```

### Build Production Installer

```bash
npm run tauri build
```

---

## Roadmap Ideas

- Publish pre-built Windows installers (`.msi` / `.exe`) under GitHub Releases.
- Add automated Rust unit tests & CI checks with GitHub Actions.
