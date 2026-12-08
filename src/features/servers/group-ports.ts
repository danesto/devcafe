import type { ClassifiedPort, ProcessKind } from "./types";

export type PortGroup = {
  kind: ProcessKind;
  title: string;
  /** Collapsible groups start collapsed. */
  collapsible: boolean;
  ports: ClassifiedPort[];
};

// Display order in the popover. "system" is deliberately missing: it is never shown.
const groupDefinitions: Omit<PortGroup, "ports">[] = [
  { kind: "dev-server", title: "Dev servers", collapsible: false },
  { kind: "container", title: "Containers", collapsible: false },
  { kind: "database", title: "Databases", collapsible: false },
  { kind: "agent", title: "Agent sessions", collapsible: false },
  { kind: "other", title: "Other", collapsible: true },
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
