<p align="center">
  <img src="design/app/app-icon-1024.png" width="128" alt="DevCafe icon" />
</p>

<h1 align="center">DevCafe</h1>
<h2 align="center">Convenient way to manage your active servers and ports</h2>

<p align="center">
  <strong>See what's brewing on your ports.</strong><br />
  A tiny macOS menu bar app that shows every dev server running on your Mac, and lets you stop them in one click.
</p>

<p align="center">
  <img src="design/screenshot.png" alt="DevCafe menu bar popover listing dev servers and Claude Code sessions" width="460" />
</p>

---

## Sound familiar?

```
Error: listen EADDRINUSE: address already in use :::3000
```

- **"Port 3000 is already in use"**, but you have no idea which terminal tab started it.
- **Your coding agent left servers running.** Claude Code spun up `bun dev` in three different projects an hour ago, and they're all still there.
- **Five `node` processes in Activity Monitor**, and nothing tells you which project each one belongs to.
- **`lsof -i :3000`, copy the PID, `kill -9`**, for the tenth time today.

DevCafe sits in your menu bar and answers those questions at a glance.

## What it does

- **Shows what's running, by project.** Not just `node`, but **dashboard** · Next.js · `:3000` · running for 2h 4m.
- **Knows who started it.** Servers started by Claude Code or another coding agent get a badge, so you can tell your own servers apart from the ones an agent forgot.
- **Recognizes frameworks.** Next.js, Vite, Astro, Nuxt, Remix, Storybook, Django, FastAPI, Rails and more.
- **Stops servers cleanly.** Asks the process to quit first, force-kills it only if it doesn't stop. "Stop all" for a whole section, or only what your agent started.
- **Stays out of the way.** Groups dev servers, databases and containers, and hides macOS and app internals you'd never want to kill.
- **Steams when something's running.** The menu bar cup shows steam while servers are running, so you notice forgotten ones.
- **Light on resources.** One lightweight scan every 2 seconds in the background. Details about each process are looked up once and cached.

## Install

> DevCafe is early. Builds are not signed yet, so macOS will warn you the first time.

1. Download the latest `.dmg` from [Releases](https://github.com/danesto/devcafe/releases).
2. Drag **DevCafe** into Applications.
3. If macOS says **"DevCafe is damaged and can't be opened"**, it isn't. That's how macOS treats unsigned apps downloaded from the internet. Run this once in Terminal, then open it normally:

   ```sh
   xattr -cr /Applications/DevCafe.app
   ```

   If you see "unidentified developer" instead, **right-click → Open**.

## Build from source

You need [Rust](https://rustup.rs) and [Bun](https://bun.sh).

```sh
git clone https://github.com/danesto/devcafe.git
cd devcafe
bun install
bun tauri dev      # run in development
bun tauri build    # build the .app and .dmg
```

## How it works

Built with [Tauri 2](https://tauri.app), a Rust backend and a React + TypeScript frontend.

- **Rust** (`src-tauri/src/servers/`) runs `lsof` to find listening TCP ports, looks up each process's working directory, command line, start time and parent processes, and pushes changes to the UI.
- **TypeScript** (`src/features/servers/`) classifies each process (dev server, database, container, agent session), detects the framework and who launched it, and renders the popover.

Nothing leaves your Mac. DevCafe makes no network requests.

## License

[MIT](LICENSE)
