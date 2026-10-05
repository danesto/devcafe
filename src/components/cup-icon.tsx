import type { ComponentProps } from "react";

/** The DevCafe cup, drawn from the same paths as the menu bar icon (design/tray-outline). */
export function CupIcon({ steaming = false, ...props }: ComponentProps<"svg"> & { steaming?: boolean }) {
  return (
    <svg
      viewBox="3.5 1.5 29 29"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d="M5.5 15.5H24.5V21A8 8 0 0 1 16.5 29H13.5A8 8 0 0 1 5.5 21Z" strokeWidth={2.4} />
      <path d="M24.5 17.8H26.8A3.4 3.4 0 0 1 26.8 24.6H24" strokeWidth={2.4} />
      <path d="M10.5 18.8L13.3 21.2L10.5 23.6" strokeWidth={2} />
      <path d="M15.3 23.8H19" strokeWidth={2} />
      {steaming && (
        <g strokeWidth={2}>
          <path d="M10 12q-.6-1.8 0-3.5t0-3.5" />
          <path d="M15 12q-.6-2.2 0-4.4t0-4.4" />
          <path d="M20 12q-.6-1.8 0-3.5t0-3.5" />
        </g>
      )}
    </svg>
  );
}
