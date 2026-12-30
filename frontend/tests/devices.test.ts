import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addDemoDevice,
  demoClient,
  removeDemoDevice,
  toggleDemoConnection,
} from "../src/data/demo";
import { createApi } from "../src/data/fastapi";
import { lightSchema, statusSchema, type Light } from "../src/data/contracts";

const led: Light = { enabled: true, brightness: 45, color: "#cceeff" };
const api = createApi("https://smartbox.test/");

test("Demo writes, events and connection status are isolated by device ID", async (t) => {
  const store = new Map<string, string>();
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else Reflect.deleteProperty(globalThis, "localStorage");
  });
  const [one] = await demoClient.devices();
  assert.ok(one);
  const second = addDemoDevice("Smartbox 02", "Keittiö");
  const before = await demoClient.events(one.id);
  await demoClient.setLight(second, led);
  const status = await demoClient.status(second);
  assert.deepEqual(statusSchema.parse(status).led, led);
  assert.notDeepEqual((await demoClient.status(one.id)).led, led);
  assert.deepEqual(await demoClient.events(one.id), before);
  assert.equal((await demoClient.events(second))[0]?.kind, "light");
  toggleDemoConnection(second);
  await assert.rejects(
    demoClient.setLight(second, { ...led, enabled: false }),
    /ei ole yhteydessä/,
  );
  assert.equal((await demoClient.status(one.id)).connected, true);
  assert.equal((await demoClient.status(second)).connected, false);
  toggleDemoConnection(second);
  assert.equal((await demoClient.status(second)).connected, true);
  removeDemoDevice(second);
  await assert.rejects(demoClient.status(second), /ei löydy/);
  assert.deepEqual(await demoClient.devices(), [one]);
});

test("A placeholder response never becomes a working demo or an empty device list", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ message: "Get all devices status endpoint" }),
  );
  await assert.rejects(api.devices(), /tietomallia/);
});

test("Duplicate device IDs are rejected to prevent a shared cache entry", async (t) => {
  const device = { id: "esp-01", name: "Box", model: "ESP32-C3", location: null };
  t.mock.method(globalThis, "fetch", async () => Response.json({ devices: [device, device] }));
  await assert.rejects(api.devices(), /tietomallia/);
});

test("Command validation happens before fetch and only a matching acknowledgement is accepted", async (t) => {
  assert.equal(lightSchema.safeParse({ ...led, color: "blue" }).success, false);
  const mock = t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "https://smartbox.test/api/routes/devices/esp-01/led");
    assert.equal(init.method, "PUT");
    assert.deepEqual(JSON.parse(String(init.body)), led);
    return Response.json({ device_id: "esp-02", led });
  });
  await assert.rejects(api.setLight("esp-01", { ...led, brightness: 101 }));
  assert.equal(mock.mock.callCount(), 0);
  await assert.rejects(api.setLight("esp-01", led), /toiselle laitteelle/);
  assert.equal(mock.mock.callCount(), 1);
});

test("The adapter requests the right device and window, then sorts samples chronologically", async (t) => {
  const newer = { timestamp: "2026-10-25T03:30:00+02:00", temperature: 0, humidity: null };
  const older = { ...newer, timestamp: "2026-10-25T03:30:00+03:00" };
  t.mock.method(globalThis, "fetch", async (url: string) => {
    assert.equal(
      url,
      "https://smartbox.test/api/routes/sensors/temperatures/history?device_id=esp-01&hours=168",
    );
    return Response.json({ device_id: "esp-01", measurements: [newer, older] });
  });
  assert.deepEqual(await api.history("esp-01", "7 pv"), [older, newer]);
});

test("HTTP errors propagate to the UI", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
  await assert.rejects(api.events("esp-01"), /503/);
});
