import type { Launcher } from "./types";

type LauncherRule = { match: RegExp; launcher: Launcher };

// Matched against the names of parent processes (from lib.rs, look_up_parent_names).
const launcherRules: LauncherRule[] = [
  // Coding agents — the ones that tend to leave servers running in the background
  { match: /^claude$/, launcher: { name: "Claude Code", isAgent: true } },
  { match: /^codex$/, launcher: { name: "Codex", isAgent: true } },
  { match: /^(opencode|gemini|aider)$/, launcher: { name: "Agent", isAgent: true } },

  // Editors — their built-in terminals run as helper processes
  { match: /^Cursor( Helper|$)/, launcher: { name: "Cursor", isAgent: false } },
  { match: /^Windsurf( Helper|$)/, launcher: { name: "Windsurf", isAgent: false } },
  { match: /^(Code Helper|Electron$)/, launcher: { name: "VS Code", isAgent: false } },
  { match: /^zed$/i, launcher: { name: "Zed", isAgent: false } },
  {
    match: /^(rustrover|idea|webstorm|pycharm|goland|clion|phpstorm)$/,
    launcher: { name: "JetBrains", isAgent: false },
  },

  // Terminals
  { match: /^ghostty$/, launcher: { name: "Ghostty", isAgent: false } },
  { match: /^iTerm2$/, launcher: { name: "iTerm", isAgent: false } },
  { match: /^Terminal$/, launcher: { name: "Terminal", isAgent: false } },
  { match: /^(Warp|stable)$/, launcher: { name: "Warp", isAgent: false } },
  { match: /^wezterm-gui$/, launcher: { name: "WezTerm", isAgent: false } },
  { match: /^(alacritty|kitty)$/, launcher: { name: "Terminal", isAgent: false } },
];

/**
 * Who started a process: the nearest parent that is an agent, editor or terminal.
 * Nearest wins, so Claude Code running inside Ghostty reports "Claude Code".
 */
export function detectLauncher(parentNames: string[]) {
  for (const parentName of parentNames) {
    const rule = launcherRules.find((candidate) => candidate.match.test(parentName));

    if (rule) {
      return rule.launcher;
    }
  }

  return undefined;
}
