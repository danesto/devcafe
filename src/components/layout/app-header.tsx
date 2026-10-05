import { RotateCw, Settings2 } from "lucide-react";
import { CupIcon } from "@/components/cup-icon";
import { IconButton } from "@/components/icon-button";
import { PopoverHeader } from "@/components/layout/popover-layout";
import { cn } from "@/lib/utils";

type AppHeaderProps = {
  serverCount: number;
  onRescan: () => void;
  onOpenSettings: () => void;
};

export function AppHeader({
  serverCount,
  onRescan,
  onOpenSettings,
}: AppHeaderProps) {
  const brewing = serverCount > 0;

  return (
    <PopoverHeader>
      <div className="grid size-7.5 place-items-center rounded-lg bg-secondary">
        <CupIcon steaming={brewing} className="size-5" />
      </div>

      <div className="min-w-0 flex-1">
        <h1 className="text-sm font-semibold">DevCafe</h1>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            className={cn(
              "size-1.5 rounded-full",
              brewing
                ? "bg-success shadow-[0_0_0_3px_color-mix(in_srgb,var(--success)_22%,transparent)]"
                : "bg-tertiary-foreground",
            )}
          />
          {brewing
            ? `${serverCount} server${serverCount === 1 ? "" : "s"} brewing`
            : "Nothing brewing"}
        </p>
      </div>

      <IconButton label="Rescan" shortcut="⌘R" onClick={onRescan}>
        <RotateCw />
      </IconButton>
      <IconButton label="Settings" shortcut="⌘," onClick={onOpenSettings}>
        <Settings2 />
      </IconButton>
    </PopoverHeader>
  );
}
