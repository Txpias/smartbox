import assert from "node:assert/strict";
import { test } from "node:test";
import { periods, type Period, type Measurement } from "../src/data/contracts";
import { sample, series } from "../src/data/demo-measurements";
import { axis, hourChange, timeTicks } from "../src/lib/chart";
import { measurementsCsv, summary, valueLabel } from "../src/lib/format";

const now = Date.parse("2026-12-30T00:00:00Z");
const first: Measurement = {
  timestamp: "2026-12-30T01:00:00+02:00",
  temperature: 0,
  humidity: null,
};
const last: Measurement = {
  timestamp: "2026-12-30T02:00:00+02:00",
  temperature: 1.75,
  humidity: 43,
};

test("All demo periods finish at the same live value and span the requested window", () => {
  for (const period of Object.keys(periods) as Period[]) {
    const points = series("a", period, now, null);
    assert.deepEqual(points.at(-1), sample("a", now));
    assert.equal(points[0]?.timestamp, new Date(now - periods[period] * 3600000).toISOString());
  }
  assert.notDeepEqual(sample("a", now), sample("b", now));
});

test("History stops when the demo device disconnects", () => {
  const offlineAt = now - 20 * 60000;
  assert.equal(
    series("a", "1 h", now, offlineAt).at(-1)?.timestamp,
    new Date(offlineAt).toISOString(),
  );
  assert.deepEqual(series("a", "1 h", now, now - 7200000), []);
});

test("Statistics include zero but skip missing values", () => {
  assert.deepEqual(summary([first, last], "temperature"), { min: 0, max: 1.75, mean: 0.875 });
  assert.deepEqual(summary([first, last], "humidity"), { min: 43, max: 43, mean: 43 });
  assert.equal(summary([first], "humidity"), null);
  assert.equal(valueLabel(0), "0,0");
  assert.equal(valueLabel(null), "–");
});

test("Trends require an hour of data for the selected metric", () => {
  assert.equal(hourChange([first, last], "temperature"), 1.8);
  assert.equal(hourChange([first, last], "humidity"), null);
  assert.equal(hourChange([last], "temperature"), null);
  assert.equal(
    hourChange([first, { ...last, timestamp: "2026-12-30T01:15:00+02:00" }], "temperature"),
    null,
  );
});

test("Both chart scales include their extrema, even for flat or negative values", () => {
  for (const [low, high] of [
    [-23.1, -19.8],
    [0, 0],
    [0, 100],
    [95, 99.9],
    [40.1, 50.2],
  ] as const) {
    const key = low < 0 ? "temperature" : "humidity";
    const { ticks } = axis(
      [
        { ...first, [key]: low },
        { ...last, [key]: high },
      ],
      key,
    );
    assert.equal(ticks.length, 6);
    assert.ok(Math.min(...ticks) <= low && Math.max(...ticks) >= high);
    if (key === "humidity") assert.ok(ticks.every((n) => n >= 0 && n <= 100));
  }
  assert.deepEqual(timeTicks(now + 123, now + 123, "24 h"), [now + 123]);
});

test("CSV uses UTC, decimal points and empty fields for missing sensor values", () => {
  assert.equal(
    measurementsCsv([first, last]),
    "timestamp_utc,temperature_c,humidity_pct\r\n2026-12-29T23:00:00.000Z,0,\r\n2026-12-30T00:00:00.000Z,1.75,43",
  );
});
