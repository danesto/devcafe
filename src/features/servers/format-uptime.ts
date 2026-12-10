const minute = 60;
const hour = 60 * minute;
const day = 24 * hour;

/** "just started", "12m", "2h 4m", "1d 3h". `startedAt` and `now` are Unix seconds. */
export function formatUptime(startedAt: number, now: number) {
  const elapsed = Math.max(0, now - startedAt);

  if (elapsed < minute) {
    return "just started";
  }

  if (elapsed < hour) {
    return `${Math.floor(elapsed / minute)}m`;
  }

  if (elapsed < day) {
    return `${Math.floor(elapsed / hour)}h ${Math.floor((elapsed % hour) / minute)}m`;
  }

  return `${Math.floor(elapsed / day)}d ${Math.floor((elapsed % day) / hour)}h`;
}
