import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useCallback, useEffect, useState } from "react";
import { classifyPort } from "./classify-port";
import type { ClassifiedPort, ListeningPort } from "./types";

/** Listening ports, kept up to date by the Rust watcher; `rescan` forces a fresh scan. */
export function useListeningPorts() {
  const [ports, setPorts] = useState<ClassifiedPort[]>([]);
  const [error, setError] = useState<string>();
  // Processes currently being killed, so their rows can show it.
  const [killingPids, setKillingPids] = useState<Set<number>>(new Set());

  const rescan = useCallback(async () => {
    try {
      const listeningPorts = await invoke<ListeningPort[]>(
        "list_listening_ports",
      );

      setPorts(listeningPorts.map(classifyPort));

      setError(undefined);
    } catch (scanError) {
      setError(String(scanError));
    }
  }, []);

  /** Resolves once the process has exited, with an error message if killing it failed. */
  const killProcess = useCallback(
    async (pid: number): Promise<string | undefined> => {
      setKillingPids((current) => new Set(current).add(pid));

      try {
        // Resolves once the process has exited (see servers/commands.rs).
        await invoke("kill_process", { pid });

        return undefined;
      } catch (killError) {
        return String(killError);
      } finally {
        setKillingPids((current) => {
          const next = new Set(current);

          next.delete(pid);

          return next;
        });

        await rescan();
      }
    },
    [rescan],
  );

  // Full scan once on mount; after that the Rust watcher pushes changes.
  useEffect(() => {
    rescan();
  }, [rescan]);

  // Rust scans in the background and emits only when the list changes
  // (see watch_listening_ports in lib.rs).
  useEffect(() => {
    const stopListening = listen<ListeningPort[]>(
      "listening-ports-changed",
      (event) => {
        setPorts(event.payload.map(classifyPort));
        setError(undefined);
      },
    );

    return () => {
      // listen() resolves to the unsubscribe function, so wait for it before calling it.
      stopListening.then((stop) => stop());
    };
  }, []);

  return { ports, error, killingPids, rescan, killProcess };
}
