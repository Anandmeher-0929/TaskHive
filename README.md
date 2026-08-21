# TaskTrack — a cross-platform Todo desktop app

TaskTrack is a modern, offline-first task manager built with **Electron + React + Vite + Tailwind CSS**, packaged for **Windows, macOS, and Linux**.

## Architecture

- **Electron main process** (`electron/main.js`) owns the native window, the application menu (with keyboard shortcuts), native desktop notifications, and all data persistence via `electron-store` (a JSON file in the OS's app-data folder). It never touches the UI.
- **Preload script** (`electron/preload.js`) exposes a narrow, safe `window.flowline` API to the renderer using `contextBridge` — the renderer never gets direct Node access (`contextIsolation: true`, `nodeIntegration: false`).
- **Renderer** (`src/`) is a standard React app built with Vite. It talks to the main process only through the `window.flowline` bridge (wrapped by `src/utils/storage.js`, which also falls back to `localStorage` automatically if you run the UI in a plain browser with `npm run dev` renderer-only — handy for fast UI iteration).
- **State** lives in two React contexts: `TaskContext` (tasks, categories, settings, all CRUD operations, persistence, and the notification scheduler) and `ThemeContext` (light/dark mode, synced to settings).
- **Pages** (`src/pages/`) render inside a persistent `Sidebar` + `Header` shell (`src/App.jsx`): Dashboard, a shared `TaskListPage` (reused for All/Today/Upcoming/Completed/Favorites/Category — one component, driven by a `view` prop, instead of six near-duplicates), and Settings.

## Folder structure

```
flowline-todo/
├─ electron/
│  ├─ main.js          # window, menu, IPC handlers, notifications, storage
│  └─ preload.js        # contextBridge API surface
├─ src/
│  ├─ components/       # Sidebar, Header, TaskCard, TaskModal, StatCard, ProgressRing, FilterBar, EmptyState
│  ├─ pages/             # Dashboard, TaskListPage, Settings
│  ├─ context/           # TaskContext, ThemeContext
│  ├─ hooks/              # (reserved for future extraction)
│  ├─ utils/               # storage adapter, date helpers
│  ├─ styles/index.css     # Tailwind + design-token CSS variables (light/dark)
│  ├─ App.jsx
│  └─ main.jsx
├─ index.html
├─ vite.config.js
├─ tailwind.config.js
├─ postcss.config.js
└─ package.json           # scripts + electron-builder config for win/mac/linux
```

## Technology choices

- **Electron** — most mature option for a real `.exe` / `.dmg` / `.AppImage`/`.deb`, with first-class native notifications and menus.
- **React + Vite** — fast dev loop, component-based UI matching the spec's "reusable components" requirement.
- **Tailwind CSS** — utility classes plus a small set of CSS variables (`src/styles/index.css`) driving the whole light/dark theme, so every color is defined once.
- **electron-store** — a tiny wrapper around a JSON file in the OS user-data directory. Tasks/categories/settings survive restarts with zero setup (no SQLite binary to compile/ship cross-platform).
- **date-fns** — small, tree-shakeable date utilities for "is today / overdue / upcoming" logic.
- **lucide-react** — consistent, modern icon set.

## Design system

- **Palette** — deep charcoal/violet dark mode (`#0F0E17` background, `#8D6BFF` accent) and a clean off-white light mode, both driven by the same CSS variables so the whole app re-themes instantly.
- **Type** — Sora (display/headings), Inter (UI text), JetBrains Mono (dates, counts, timestamps — anything that reads as data).
- **Signature element** — every task card carries a colored "priority spine" (a vertical bar in high/medium/low color) instead of a badge-only treatment, so priority is readable at a glance down the whole list; the Dashboard echoes the same palette in a circular "Today's focus" progress ring.

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Run in development mode

```bash
npm run dev
```

TaskTrack opens with a login/register screen. Local accounts work offline. To enable GitHub sign-in and show the GitHub account name in the greeting, create a GitHub OAuth App with **Device Flow** enabled, then set its client ID before starting the app:

```powershell
$env:GITHUB_CLIENT_ID = 'your-github-oauth-app-client-id'
npm run dev
```

Choose **Continue with GitHub** and finish the verification in your browser. TaskTrack stores only the public profile name and login; it does not store the OAuth token.

From **Settings → Data → Export Excel log**, download an `.xlsx` workbook containing the complete task log, category totals, and account summary.

This starts the Vite dev server and launches Electron pointed at it, with hot reload for the UI.

> Prefer to iterate on the UI alone in a regular browser tab? `npx vite` and open the printed `localhost` URL — the storage layer automatically falls back to `localStorage` when it detects it isn't running inside Electron.

### 3. Build production installers

```bash
npm run build:win     # → release/*.exe (NSIS installer)
npm run build:mac     # → release/*.dmg
npm run build:linux   # → release/*.AppImage and *.deb
```

Or `npm run build` to build for your current platform. electron-builder cross-builds have OS-specific requirements (e.g. building `.dmg` generally requires macOS); see the [electron-builder docs](https://www.electron.build/) if you're building for a platform other than the one you're on.

Installers are written to `release/`.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl/Cmd + N` | New task |
| `Ctrl/Cmd + F` | Focus search |
| `Ctrl/Cmd + Enter` | Save task (while the task panel is open) |
| `Esc` | Close the task panel |

## Data & privacy

All data is stored locally on disk (via `electron-store`) — nothing is sent over the network, and the app works fully offline. Use **Settings → Export/Import** to move your data between machines, or **Clear all data** to reset.
