import { CupIcon } from "@/components/cup-icon";
import { Button } from "@/components/ui/button";

export function ServersEmpty({ onRescan }: { onRescan: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1.5 px-6 text-center">
      <CupIcon className="mb-2 size-13.5 text-tertiary-foreground" />
      <h2 className="text-sm font-semibold">Nothing brewing</h2>
      <p className="mb-3 max-w-55 text-xs text-muted-foreground">
        No dev servers are listening on your machine right now.
      </p>
      <Button variant="secondary" size="xs" onClick={onRescan}>
        Scan again
      </Button>
    </div>
  );
}
