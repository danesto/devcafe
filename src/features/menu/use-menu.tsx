import { Menu } from "@tauri-apps/api/menu";
import { useEffect, useState } from "react";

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
            text: "Quit",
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
