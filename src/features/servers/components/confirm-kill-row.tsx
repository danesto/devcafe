import type { KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { describePort } from "../describe-port";
import type { ClassifiedPort } from "../types";
import { ProcessTile } from "./process-tile";

type ConfirmKillRowProps = {
  port: ClassifiedPort;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Replaces a row while asking "Kill :3000?" — lighter than a dialog inside a popover. */
export function ConfirmKillRow({ port, onConfirm, onCancel }: ConfirmKillRowProps) {
  const { title, subtitle } = describePort(port);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      // Without this, Esc would also reach the document listener that hides the popover.
      event.stopPropagation();
      onCancel();
    }
  }

  return (
    <li
      className="flex min-h-12 items-center gap-2.5 rounded-lg bg-destructive-muted px-2.5 py-1.5 text-sm"
      onKeyDown={handleKeyDown}
    >
      <ProcessTile tile={port.tile} />

      <div className="min-w-0 flex-1">
        <div className="font-medium">
          Kill <span className="font-mono">:{port.port}</span>?
        </div>
        <div className="truncate text-2xs text-muted-foreground">
          {port.kind === "agent" ? (
            <span className="text-destructive">Ends this {port.label} session</span>
          ) : (
            [title, subtitle, `pid ${port.pid}`].filter(Boolean).join(" · ")
          )}
        </div>
      </div>

      <Button variant="ghost" size="xs" className="text-muted-foreground" onClick={onCancel}>
        Cancel
      </Button>
      {/* Focused right away, so Enter confirms and Esc cancels. */}
      <Button variant="destructive" size="xs" autoFocus onClick={onConfirm}>
        Kill
      </Button>
    </li>
  );
}
