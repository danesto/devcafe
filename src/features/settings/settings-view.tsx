import { getVersion } from "@tauri-apps/api/app";
import { openUrl } from "@tauri-apps/plugin-opener";
import { disable, enable, isEnabled } from "@tauri-apps/plugin-autostart";
import { ChevronLeft } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { IconButton } from "@/components/icon-button";
import { PopoverBody, PopoverHeader } from "@/components/layout/popover-layout";
import { Switch } from "@/components/switch";
import { Kbd } from "@/components/ui/kbd";
import { Separator } from "@/components/ui/separator";
import { quitApp } from "@/lib/quit-app";
import { useSettings } from "./settings-context";

const repositoryUrl = "https://github.com/danesto/devcafe";

function SettingsGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-tertiary-foreground uppercase">
        {title}
      </h2>
      <div className="mb-2 rounded-[9px] bg-accent [&>*+*]:border-t-[0.5px] [&>*+*]:border-border">
        {children}
      </div>
    </section>
  );
}

function SettingsItem({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-9.5 items-center gap-2.5 px-3 py-2 text-sm">
      <div className="min-w-0 flex-1">
        {label}
        {hint && <div className="text-2xs text-muted-foreground">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

/** "Launch at login" is stored by macOS itself (a Launch Agent), so ask it rather than remembering it. */
function useLaunchAtLogin() {
  const [launchAtLogin, setLaunchAtLogin] = useState<boolean>();

  useEffect(() => {
    isEnabled()
      .then(setLaunchAtLogin)
      .catch(() => setLaunchAtLogin(false));
  }, []);

  async function changeLaunchAtLogin(value: boolean) {
    setLaunchAtLogin(value);

    try {
      if (value) {
        await enable();
      } else {
        await disable();
      }
    } catch {
      // Didn't take: show what macOS actually has.
      setLaunchAtLogin(await isEnabled().catch(() => false));
    }
  }

  return { launchAtLogin, changeLaunchAtLogin };
}

export function SettingsView({ onBack }: { onBack: () => void }) {
  const { confirmBeforeKilling, setConfirmBeforeKilling } = useSettings();
  const { launchAtLogin, changeLaunchAtLogin } = useLaunchAtLogin();
  const [version, setVersion] = useState<string>();

  useEffect(() => {
    getVersion().then(setVersion);
  }, []);

  return (
    <>
      <PopoverHeader className="pl-2">
        <IconButton label="Back" onClick={onBack}>
          <ChevronLeft />
        </IconButton>
        <h1 className="flex-1 text-sm font-semibold">Settings</h1>
      </PopoverHeader>
      <Separator className="mx-3 data-[orientation=horizontal]:w-auto" />

      <PopoverBody>
        <div className="px-1.5">
          <SettingsGroup title="General">
            <SettingsItem label="Launch at login">
              <Switch
                label="Launch at login"
                checked={launchAtLogin ?? false}
                disabled={launchAtLogin === undefined}
                onCheckedChange={changeLaunchAtLogin}
              />
            </SettingsItem>
            <SettingsItem label="Confirm before killing" hint="Hold ⌥ to skip">
              <Switch
                label="Confirm before killing"
                checked={confirmBeforeKilling}
                onCheckedChange={setConfirmBeforeKilling}
              />
            </SettingsItem>
          </SettingsGroup>

          <SettingsGroup title="About">
            <SettingsItem label="Version">
              <span className="font-mono text-xs text-muted-foreground">
                {version}
              </span>
            </SettingsItem>
            <SettingsItem label="Source code">
              <button
                type="button"
                onClick={() => openUrl(repositoryUrl)}
                className="text-xs text-muted-foreground hover:text-foreground hover:underline"
              >
                github.com/danesto/devcafe
              </button>
            </SettingsItem>
            <SettingsItem label="Quit DevCafe">
              <button
                type="button"
                onClick={quitApp}
                className="flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-xs font-medium text-muted-foreground hover:bg-destructive-muted hover:text-destructive"
              >
                Quit <Kbd>⌘Q</Kbd>
              </button>
            </SettingsItem>
          </SettingsGroup>
        </div>
      </PopoverBody>
    </>
  );
}
