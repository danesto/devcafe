import { Menu } from "@tauri-apps/api/menu";
import { useEffect, useState } from "react";
import { quitApp } from "@/lib/quit-app";

export function useTrayMenu() {
  const [menu, setMenu] = useState<Menu>();

  useEffect(() => {
    let created: Menu | undefined;
    let cancelled = false;

    (async () => {
      const newMenu = await Menu.new({
        items: [
          {
            id: "quit",
            text: "Quit DevCafe",
            accelerator: "CmdOrCtrl+Q",
            action: () => {
              quitApp();
            },
          },
        ],
      });

      if (cancelled) {
        newMenu.close();
      } else {
        created = newMenu;
        setMenu(newMenu);
      }
    })();

    return () => {
      cancelled = true;
      created?.close();
    };
  }, []);

  return menu;
}
