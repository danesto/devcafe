import { invoke } from "@tauri-apps/api/core";
import { useCallback, useEffect, useState } from "react";
import { classifyPort } from "./classify-port";
import type { ClassifiedPort, ListeningPort } from "./types";

/** Scans listening ports once on mount; call `rescan` to refresh. */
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

  const killProcess = useCallback(
    async (pid: number) => {
      setKillingPids((current) => new Set(current).add(pid));

      try {
        // Resolves once the process has exited (see kill_process in lib.rs).
        await invoke("kill_process", { pid });

        setError(undefined);
      } catch (killError) {
        setError(String(killError));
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

  useEffect(() => {
    rescan();
  }, [rescan]);

  return { ports, error, killingPids, rescan, killProcess };
}
