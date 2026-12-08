import type { ClassifiedPort } from "./types";

/**
 * How a row names a server: "dashboard" with "Next.js" next to it when the
 * project is known, otherwise just "Next.js" or "Node".
 */
export function describePort(port: ClassifiedPort) {
  const { projectName } = port.details;
  const runtime = port.framework ?? port.label;

  // "Claude Code" first: the session itself is the thing, the project is where it runs.
  if (port.kind === "agent") {
    return { title: port.label, subtitle: projectName ?? undefined };
  }

  return {
    title: projectName ?? runtime,
    subtitle: projectName ? runtime : undefined,
  };
}
