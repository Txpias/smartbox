import { z } from "zod";

export const periods = { "1 h": 1, "24 h": 24, "7 pv": 168, "30 pv": 720 } as const;
export type Period = keyof typeof periods;
export type Metric = "temperature" | "humidity";

const id = z.string().regex(/^[A-Za-z0-9_-]+$/);
const timestamp = z.iso.datetime({ offset: true });
export const deviceSchema = z.object({
  id,
  name: z.string().trim().min(1),
  location: z.string().nullable(),
  model: z.string(),
});
export const measurementSchema = z.object({
  timestamp,
  temperature: z.number().nullable(),
  humidity: z.number().min(0).max(100).nullable(),
});
export const lightSchema = z.object({
  enabled: z.boolean(),
  brightness: z.int().min(0).max(100),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
});
export const statusSchema = z.object({
  device_id: id,
  connected: z.boolean(),
  last_seen: timestamp.nullable(),
  measurement: measurementSchema.nullable(),
  led: lightSchema.nullable(),
  health: z.object({
    mqtt_connected: z.boolean().nullable(),
    rssi_dbm: z.number().nullable(),
    free_heap_bytes: z.number().nonnegative().nullable(),
    uptime_seconds: z.number().nonnegative().nullable(),
    firmware: z.string().nullable(),
  }),
});
export const eventSchema = z.object({
  id: z.string(),
  timestamp,
  kind: z.enum(["connection", "light", "motion", "system", "warning"]),
  message: z.string(),
});

export type Device = z.infer<typeof deviceSchema>;
export type Measurement = z.infer<typeof measurementSchema>;
export type Light = z.infer<typeof lightSchema>;
export type DeviceStatus = z.infer<typeof statusSchema>;
export type DeviceEvent = z.infer<typeof eventSchema>;

// Keep device IDs explicit at the boundary, including writes made while the user changes views.
export interface SmartboxClient {
  devices(signal?: AbortSignal): Promise<Device[]>;
  status(id: string, signal?: AbortSignal): Promise<DeviceStatus>;
  history(id: string, period: Period, signal?: AbortSignal): Promise<Measurement[]>;
  events(id: string, signal?: AbortSignal): Promise<DeviceEvent[]>;
  setLight(id: string, led: Light): Promise<Light>;
}
