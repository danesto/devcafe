import { useEffect } from "react";
import { AppFooter } from "@/components/layout/app-footer";
import { AppHeader } from "@/components/layout/app-header";
import { PopoverBody, PopoverLayout } from "@/components/layout/popover-layout";
import { Toast, useToast } from "@/components/toast";
import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useTrayMenu } from "@/features/menu/use-menu";
import { PortSection } from "@/features/servers/components/port-section";
import { ServersEmpty } from "@/features/servers/components/servers-empty";
import { describePort } from "@/features/servers/describe-port";
import { groupPorts, isRunningServer } from "@/features/servers/group-ports";
import type { ClassifiedPort } from "@/features/servers/types";
import { useListeningPorts } from "@/features/servers/use-listening-ports";
import { useCloseOnBlur } from "@/features/tray/use-close-on-blur";
import { useTray } from "@/features/tray/use-tray";

function App() {
  const { ports, error, killingPids, rescan, killProcess } =
    useListeningPorts();
  // System and app helpers (AirPlay, VS Code, ...) are left out of every group.
  const groups = groupPorts(ports);
  const serverCount = ports.filter(isRunningServer).length;
  const { message, showToast } = useToast();

  async function handleKill(port: ClassifiedPort) {
    const killError = await killProcess(port.pid);
    const portText = <span className="font-mono">:{port.port}</span>;

    if (killError) {
      showToast("error", <>Couldn't kill {portText}: {killError}</>);
      return;
    }

    showToast("success", <>Killed {portText} · {describePort(port).title}</>);
  }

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
      <PopoverLayout className="relative">
        <AppHeader
          serverCount={serverCount}
          onRescan={rescan}
          onOpenSettings={() => {}}
        />
        <Separator className="mx-3 data-[orientation=horizontal]:w-auto" />

        {groups.length === 0 ? (
          <div className="min-h-0 flex-1">
            <ServersEmpty onRescan={rescan} />
          </div>
        ) : (
          <PopoverBody>
            {/* Only "Other" is running: keep the empty message, with Other collapsed below it. */}
            {serverCount === 0 && (
              <ServersEmpty onRescan={rescan} className="h-auto py-10" />
            )}
            {groups.map((group) => (
              <PortSection
                key={group.kind}
                group={group}
                killingPids={killingPids}
                onKill={handleKill}
              />
            ))}
          </PopoverBody>
        )}

        <AppFooter status={error ?? "Scanned just now"} />
        <Toast message={message} />
      </PopoverLayout>
    </TooltipProvider>
  );
}

export default App;
