import type { Measurement, Metric, Period } from "@/data/contracts";
import { summary } from "./format";

export function axis(data: Measurement[], metric: Metric) {
  const stats = summary(data, metric);
  const low = stats?.min ?? 0;
  const high = stats?.max ?? 1;
  const humidity = metric === "humidity";
  const step = humidity
    ? Math.min(20, Math.max(2, Math.ceil((high - low) / 4)))
    : Math.max(0.5, Math.ceil((high - low) / 2) / 2);
  // Five equal intervals and a shared grid. Each trace uses its own unit and scale.
  const center = (low + high) / 2;
  const first = Math.round(center / step - 2.5) * step;
  const start = humidity ? Math.max(0, Math.min(first, 100 - 5 * step)) : first;
  const ticks = Array.from({ length: 6 }, (_, i) => start + step * i);
  return { domain: [start, start + 5 * step], ticks };
}

export function timeTicks(start: number, end: number, period: Period) {
  const minutes = { "1 h": 10, "24 h": 240, "7 pv": 1440, "30 pv": 7200 }[period];
  const step = minutes * 60000;
  const ticks: number[] = [];
  for (let t = Math.ceil(start / step) * step; t <= end; t += step) ticks.push(t);
  return ticks.length ? ticks : [start];
}

export function hourChange(data: Measurement[], metric: Metric) {
  const start = data[0],
    end = data.at(-1);
  if (!start || !end || start[metric] === null || end[metric] === null) return null;
  const minutes = (Date.parse(end.timestamp) - Date.parse(start.timestamp)) / 60000;
  if (minutes < 55 || minutes > 65) return null;
  return Math.round((end[metric] - start[metric]) * 10) / 10;
}
