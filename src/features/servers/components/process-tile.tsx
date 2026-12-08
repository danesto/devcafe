import { cn } from "@/lib/utils";
import type { Tile } from "../types";

/** The small colored square at the start of a row, e.g. a gradient "V" for Vite. */
export function ProcessTile({ tile }: { tile: Tile }) {
  return (
    <span
      className={cn(
        "grid size-7 flex-none place-items-center rounded-[7px] text-xs font-bold",
        tile.className,
      )}
    >
      {tile.letter}
    </span>
  );
}
