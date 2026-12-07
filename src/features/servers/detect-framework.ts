import type { Tile } from "./types";

type FrameworkRule = { match: RegExp; name: string; tile: Tile };

/**
 * Matches a tool name as its own word in a command line, so `vite` matches
 * "node /…/node_modules/.bin/vite --port 1420" and "…/vite/bin/vite.js",
 * but not "/projects/vite-playground/server.js".
 */
function runs(...toolNames: string[]) {
  return new RegExp(`(^|[\\s/])(${toolNames.join("|")})(\\.[cm]?js)?(\\s|$)`);
}

// Matched against the full command line. Checked top to bottom; the first match wins.
const frameworkRules: FrameworkRule[] = [
  // `next dev` renames its server process to "next-server (v15.x.x)".
  {
    match: /next-server|(^|[\s/])next\s+(dev|start)/,
    name: "Next.js",
    tile: { letter: "N", className: "bg-[#111] text-white ring-[0.5px] ring-white/25 ring-inset" },
  },
  {
    match: runs("nuxt", "nuxi"),
    name: "Nuxt",
    tile: { letter: "N", className: "bg-[#00dc82] text-[#0b2a1b]" },
  },
  {
    match: runs("astro"),
    name: "Astro",
    tile: { letter: "A", className: "bg-linear-135 from-[#ff5d01] to-[#b845ed] text-white" },
  },
  {
    match: runs("storybook", "start-storybook"),
    name: "Storybook",
    tile: { letter: "S", className: "bg-[#ff4785] text-white" },
  },
  {
    match: runs("remix", "remix-serve", "react-router"),
    name: "Remix",
    tile: { letter: "R", className: "bg-[#121212] text-white ring-[0.5px] ring-white/25 ring-inset" },
  },
  {
    match: runs("ng"),
    name: "Angular",
    tile: { letter: "A", className: "bg-[#dd0031] text-white" },
  },
  {
    match: runs("expo", "react-native"),
    name: "Expo",
    tile: { letter: "E", className: "bg-[#000020] text-white ring-[0.5px] ring-white/25 ring-inset" },
  },
  {
    match: runs("webpack", "webpack-dev-server"),
    name: "Webpack",
    tile: { letter: "W", className: "bg-[#8ed6fb] text-[#1c78c0]" },
  },
  // After the frameworks above: several of them run on Vite under the hood.
  {
    match: runs("vite"),
    name: "Vite",
    tile: { letter: "V", className: "bg-linear-135 from-[#41d1ff] to-[#bd34fe] text-white" },
  },
  {
    match: runs("uvicorn", "fastapi"),
    name: "FastAPI",
    tile: { letter: "F", className: "bg-[#009688] text-white" },
  },
  {
    match: /manage\.py\s+runserver/,
    name: "Django",
    tile: { letter: "D", className: "bg-[#0c4b33] text-white" },
  },
  {
    match: runs("flask"),
    name: "Flask",
    tile: { letter: "F", className: "bg-[#3b3b3b] text-white" },
  },
  {
    match: runs("rails", "puma"),
    name: "Rails",
    tile: { letter: "R", className: "bg-[#d30001] text-white" },
  },
];

/** The framework a dev server runs, read from its command line, e.g. "Next.js". */
export function detectFramework(commandLine: string) {
  return frameworkRules.find((rule) => rule.match.test(commandLine));
}
