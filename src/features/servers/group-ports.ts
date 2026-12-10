import type { ClassifiedPort, ProcessKind } from "./types";

export type PortGroup = {
  kind: ProcessKind;
  title: string;
  /** Collapsible groups start collapsed. */
  collapsible: boolean;
  /** Shows "Stop all" in the header. */
  stoppable: boolean;
  ports: ClassifiedPort[];
};

// Display order in the popover. "system" is deliberately missing: it is never shown.
const groupDefinitions: Omit<PortGroup, "ports">[] = [
  { kind: "dev-server", title: "Dev servers", collapsible: false, stoppable: true },
  // Containers are stopped from Docker; killing their process would quit Docker itself.
  { kind: "container", title: "Containers", collapsible: false, stoppable: false },
  { kind: "database", title: "Databases", collapsible: false, stoppable: true },
  // Never in bulk: each one is a live agent session.
  { kind: "agent", title: "Agent sessions", collapsible: false, stoppable: false },
  { kind: "other", title: "Other", collapsible: true, stoppable: false },
];

/** Things the user started while developing — these drive the header count and the steaming tray icon. */
const runningServerKinds: ProcessKind[] = ["dev-server", "container", "database"];

export function isRunningServer(port: ClassifiedPort) {
  return runningServerKinds.includes(port.kind);
}

/** Groups ports for display, in order, leaving out empty groups. */
export function groupPorts(ports: ClassifiedPort[]): PortGroup[] {
  return groupDefinitions
    .map((definition) => ({
      ...definition,
      ports: ports.filter((port) => port.kind === definition.kind),
    }))
    .filter((group) => group.ports.length > 0);
}
