import { z } from "zod";
import {
  deviceSchema,
  eventSchema,
  lightSchema,
  measurementSchema,
  periods,
  statusSchema,
  type SmartboxClient,
} from "./contracts";

const deviceList = z
  .object({ devices: z.array(deviceSchema) })
  .refine(({ devices }) => new Set(devices.map((d) => d.id)).size === devices.length);
const history = z.object({ device_id: z.string(), measurements: z.array(measurementSchema) });
const events = z.object({ device_id: z.string(), events: z.array(eventSchema) });
const lightResponse = z.object({ device_id: z.string(), led: lightSchema });

function forDevice<T extends { device_id: string }>(id: string, response: T): T {
  if (response.device_id !== id) throw new Error("Vastaus kuuluu toiselle laitteelle.");
  return response;
}

export function createApi(origin: string): SmartboxClient {
  const base = origin.replace(/\/+$/, "") + "/api/routes";
  async function request<T>(
    path: string,
    schema: z.ZodType<T>,
    init: RequestInit = {},
  ): Promise<T> {
    const timeout = AbortSignal.timeout(8000);
    const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
    const response = await fetch(base + path, {
      cache: "no-store",
      credentials: "include",
      ...init,
      signal,
    });
    if (!response.ok) throw new Error("Smartbox API palautti virheen " + response.status + ".");
    const parsed = schema.safeParse(await response.json());
    if (!parsed.success) throw new Error("Rajapinnan vastaus ei vastaa sovittua tietomallia.");
    return parsed.data;
  }
  return {
    async devices(signal) {
      return (await request("/devices/status", deviceList, { signal })).devices;
    },
    async status(id, signal) {
      const params = new URLSearchParams({ device_id: id });
      return forDevice(
        id,
        await request("/devices/status/device?" + params, statusSchema, { signal }),
      );
    },
    async history(id, period, signal) {
      const params = new URLSearchParams({ device_id: id, hours: String(periods[period]) });
      const data = forDevice(
        id,
        await request("/sensors/temperatures/history?" + params, history, { signal }),
      );
      return data.measurements.sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
    },
    async events(id, signal) {
      const data = forDevice(
        id,
        await request("/devices/" + encodeURIComponent(id) + "/events?limit=100", events, {
          signal,
        }),
      );
      return data.events.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
    },
    async setLight(id, led) {
      const data = await request("/devices/" + encodeURIComponent(id) + "/led", lightResponse, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lightSchema.parse(led)),
      });
      return forDevice(id, data).led;
    },
  };
}
