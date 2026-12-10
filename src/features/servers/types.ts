/** Raw entry from the Rust `list_listening_ports` command. */
export type ListeningPort = {
  pid: number;
  command: string;
  port: number;
  details: ProcessDetails;
};

/** Looked up once per process in Rust (see look_up_process_details in lib.rs). */
export type ProcessDetails = {
  /** Full command with arguments, e.g. "node /…/node_modules/.bin/next dev". */
  commandLine: string;
  /** Folder the process was started from. */
  workingDirectory: string | null;
  /** "name" from the project's package.json, otherwise the project folder's name. */
  projectName: string | null;
  /** When the process started, in Unix seconds. */
  startedAt: number | null;
  /** Names of the processes that started this one, nearest first, e.g. ["zsh", "claude", "ghostty"]. */
  parentNames: string[];
};

export type ProcessKind = "dev-server" | "database" | "container" | "agent" | "system" | "other";

/** The small colored square at the start of a row. */
export type Tile = {
  letter: string;
  /** Background and text color classes. */
  className: string;
};

/** The agent, editor or terminal a process was started from. */
export type Launcher = {
  name: string;
  /** Coding agents get a badge: they are the ones that leave servers running. */
  isAgent: boolean;
};

/** A listening port with what we know about the process behind it. */
export type ClassifiedPort = ListeningPort & {
  kind: ProcessKind;
  /** Display name of the program, e.g. "Node", "PostgreSQL", "Docker". */
  label: string;
  /** Framework read from the command line, e.g. "Next.js". Dev servers only. */
  framework: string | undefined;
  tile: Tile;
  launcher: Launcher | undefined;
};
