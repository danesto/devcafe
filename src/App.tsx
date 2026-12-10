import { useEffect, useState } from "react";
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
import { SettingsProvider } from "@/features/settings/settings-context";
import { SettingsView } from "@/features/settings/settings-view";
import { useCloseOnBlur } from "@/features/tray/use-close-on-blur";
import { useTray } from "@/features/tray/use-tray";
import { quitApp } from "@/lib/quit-app";
import { useKeyboardShortcuts } from "@/lib/use-keyboard-shortcuts";

function App() {
  const { ports, error, killingPids, rescan, killProcess } =
    useListeningPorts();
  // System and app helpers (AirPlay, VS Code, ...) are left out of every group.
  const groups = groupPorts(ports);
  const serverCount = ports.filter(isRunningServer).length;
  const { message, showToast } = useToast();
  const [view, setView] = useState<"servers" | "settings">("servers");

  useKeyboardShortcuts({
    r: rescan,
    ",": () => setView("settings"),
    q: quitApp,
  });

  async function handleKill(port: ClassifiedPort) {
    const killError = await killProcess(port.pid);
    const portText = <span className="font-mono">:{port.port}</span>;

    if (killError) {
      showToast(
        "error",
        <>
          Couldn't kill {portText}: {killError}
        </>,
      );
      return;
    }

    showToast(
      "success",
      <>
        Killed {portText} · {describePort(port).title}
      </>,
    );
  }

  async function handleStopAll(portsToStop: ClassifiedPort[]) {
    // A process listening on two ports is still one server, so kill each PID once.
    const pids = [...new Set(portsToStop.map((port) => port.pid))];
    const killErrors = (await Promise.all(pids.map(killProcess))).filter(
      Boolean,
    );
    const plural = pids.length === 1 ? "server" : "servers";

    if (killErrors.length > 0) {
      showToast(
        "error",
        `Couldn't stop ${killErrors.length} of ${pids.length} ${plural}`,
      );
      return;
    }

    showToast("success", `Stopped ${pids.length} ${plural}`);
  }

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
    <SettingsProvider>
      <TooltipProvider>
        <PopoverLayout className="relative">
          {view === "settings" ? (
            <SettingsView onBack={() => setView("servers")} />
          ) : (
            <>
              <AppHeader
                serverCount={serverCount}
                onRescan={rescan}
                onOpenSettings={() => setView("settings")}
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
                      onStopAll={handleStopAll}
                    />
                  ))}
                </PopoverBody>
              )}
            </>
          )}

          <AppFooter status={error ?? "Scanned just now"} />
          <Toast message={message} />
        </PopoverLayout>
      </TooltipProvider>
    </SettingsProvider>
  );
}

export default App;
