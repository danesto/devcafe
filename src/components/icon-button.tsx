import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type IconButtonProps = Omit<ComponentProps<typeof Button>, "size" | "variant"> & {
  /** Tooltip text, also used as the accessible label. */
  label: string;
  shortcut?: string;
  tone?: "default" | "destructive";
  children: ReactNode;
};

/** Borderless icon button with a native-style tooltip — used for every icon action. */
export function IconButton({
  label,
  shortcut,
  tone = "default",
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={label}
          className={cn(
            "size-6.5 text-muted-foreground hover:bg-secondary hover:text-foreground dark:hover:bg-secondary [&_svg:not([class*='size-'])]:size-3.75",
            tone === "destructive" &&
              "hover:bg-destructive-muted hover:text-destructive dark:hover:bg-destructive-muted",
            className,
          )}
          {...props}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {label}
        {shortcut && <Kbd className="ml-1.5">{shortcut}</Kbd>}
      </TooltipContent>
    </Tooltip>
  );
}
