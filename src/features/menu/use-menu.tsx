import { Menu } from "@tauri-apps/api/menu";
import { useEffect, useState } from "react";

export function useTrayMenu() {
  const [menu, setMenu] = useState<Menu>();

  useEffect(() => {
    let created: Menu | undefined;
    let cancelled = false;

    (async () => {
      const m = await Menu.new({
        items: [
          {
            id: "quit",
            text: "Quit",
          },
        ],
      });

      if (cancelled) {
        m.close();
      } else {
        created = m;
        setMenu(m);
      }
    })();

    return () => {
      cancelled = true;
      created?.close();
    };
  }, []);

  return menu;
}
