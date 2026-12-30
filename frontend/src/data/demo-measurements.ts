import { periods, type Period, type Measurement } from "./contracts";

const hour = 3600000;
const round = (n: number) => Math.round(n * 100) / 100;

// Deterministic time series. Different views, re-fetches and browser tabs share the same curve.
export function sample(id: string, time: number): Measurement {
  const offset = [...id].reduce((value, char) => (value * 31 + char.charCodeAt(0)) % 127, 0);
  const x = time / hour + offset;
  const wave = (duration: number, shift = 0) => Math.sin((2 * Math.PI * (x + shift)) / duration);
  return {
    timestamp: new Date(time).toISOString(),
    temperature: round(
      22.2 +
        (offset % 5) * 0.2 +
        0.95 * wave(24, 4) +
        0.44 * wave(9) +
        0.22 * wave(3.9) +
        0.14 * wave(1.7) +
        0.085 * wave(0.65) +
        0.045 * wave(0.17) +
        0.035 * wave(0.072),
    ),
    humidity: round(
      43 +
        (offset % 4) +
        3.2 * wave(24, -6) +
        1.85 * wave(10.3, 1) +
        0.83 * wave(4.5) +
        0.45 * wave(1.3, 2) +
        0.23 * wave(0.55) +
        0.15 * wave(0.21) +
        0.12 * wave(0.13),
    ),
  };
}

export function series(id: string, period: Period, now: number, offlineSince: number | null) {
  const count = { "1 h": 60, "24 h": 144, "7 pv": 168, "30 pv": 180 }[period];
  const step = (periods[period] * hour) / count;
  const start = now - periods[period] * hour;
  return Array.from({ length: count + 1 }, (_, i) => start + i * step)
    .filter((time) => offlineSince === null || time <= offlineSince)
    .map((time) => sample(id, time));
}
