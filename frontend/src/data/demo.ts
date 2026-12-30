import { readSetting, saveSetting } from "../lib/storage";
import { z } from "zod";
import {
  deviceSchema,
  lightSchema,
  eventSchema,
  type DeviceEvent,
  type SmartboxClient,
} from "./contracts";
import { sample, series } from "./demo-measurements";

const recordSchema = z.object({
  device: deviceSchema,
  led: lightSchema,
  started: z.number(),
  offlineSince: z.number().nullable(),
  events: z.array(eventSchema),
});
type DemoRecord = z.infer<typeof recordSchema>;
const storageKey = "smartbox.demo.v1";
const defaults = { enabled: true, brightness: 70, color: "#13dba2" };

function makeDevice(id: string, name: string, location: string, started: number): DemoRecord {
  return {
    device: { id, name, location, model: "ESP32-C3" },
    led: { ...defaults },
    started,
    offlineSince: null,
    events: [
      {
        id: "start",
        kind: "connection",
        message: "Laite yhdistyi verkkoon",
        timestamp: new Date(started).toISOString(),
      },
    ],
  };
}

function initialData(now: number) {
  const device = makeDevice("smartbox-01", "Smartbox 01", "Työhuone", now - 3.18 * 86400000);
  const log: [number, DeviceEvent["kind"], string][] = [
    [2, "motion", "Liikettä havaittu"],
    [16, "light", "LED-valo sytytetty"],
    [28, "system", "Mittausväli päivitetty"],
    [73, "connection", "MQTT-yhteys muodostettu"],
    [74, "warning", "MQTT-yhteys katkesi"],
    [131, "light", "LED-valo sammutettu"],
    [150, "motion", "Liikettä havaittu"],
  ];
  device.events.unshift(
    ...log.map(([minutes, kind, message]) => ({
      id: String(minutes),
      kind,
      message,
      timestamp: new Date(now - minutes * 60000).toISOString(),
    })),
  );
  return [device];
}

// No browser state is read during server rendering. Demo mutations never use the network.
function read() {
  const raw = readSetting(storageKey);
  if (raw !== null) {
    try {
      return z.array(recordSchema).parse(JSON.parse(raw));
    } catch {
      throw new Error(
        "Demodata on vioittunut. Nollaa selaimen smartbox.demo.v1-tieto ja yritä uudelleen.",
      );
    }
  }
  const records = initialData(Date.now());
  save(records);
  return records;
}
function save(records: DemoRecord[]) {
  saveSetting(storageKey, JSON.stringify(records));
}
function get(id: string, records = read()) {
  const entry = records.find((item) => item.device.id === id);
  if (!entry) throw new Error("Demolaitetta ei löydy.");
  return entry;
}
// Local demo IDs only. randomUUID requires HTTPS, which a LAN dev server might lack.
function demoId() {
  return (
    globalThis.crypto?.randomUUID?.() ?? `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}
function log(entry: DemoRecord, kind: DeviceEvent["kind"], message: string) {
  entry.events.unshift({ id: demoId(), timestamp: new Date().toISOString(), kind, message });
  entry.events = entry.events.slice(0, 100);
}

export function addDemoDevice(name: string, location: string) {
  const records = read();
  const id = demoId();
  records.push(makeDevice(id, name, location, Date.now()));
  save(records);
  return id;
}
export function removeDemoDevice(id: string) {
  save(read().filter((item) => item.device.id !== id));
}
export function toggleDemoConnection(id: string) {
  const records = read();
  const entry = get(id, records);
  const disconnect = entry.offlineSince === null;
  entry.offlineSince = disconnect ? Date.now() : null;
  log(
    entry,
    disconnect ? "warning" : "connection",
    disconnect ? "Yhteys katkesi" : "Laite yhdistyi verkkoon",
  );
  save(records);
}

export const demoClient: SmartboxClient = {
  async devices() {
    return read().map(({ device }) => device);
  },
  async status(id) {
    const { led, started, offlineSince } = get(id);
    const time = offlineSince ?? Date.now();
    const connected = offlineSince === null;
    return {
      device_id: id,
      connected,
      led,
      last_seen: new Date(time).toISOString(),
      measurement: sample(id, time),
      health: {
        mqtt_connected: connected,
        rssi_dbm: connected ? -53 + Math.round(3 * Math.sin(time / 140000)) : null,
        free_heap_bytes: connected ? 174080 : null,
        uptime_seconds: connected ? Math.floor((time - started) / 1000) : null,
        firmware: "1.2.0",
      },
    };
  },
  async history(id, period) {
    return series(id, period, Date.now(), get(id).offlineSince);
  },
  async events(id) {
    return get(id).events;
  },
  async setLight(id, led) {
    const records = read();
    const entry = get(id, records);
    if (entry.offlineSince !== null) throw new Error("Laite ei ole yhteydessä.");
    const prev = entry.led;
    entry.led = lightSchema.parse(led);
    const message =
      prev.enabled !== led.enabled
        ? led.enabled
          ? "LED-valo sytytetty"
          : "LED-valo sammutettu"
        : prev.brightness !== led.brightness
          ? "Kirkkaus säädetty arvoon " + led.brightness + " %"
          : "LED-valon väri vaihdettu";
    log(entry, "light", message);
    save(records);
    return entry.led;
  },
};
