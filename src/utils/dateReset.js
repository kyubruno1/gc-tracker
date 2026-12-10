import { ONE_WEEK_MS, RESET_HOUR_UTC } from '../constants/storage';

export function getLatestWednesdayResetMs(referenceMs) {
  const d = new Date(referenceMs);
  const utcDay = d.getUTCDay();
  const daysSinceWed = (utcDay - 3 + 7) % 7;
  const candidateUtcMs = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate() - daysSinceWed,
    RESET_HOUR_UTC,
    0,
    0,
    0
  );
  return candidateUtcMs <= referenceMs ? candidateUtcMs : candidateUtcMs - ONE_WEEK_MS;
}

export function getNextWednesdayResetMs(referenceMs) {
  return getLatestWednesdayResetMs(referenceMs) + ONE_WEEK_MS;
}

export function formatCountdown(msRemaining) {
  const safe = Math.max(0, Math.floor(msRemaining / 1000));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}
