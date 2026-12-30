import type { Measurement, Metric, Period } from "@/data/contracts";

const decimal = new Intl.NumberFormat("fi-FI", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const formatTime = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("fi-FI", { timeZone: "Europe/Helsinki", ...options });
const hhmm = formatTime({ hour: "2-digit", minute: "2-digit" });
const fullTime = formatTime({ hour: "2-digit", minute: "2-digit", second: "2-digit" });
const shortDay = formatTime({ day: "numeric", month: "numeric" });

export const valueLabel = (n: number | null | undefined) => (n == null ? "–" : decimal.format(n));
export const clock = (timestamp: string | number, seconds = false) =>
  (seconds ? fullTime : hhmm).format(new Date(timestamp)).replaceAll(".", ":");
export const dateLabel = (timestamp: string | number) => shortDay.format(new Date(timestamp));
export const dateTime = (timestamp: string | number) =>
  dateLabel(timestamp) + " klo " + clock(timestamp);
export const axisLabel = (time: number, period: Period) =>
  period === "7 pv" || period === "30 pv" ? dateLabel(time) : clock(time);

export function duration(seconds: number | null) {
  if (seconds === null) return "–";
  const d = Math.floor(seconds / 86400),
    h = Math.floor(seconds / 3600) % 24,
    m = Math.floor(seconds / 60) % 60;
  if (d) return `${d} pv ${h} h ${m} min`;
  return h ? `${h} h ${m} min` : `${m} min`;
}
export function summary(data: Measurement[], metric: Metric) {
  const values = data.map((m) => m[metric]).filter((n) => n !== null);
  if (!values.length) return null;
  let min = Infinity,
    max = -Infinity,
    total = 0;
  for (const n of values) {
    min = Math.min(min, n);
    max = Math.max(max, n);
    total += n;
  }
  return { min, max, mean: total / values.length };
}

export const metrics = {
  temperature: { title: "Lämpötila", unit: "°C", color: "var(--temperature)" },
  humidity: { title: "Ilmankosteus", unit: "%", color: "var(--humidity)" },
} as const;

// Use UTC in the export so repeated local hours during the autumn DST change stay distinct.
export function measurementsCsv(data: Measurement[]) {
  return [
    "timestamp_utc,temperature_c,humidity_pct",
    ...data.map((row) =>
      [new Date(row.timestamp).toISOString(), row.temperature ?? "", row.humidity ?? ""].join(","),
    ),
  ].join("\r\n");
}

export function saveCsv(data: Measurement[], filename: string) {
  const url = URL.createObjectURL(
    new Blob([measurementsCsv(data)], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
