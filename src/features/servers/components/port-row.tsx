import { openUrl } from "@tauri-apps/plugin-opener";
import { CircleStop, Copy, ExternalLink } from "lucide-react";
import { type MouseEvent, useState } from "react";
import { IconButton } from "@/components/icon-button";
import { useSettings } from "@/features/settings/settings-context";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";
import { describePort } from "../describe-port";
import { formatUptime } from "../format-uptime";
import type { ClassifiedPort } from "../types";
import { ConfirmKillRow } from "./confirm-kill-row";
import { ProcessTile } from "./process-tile";

// Larger than the header icon buttons: these are the main actions, so give them a bigger target.
const actionButtonSize = "size-8 [&_svg:not([class*='size-'])]:size-4.5";

type PortRowProps = {
  port: ClassifiedPort;
  killing: boolean;
  onKill: (port: ClassifiedPort) => void;
};

export function PortRow({ port, killing, onKill }: PortRowProps) {
  const [confirming, setConfirming] = useState(false);
  const { confirmBeforeKilling } = useSettings();
  const { title, subtitle } = describePort(port);
  const { launcher } = port;
  const { startedAt } = port.details;
  const now = useNow(30_000);
  const url = `http://localhost:${port.port}`;
  // Databases speak their own protocol, not HTTP, so there is nothing to open in a browser.
  const servesHttp = port.kind === "dev-server" || port.kind === "container";

  function kill() {
    setConfirming(false);
    onKill(port);
  }

  function handleKillClick(event: MouseEvent) {
    // ⌥-click skips the confirmation, like Option-clicking in Finder skips dialogs.
    if (event.altKey || !confirmBeforeKilling) {
      kill();
    } else {
      setConfirming(true);
    }
  }

  if (confirming) {
    return <ConfirmKillRow port={port} onConfirm={kill} onCancel={() => setConfirming(false)} />;
  }

  return (
    <li
      className="group flex min-h-12 items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm hover:bg-accent data-[killing=true]:opacity-45"
      data-killing={killing}
    >
      <ProcessTile tile={port.tile} />

      <div className="min-w-0 flex-1">
        <div className="truncate font-medium" title={port.details.workingDirectory ?? undefined}>
          {title}
          {subtitle && <span className="ml-1.5 font-normal text-muted-foreground">{subtitle}</span>}
          {launcher?.isAgent && (
            <span className="ml-1.5 rounded-sm bg-[#d97757]/15 px-1 py-px align-[1px] text-2xs font-medium text-[#c15f3c] dark:text-[#e08a6a]">
              {launcher.name}
            </span>
          )}
        </div>
        <div className="truncate text-2xs text-muted-foreground">
          {killing ? (
            <span className="text-destructive">Stopping…</span>
          ) : (
            <>
              <span className="font-mono">localhost:{port.port}</span> · pid {port.pid}
              {startedAt !== null && <> · {formatUptime(startedAt, now)}</>}
              {launcher && !launcher.isAgent && <> · {launcher.name}</>}
            </>
          )}
        </div>
      </div>

      {/* At rest: the port. On hover (or keyboard focus inside the row): the actions. */}
      <span className="flex-none rounded-md bg-secondary px-1.5 py-0.5 font-mono text-xs group-focus-within:hidden group-hover:hidden">
        :{port.port}
      </span>

      <div className="hidden flex-none items-center gap-0.5 group-focus-within:flex group-hover:flex">
        {servesHttp && (
          <>
            <IconButton label="Open in browser" className={actionButtonSize} onClick={() => openUrl(url)}>
              <ExternalLink />
            </IconButton>
            <IconButton
              label="Copy URL"
              className={actionButtonSize}
              onClick={() => navigator.clipboard.writeText(url)}
            >
              <Copy />
            </IconButton>
          </>
        )}

        {port.kind === "container" ? (
          // Not `disabled`: disabled buttons get no hover, so the tooltip would never show.
          <IconButton
            label="Stop containers from Docker — killing this quits Docker itself"
            aria-disabled
            className={cn(actionButtonSize, "opacity-40 hover:bg-transparent")}
          >
            <CircleStop />
          </IconButton>
        ) : (
          <IconButton
            label="Kill"
            shortcut={confirmBeforeKilling ? "⌥ skips confirm" : undefined}
            tone="destructive"
            className={actionButtonSize}
            disabled={killing}
            onClick={handleKillClick}
          >
            <CircleStop />
          </IconButton>
        )}
      </div>
    </li>
  );
}
