import { CircleStop } from "lucide-react";
import { IconButton } from "@/components/icon-button";
import { cn } from "@/lib/utils";
import type { ClassifiedPort } from "../types";

// Larger than the header icon buttons: this is the main action, so give it a bigger target.
const killButtonSize = "size-8 [&_svg:not([class*='size-'])]:size-4.5";

type PortRowProps = {
  port: ClassifiedPort;
  killing: boolean;
  onKill: (pid: number) => void;
};

// TODO: temporary plain row until the real design from design/popup.html is built.
export function PortRow({ port, killing, onKill }: PortRowProps) {
  return (
    <li
      className="flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 py-1 text-sm hover:bg-accent data-[killing=true]:opacity-45"
      data-killing={killing}
    >
      <span className="font-medium">{port.label}</span>
      <span className="flex-1 truncate text-muted-foreground">{port.command}</span>
      <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-xs">:{port.port}</span>
      {port.kind === "container" ? (
        // Not `disabled`: disabled buttons get no hover, so the tooltip would never show.
        <IconButton
          label="Stop containers from Docker — killing this quits Docker itself"
          aria-disabled
          className={cn(killButtonSize, "opacity-40 hover:bg-transparent")}
        >
          <CircleStop />
        </IconButton>
      ) : (
        <IconButton
          label="Kill"
          tone="destructive"
          className={killButtonSize}
          disabled={killing}
          onClick={() => onKill(port.pid)}
        >
          <CircleStop />
        </IconButton>
      )}
    </li>
  );
}
