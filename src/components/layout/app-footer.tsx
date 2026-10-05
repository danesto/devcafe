import type { ReactNode } from "react";
import { Kbd } from "@/components/ui/kbd";
import { PopoverFooter } from "@/components/layout/popover-layout";

function Shortcut({ keys, label }: { keys: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <Kbd>{keys}</Kbd>
      {label}
    </span>
  );
}

export function AppFooter({ status }: { status: ReactNode }) {
  return (
    <PopoverFooter>
      <span className="flex-1 truncate">{status}</span>
      <Shortcut keys="⌘R" label="rescan" />
      <Shortcut keys="⌘Q" label="quit" />
    </PopoverFooter>
  );
}
