import { CircleCheck, CircleX } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";

const toastDuration = 2500;

type ToastMessage = {
  /** Changes with every toast, so showing a new one restarts the entrance animation. */
  id: number;
  tone: "success" | "error";
  content: ReactNode;
};

/** One toast at a time: a new message replaces the current one. */
export function useToast() {
  const [message, setMessage] = useState<ToastMessage>();
  const hideTimeout = useRef<number | undefined>(undefined);

  const showToast = useCallback((tone: ToastMessage["tone"], content: ReactNode) => {
    window.clearTimeout(hideTimeout.current);
    setMessage({ id: Date.now(), tone, content });
    hideTimeout.current = window.setTimeout(() => setMessage(undefined), toastDuration);
  }, []);

  useEffect(() => {
    return () => window.clearTimeout(hideTimeout.current);
  }, []);

  return { message, showToast };
}

/** Floats above the footer. Needs a `relative` parent. */
export function Toast({ message }: { message: ToastMessage | undefined }) {
  if (!message) {
    return null;
  }

  return (
    <div
      key={message.id}
      role="status"
      className="hairline absolute inset-x-3 bottom-12 flex animate-in items-center gap-2 rounded-[9px] border bg-popover py-2 pr-2.5 pl-3 text-xs shadow-lg backdrop-blur-xl duration-200 fade-in slide-in-from-bottom-2"
    >
      {message.tone === "success" ? (
        <CircleCheck className="size-4 flex-none text-success" />
      ) : (
        <CircleX className="size-4 flex-none text-destructive" />
      )}
      <span className="min-w-0 flex-1 truncate">{message.content}</span>
    </div>
  );
}
