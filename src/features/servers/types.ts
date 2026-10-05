/** Raw entry from the Rust `list_listening_ports` command. */
export type ListeningPort = {
  pid: number;
  command: string;
  port: number;
};

export type ProcessKind = "dev-server" | "database" | "container" | "system" | "other";

/** A listening port with what we know about the process behind it. */
export type ClassifiedPort = ListeningPort & {
  kind: ProcessKind;
  /** Display name, e.g. "Node", "PostgreSQL", "Docker". */
  label: string;
};
