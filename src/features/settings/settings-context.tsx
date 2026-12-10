import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from "react";

const confirmBeforeKillingKey = "devcafe.confirm-before-killing";

// Storage can be unavailable (e.g. blocked), so fall back to the default instead of crashing.
function readStoredBoolean(key: string, fallback: boolean) {
  try {
    const stored = localStorage.getItem(key);

    return stored === null ? fallback : stored === "true";
  } catch {
    return fallback;
  }
}

function storeBoolean(key: string, value: boolean) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Not saved; the setting still applies until the app restarts.
  }
}

type Settings = {
  /** Ask "Kill :3000?" before killing. ⌥-click always skips it. */
  confirmBeforeKilling: boolean;
  setConfirmBeforeKilling: (value: boolean) => void;
};

const SettingsContext = createContext<Settings | undefined>(undefined);

/** Preferences stored on this Mac. "Launch at login" lives in macOS itself (see settings-view.tsx). */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [confirmBeforeKilling, setConfirmBeforeKillingState] = useState(() =>
    readStoredBoolean(confirmBeforeKillingKey, true),
  );

  const setConfirmBeforeKilling = useCallback((value: boolean) => {
    setConfirmBeforeKillingState(value);
    storeBoolean(confirmBeforeKillingKey, value);
  }, []);

  return (
    <SettingsContext.Provider
      value={{ confirmBeforeKilling, setConfirmBeforeKilling }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const settings = useContext(SettingsContext);

  if (!settings) {
    throw new Error("useSettings must be used inside <SettingsProvider>");
  }

  return settings;
}
