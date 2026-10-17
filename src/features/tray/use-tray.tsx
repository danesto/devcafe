import { TrayIcon } from "@tauri-apps/api/tray";
import { useEffect, useState } from "react";
import idleIconUrl from "../../assets/tray/coffee-idleTemplate@2x.png";
import steamIconUrl from "../../assets/tray/coffee-steam-0Template@2x.png";
import { getCurrentWindow, PhysicalPosition } from "@tauri-apps/api/window";
import { hidePopover, wasJustHidden } from "./popover-window";

async function loadIcon(url: string) {
  return new Uint8Array(await (await fetch(url)).arrayBuffer());
}

// setIcon drops the template flag on macOS, so re-apply it on every swap.
// Without it the black icon is drawn as-is and vanishes on a dark menu bar.
async function setTemplateIcon(tray: TrayIcon, icon: Uint8Array) {
  await tray.setIcon(icon);
  await tray.setIconAsTemplate(true);
}

export function useTray(serversRunning: boolean) {
  const [tray, setTray] = useState<TrayIcon>();

  useEffect(() => {
    let created: TrayIcon | undefined;
    let cancelled = false;

    (async () => {
      const newTray = await TrayIcon.new({
        icon: await loadIcon(idleIconUrl),
        iconAsTemplate: true,
        tooltip: "See what's brewing...",
        showMenuOnLeftClick: false,

        action: async (event) => {
          if (
            event.type !== "Click" ||
            event.button !== "Left" ||
            event.buttonState !== "Up"
          ) {
            return;
          }

          // The click already closed it via blur — don't reopen it.
          if (wasJustHidden()) {
            return;
          }

          const window = getCurrentWindow();

          if (await window.isVisible()) {
            return hidePopover();
          }
          const { width } = await window.outerSize();

          // e.rect is the tray icon's screen rect; centre the panel under it
          await window.setPosition(
            new PhysicalPosition(
              event.rect.position.x + event.rect.size.width / 2 - width / 2,
              event.rect.position.y + event.rect.size.height,
            ),
          );
          await window.show();
          await window.setFocus();
        },
      });

      if (cancelled) {
        newTray.close();
      } else {
        await newTray.setIconAsTemplate(true);
        created = newTray;
        setTray(newTray);
      }
    })();

    return () => {
      cancelled = true;
      created?.close();
    };
  }, []);

  // Show the steaming cup while dev servers are running; the plain cup when idle.
  useEffect(() => {
    if (!tray) {
      return;
    }

    let cancelled = false;

    loadIcon(serversRunning ? steamIconUrl : idleIconUrl).then((icon) => {
      if (!cancelled) {
        setTemplateIcon(tray, icon);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [tray, serversRunning]);

  return tray;
}
