import { getTimes } from "suncalc";
import points from "./zone-points.json";

// IANA tzdb 2026f, generated with tools/generate-zone-points.mjs.
const locations: Record<string, number[]> = points;
const minute = 60_000;
const day = 24 * 60 * minute;
export type ThemeMode = "auto" | "light" | "dark";

export function solarSchedule(now: Date, zone: string, offsetMinutes: number) {
  const time = now.getTime();
  const offset = offsetMinutes * minute;
  const midnight = Math.floor((time + offset) / day) * day - offset;
  const point = Object.hasOwn(locations, zone) ? locations[zone] : undefined;
  // UTC and fixed offsets need not identify a geographic location.
  const times = point
    ? getTimes(now, point[0], point[1], 0, offsetMinutes)
    : {
        sunrise: new Date(midnight + 6 * 60 * minute),
        sunset: new Date(midnight + 18 * 60 * minute),
        alwaysUp: false,
      };
  const rise = times.sunrise?.getTime();
  const set = times.sunset?.getTime();
  // A civil day can begin in daylight, or have just one crossing at high latitudes.
  let daylight = times.alwaysUp === true || (set !== undefined && (rise === undefined || set < rise));
  const events = [
    { at: rise, daylight: true },
    { at: set, daylight: false },
  ].filter((event): event is { at: number; daylight: boolean } => event.at !== undefined);
  let nextChange = midnight + day;
  for (const event of events.sort((a, b) => a.at - b.at)) {
    if (event.at > time) {
      nextChange = event.at;
      break;
    }
    daylight = event.daylight;
  }
  return { zone, fallback: !point, rise, set, daylight, nextChange };
}

export type SolarTheme = ReturnType<typeof solarSchedule> & {
  mode: ThemeMode;
  theme: "light" | "dark";
};

function parseMode(value: string | null): ThemeMode {
  return value === "light" || value === "dark" ? value : "auto";
}

export function watchSolarTheme(onChange: (state: SolarTheme) => void, key = "shawn.theme.mode") {
  let mode: ThemeMode = "auto";
  try {
    mode = parseMode(localStorage.getItem(key));
  } catch { /* In-memory preferences still work without storage. */ }
  let timer: number;
  let previous: SolarTheme | undefined;
  function update() {
    window.clearTimeout(timer);
    const now = new Date();
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const schedule = solarSchedule(now, zone, -now.getTimezoneOffset());
    const theme = mode === "auto" ? (schedule.daylight ? "light" : "dark") : mode;
    const current: SolarTheme = { ...schedule, mode, theme };
    // Check for clock, DST and time-zone changes even on a continuously visible tab.
    const delay = Math.min(5 * minute, Math.max(1, schedule.nextChange - now.getTime()));
    timer = window.setTimeout(update, delay);
    if (!previous || previous.mode !== mode || previous.theme !== theme ||
        previous.zone !== zone || previous.rise !== schedule.rise || previous.set !== schedule.set) {
      previous = current;
      onChange(current);
    }
  }
  function sync(event: StorageEvent) {
    if (event.key !== key && event.key !== null) return;
    mode = parseMode(event.newValue);
    update();
  }
  window.addEventListener("storage", sync);
  window.addEventListener("focus", update);
  window.addEventListener("pageshow", update);
  document.addEventListener("visibilitychange", update);
  update();
  return {
    select(next: ThemeMode) {
      mode = next;
      try { localStorage.setItem(key, next); } catch { /* Session only. */ }
      update();
    },
    stop() {
      window.clearTimeout(timer);
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", update);
      window.removeEventListener("pageshow", update);
      document.removeEventListener("visibilitychange", update);
    },
  };
}
