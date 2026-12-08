import { detectFramework } from "./detect-framework";
import { detectLauncher } from "./detect-launcher";
import type { ClassifiedPort, ListeningPort, ProcessKind, Tile } from "./types";

type Rule = { match: RegExp; kind: ProcessKind; label: string; tile?: Tile };

// Matched against the full process name. Checked top to bottom; the first match wins.
const rules: Rule[] = [
  // Dev runtimes
  {
    match: /^node$/,
    kind: "dev-server",
    label: "Node",
    tile: { letter: "N", className: "bg-[#3c873a] text-white" },
  },
  {
    match: /^bun$/,
    kind: "dev-server",
    label: "Bun",
    tile: { letter: "B", className: "bg-[#f9f1e1] text-[#3b2a1a]" },
  },
  {
    match: /^deno$/,
    kind: "dev-server",
    label: "Deno",
    tile: { letter: "D", className: "bg-[#0b0b0b] text-white ring-[0.5px] ring-white/25 ring-inset" },
  },
  {
    match: /^[Pp]ython(\d+(\.\d+)?)?$/,
    kind: "dev-server",
    label: "Python",
    tile: { letter: "P", className: "bg-[#3776ab] text-[#ffd43b]" },
  },
  {
    match: /^ruby$/,
    kind: "dev-server",
    label: "Ruby",
    tile: { letter: "R", className: "bg-[#cc342d] text-white" },
  },
  {
    match: /^php(-fpm)?$/,
    kind: "dev-server",
    label: "PHP",
    tile: { letter: "P", className: "bg-[#777bb4] text-white" },
  },
  {
    match: /^java$/,
    kind: "dev-server",
    label: "Java",
    tile: { letter: "J", className: "bg-[#e76f00] text-white" },
  },

  // Databases
  {
    match: /^postgres$/,
    kind: "database",
    label: "PostgreSQL",
    tile: { letter: "P", className: "bg-[#336791] text-white" },
  },
  {
    match: /^mysqld$/,
    kind: "database",
    label: "MySQL",
    tile: { letter: "M", className: "bg-[#00758f] text-white" },
  },
  {
    match: /^redis-server$/,
    kind: "database",
    label: "Redis",
    tile: { letter: "R", className: "bg-[#dc382d] text-white" },
  },
  {
    match: /^mongod$/,
    kind: "database",
    label: "MongoDB",
    tile: { letter: "M", className: "bg-[#13aa52] text-white" },
  },

  // Containers — published container ports are owned by these processes
  {
    match: /^com\.docker\./,
    kind: "container",
    label: "Docker",
    tile: { letter: "D", className: "bg-[#1d63ed] text-white" },
  },
  {
    match: /^OrbStack/,
    kind: "container",
    label: "OrbStack",
    tile: { letter: "O", className: "bg-[#1d1d1f] text-white ring-[0.5px] ring-white/25 ring-inset" },
  },
  {
    match: /^limactl$/,
    kind: "container",
    label: "Colima",
    tile: { letter: "C", className: "bg-[#2e7d6b] text-white" },
  },

  // Coding agents open a local port of their own (IDE integration). This is the agent
  // session itself; servers it starts are separate processes and show as dev servers.
  {
    match: /^claude$/,
    kind: "agent",
    label: "Claude Code",
    tile: { letter: "C", className: "bg-[#d97757] text-white" },
  },
  {
    match: /^codex$/,
    kind: "agent",
    label: "Codex",
    tile: { letter: "C", className: "bg-[#111] text-white ring-[0.5px] ring-white/25 ring-inset" },
  },
  { match: /^(opencode|gemini|aider)$/, kind: "agent", label: "Coding agent" },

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

/** Neutral tile for anything without its own colors: the first letter of its name. */
function neutralTile(name: string): Tile {
  return {
    letter: name.charAt(0).toUpperCase(),
    className: "bg-secondary text-muted-foreground",
  };
}

/** "claude" from "claude --resume", "node" from "/usr/local/bin/node server.js". */
function startedAs(commandLine: string) {
  const program = commandLine.split(" ")[0] ?? "";

  return program.split("/").pop() ?? "";
}

export function classifyPort(listeningPort: ListeningPort): ClassifiedPort {
  // lsof names a process after its executable file, ps after the name it was started with.
  // They differ for symlinked tools: Claude Code's `claude` points to a file named after its
  // version (~/.local/share/claude/versions/2.1.339), so lsof reports "2.1.339". Check both.
  const programName = startedAs(listeningPort.details.commandLine);
  const rule = rules.find(
    (candidate) => candidate.match.test(listeningPort.command) || candidate.match.test(programName),
  );
  const kind = rule?.kind ?? "other";
  const label = rule?.label ?? listeningPort.command;

  // Only dev servers run frameworks; a database's command line could match by accident.
  const framework =
    kind === "dev-server" ? detectFramework(listeningPort.details.commandLine) : undefined;

  return {
    ...listeningPort,
    kind,
    label,
    framework: framework?.name,
    tile: framework?.tile ?? rule?.tile ?? neutralTile(label),
    launcher: detectLauncher(listeningPort.details.parentNames),
  };
}
