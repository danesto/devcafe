import { CircleStop } from "lucide-react";
import { useEffect } from "react";
import { IconButton } from "@/components/icon-button";
import { AppFooter } from "@/components/layout/app-footer";
import { AppHeader } from "@/components/layout/app-header";
import {
  PopoverBody,
  PopoverLayout,
  PopoverSection,
} from "@/components/layout/popover-layout";
import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useTrayMenu } from "@/features/menu/use-menu";
import { ServersEmpty } from "@/features/servers/components/servers-empty";
import { useListeningPorts } from "@/features/servers/use-listening-ports";
import { useCloseOnBlur } from "@/features/tray/use-close-on-blur";
import { useTray } from "@/features/tray/use-tray";

function App() {
  const { ports, error, killingPids, rescan, killProcess } =
    useListeningPorts();
  // System processes (AirPlay, VS Code helpers, ...) are never shown.
  const visiblePorts = ports.filter((port) => port.kind !== "system");
  const serverCount = visiblePorts.length;

  console.log("ports", ports);

  const tray = useTray(serverCount > 0);
  const menu = useTrayMenu();
  useCloseOnBlur();

  // Both are created asynchronously, so attach the menu once both exist.
  useEffect(() => {
    if (tray && menu) {
      tray.setMenu(menu);
    }
  }, [tray, menu]);

  return (
    <TooltipProvider>
      <PopoverLayout>
        <AppHeader
          serverCount={serverCount}
          onRescan={rescan}
          onOpenSettings={() => {}}
        />
        <Separator className="mx-3 data-[orientation=horizontal]:w-auto" />

        {serverCount === 0 ? (
          <div className="min-h-0 flex-1">
            <ServersEmpty onRescan={rescan} />
          </div>
        ) : (
          <PopoverBody>
            <PopoverSection title={`Running · ${serverCount}`} />
            {/* TODO: temporary plain list until the real server rows are built */}
            <ul className="px-2.5 text-xs">
              {visiblePorts.map((port) => (
                <li
                  key={`${port.pid}-${port.port}`}
                  className="flex items-center gap-2 py-0.5 data-[killing=true]:opacity-45"
                  data-killing={killingPids.has(port.pid)}
                >
                  <span className="font-medium">{port.label}</span>
                  <span className="flex-1 truncate text-muted-foreground">
                    {port.command}
                  </span>
                  <span className="text-tertiary-foreground">{port.kind}</span>
                  <span className="font-mono">{port.port}</span>
                  {port.kind === "container" ? (
                    // Not `disabled`: disabled buttons get no hover, so the tooltip would never show.
                    <IconButton
                      label="Stop containers from Docker — killing this quits Docker itself"
                      aria-disabled
                      className="opacity-40 hover:bg-transparent"
                    >
                      <CircleStop />
                    </IconButton>
                  ) : (
                    <IconButton
                      label="Kill"
                      tone="destructive"
                      disabled={killingPids.has(port.pid)}
                      onClick={() => killProcess(port.pid)}
                    >
                      <CircleStop />
                    </IconButton>
                  )}
                </li>
              ))}
            </ul>
          </PopoverBody>
        )}

        <AppFooter status={error ?? "Scanned just now"} />
      </PopoverLayout>
    </TooltipProvider>
  );
}

export default App;
