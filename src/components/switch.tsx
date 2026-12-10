import { cn } from "@/lib/utils";

type SwitchProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Accessible name, since the visible label sits outside the switch. */
  label: string;
  disabled?: boolean;
};

/** A small macOS-style toggle. */
export function Switch({ checked, onCheckedChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative h-4.5 w-7.5 flex-none rounded-full transition-colors disabled:opacity-50",
        checked ? "bg-success" : "bg-black/15 dark:bg-white/20",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 size-3.5 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.3)] transition-transform",
          checked && "translate-x-3",
        )}
      />
    </button>
  );
}
