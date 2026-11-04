import type { ClassifiedPort, ListeningPort, ProcessKind } from "./types";

type Rule = { match: RegExp; kind: ProcessKind; label: string };

// Matched against the full process name. Checked top to bottom; the first match wins.
const rules: Rule[] = [
  // Dev runtimes
  { match: /^node$/, kind: "dev-server", label: "Node" },
  { match: /^bun$/, kind: "dev-server", label: "Bun" },
  { match: /^deno$/, kind: "dev-server", label: "Deno" },
  { match: /^[Pp]ython(\d+(\.\d+)?)?$/, kind: "dev-server", label: "Python" },
  { match: /^ruby$/, kind: "dev-server", label: "Ruby" },
  { match: /^php(-fpm)?$/, kind: "dev-server", label: "PHP" },
  { match: /^java$/, kind: "dev-server", label: "Java" },

  // Databases
  { match: /^postgres$/, kind: "database", label: "PostgreSQL" },
  { match: /^mysqld$/, kind: "database", label: "MySQL" },
  { match: /^redis-server$/, kind: "database", label: "Redis" },
  { match: /^mongod$/, kind: "database", label: "MongoDB" },

  // Containers — published container ports are owned by these processes
  { match: /^com\.docker\./, kind: "container", label: "Docker" },
  { match: /^OrbStack/, kind: "container", label: "OrbStack" },
  { match: /^limactl$/, kind: "container", label: "Colima" },

  // macOS and app internals — never something you'd want to kill
  {
    match: /^(ControlCenter|rapportd|launchd|mDNSResponder|sharingd|AirPlayXPCHelper)$/,
    kind: "system",
    label: "macOS",
  },
  { match: /^Code Helper/, kind: "system", label: "VS Code" },
  { match: /^figma_agent$/, kind: "system", label: "Figma" },
  {
    match: /^(jetbrains-toolbox|rustrover|idea|webstorm|pycharm|goland|clion|phpstorm)$/,
    kind: "system",
    label: "JetBrains",
  },
];

export function classifyPort(listeningPort: ListeningPort): ClassifiedPort {
  const rule = rules.find((candidate) => candidate.match.test(listeningPort.command));

  if (!rule) {
    return { ...listeningPort, kind: "other", label: listeningPort.command };
  }

  return { ...listeningPort, kind: rule.kind, label: rule.label };
}
