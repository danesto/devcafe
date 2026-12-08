import type { ComponentProps, ReactNode } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

/**
 * Skeleton of the menu bar popover: fixed header, scrollable body, fixed footer.
 * The window supplies the glass and rounded corners (see tauri.conf.json),
 * so this stays transparent and only arranges content.
 */
export function PopoverLayout({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex h-full flex-col", className)} {...props} />;
}

export function PopoverHeader({ className, ...props }: ComponentProps<"header">) {
  return (
    <header
      className={cn("flex items-center gap-2.5 py-3 pr-3 pl-4", className)}
      {...props}
    />
  );
}

export function PopoverBody({ className, children }: { className?: string; children: ReactNode }) {
  return (
    // Radix wraps the content in a `display: table` div (inline style, hence `!`), which grows
    // to fit its content instead of the popover's width and stops `truncate` from working.
    <ScrollArea
      className={cn("min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:block!", className)}
    >
      <div className="px-1.5 pb-1.5">{children}</div>
    </ScrollArea>
  );
}

export function PopoverFooter({ className, ...props }: ComponentProps<"footer">) {
  return (
    <footer
      className={cn(
        "hairline flex items-center gap-2 border-t py-2 pr-3 pl-4 text-xs text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** Small uppercase label above a group of rows, with an optional action on the right. */
export function PopoverSection({ title, action }: { title: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex h-9 items-center justify-between px-2.5 pt-1.5">
      <span className="text-xs font-semibold tracking-wide text-tertiary-foreground uppercase">
        {title}
      </span>
      {action}
    </div>
  );
}
