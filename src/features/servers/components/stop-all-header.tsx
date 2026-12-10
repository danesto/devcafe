import type { KeyboardEvent } from "react";
import { useState } from "react";
import { PopoverSection } from "@/components/layout/popover-layout";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/features/settings/settings-context";
import type { ClassifiedPort } from "../types";

type StopAllHeaderProps = {
  title: string;
  ports: ClassifiedPort[];
  onStopAll: (ports: ClassifiedPort[]) => void;
};

/** Section header with a "Stop all" action that asks once, inline, like single kills do. */
export function StopAllHeader({ title, ports, onStopAll }: StopAllHeaderProps) {
  const [confirming, setConfirming] = useState(false);
  const { confirmBeforeKilling } = useSettings();

  // A process listening on two ports is still one server.
  const serverCount = new Set(ports.map((port) => port.pid)).size;
  const agentPorts = ports.filter((port) => port.launcher?.isAgent);
  const agentName = agentPorts[0]?.launcher?.name;
  // Only worth offering when it is a real subset: some, but not all, were started by an agent.
  const offerAgentOnly = agentPorts.length > 0 && agentPorts.length < ports.length;

  function stop(portsToStop: ClassifiedPort[]) {
    setConfirming(false);
    onStopAll(portsToStop);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      // Without this, Esc would also reach the document listener that hides the popover.
      event.stopPropagation();
      setConfirming(false);
    }
  }

  if (confirming) {
    return (
      <div className="pt-1.5" onKeyDown={handleKeyDown}>
        <div className="flex h-7.5 items-center gap-1 rounded-lg bg-destructive-muted pr-1 pl-2.5 text-xs">
          <span className="flex-1 truncate font-medium">
            Stop {serverCount} {serverCount === 1 ? "server" : "servers"}?
          </span>
          {offerAgentOnly && (
            <Button variant="ghost" size="xs" onClick={() => stop(agentPorts)}>
              Only {agentName}'s · {agentPorts.length}
            </Button>
          )}
          <Button
            variant="ghost"
            size="xs"
            className="text-muted-foreground"
            onClick={() => setConfirming(false)}
          >
            Cancel
          </Button>
          {/* Focused right away, so Enter confirms and Esc cancels. */}
          <Button variant="destructive" size="xs" autoFocus onClick={() => stop(ports)}>
            Stop all
          </Button>
        </div>
      </div>
    );
  }

  return (
    <PopoverSection
      title={title}
      action={
        <button
          type="button"
          onClick={(event) => {
            // Same rule as single kills: ⌥-click, or confirmations turned off, stops right away.
            if (event.altKey || !confirmBeforeKilling) {
              stop(ports);
            } else {
              setConfirming(true);
            }
          }}
          className="rounded-[5px] px-1.5 py-0.5 text-xs font-medium text-muted-foreground hover:bg-destructive-muted hover:text-destructive"
        >
          Stop all
        </button>
      }
    />
  );
}
