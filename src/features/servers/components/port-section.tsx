import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { PopoverSection } from "@/components/layout/popover-layout";
import { cn } from "@/lib/utils";
import type { PortGroup } from "../group-ports";
import type { ClassifiedPort } from "../types";
import { PortRow } from "./port-row";
import { StopAllHeader } from "./stop-all-header";

type PortSectionProps = {
  group: PortGroup;
  killingPids: Set<number>;
  onKill: (port: ClassifiedPort) => void;
  onStopAll: (ports: ClassifiedPort[]) => void;
};

export function PortSection({ group, killingPids, onKill, onStopAll }: PortSectionProps) {
  const [expanded, setExpanded] = useState(!group.collapsible);
  const title = `${group.title} · ${group.ports.length}`;

  return (
    <section>
      {group.collapsible ? (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
          className="flex h-9 w-full items-center gap-1 px-2.5 pt-1.5 text-xs font-semibold tracking-wide text-tertiary-foreground uppercase hover:text-muted-foreground"
        >
          <ChevronRight
            className={cn("size-3.5 transition-transform", expanded && "rotate-90")}
          />
          {title}
        </button>
      ) : group.stoppable && group.ports.length > 1 ? (
        <StopAllHeader title={title} ports={group.ports} onStopAll={onStopAll} />
      ) : (
        <PopoverSection title={title} />
      )}

      {expanded && (
        <ul>
          {group.ports.map((port) => (
            <PortRow
              key={`${port.pid}-${port.port}`}
              port={port}
              killing={killingPids.has(port.pid)}
              onKill={onKill}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
