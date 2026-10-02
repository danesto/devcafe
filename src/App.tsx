import { useEffect, useState, useTransition } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";
import { useTrayMenu } from "./features/menu/use-menu";
import { useTray } from "./features/tray/use-tray";

function App() {
  const [serversRunning, setServersRunning] = useState(false);
  const tray = useTray(serversRunning);
  const menu = useTrayMenu();

  // Both are created asynchronously, so attach the menu once both exist.
  useEffect(() => {
    if (tray && menu) tray.setMenu(menu);
  }, [tray, menu]);

  return (
    <main className="container">
      <h1>Welcome to Tauri + React</h1>

      <div className="row">
        <a href="https://vite.dev" target="_blank">
          <img src="/vite.svg" className="logo vite" alt="Vite logo" />
        </a>
        <a href="https://tauri.app" target="_blank">
          <img src="/tauri.svg" className="logo tauri" alt="Tauri logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <p>Click on the Tauri, Vite, and React logos to learn more.</p>

      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
        }}
      >
        <input id="greet-input" placeholder="Enter a name..." />
        <button type="submit">Greet</button>
      </form>

      {/* Temporary: fake the "dev servers running" state until scanning exists */}
      <button onClick={() => setServersRunning((r) => !r)}>
        {serversRunning
          ? "Stop brewing (idle)"
          : "Start brewing (servers running)"}
      </button>
    </main>
  );
}

export default App;
