import { Cpu, Clock3, MemoryStick, Radio, Wifi, WifiOff, ArrowUpRight } from "lucide-react";
import { duration, dateTime } from "@/lib/format";
import type { Device, DeviceStatus } from "@/data/contracts";
import { Modal } from "@/components/ui/dialog";
import { ConnectionBadge } from "./device-hero";

function HealthRows({ status }: { status: DeviceStatus }) {
  const { health, connected } = status;
  const rows = [
    [Wifi, "Wi-Fi-signaali", health.rssi_dbm === null ? "–" : health.rssi_dbm + " dBm"],
    [
      Radio,
      "MQTT-yhteys",
      health.mqtt_connected == null ? "–" : health.mqtt_connected ? "Yhdistetty" : "Katkennut",
    ],
    [Clock3, "Käyntiaika", duration(health.uptime_seconds)],
    [
      MemoryStick,
      "Vapaa muisti",
      health.free_heap_bytes === null ? "–" : Math.round(health.free_heap_bytes / 1024) + " KiB",
    ],
    [Cpu, "Laiteohjelmisto", health.firmware ?? "–"],
  ] as const;
  return (
    <dl className="divide-y divide-line">
      {rows.map(([Icon, label, value]) => (
        <div
          key={label}
          className="flex items-center justify-between gap-2 py-3.5 text-sm last:pb-0"
        >
          <dt className="flex items-center gap-2.5 text-muted">
            <Icon size={17} />
            {label}
          </dt>
          <dd className="flex items-center gap-1.5 text-right font-medium wrap-anywhere">
            {connected && label === "Wi-Fi-signaali" && health.rssi_dbm !== null && (
              <span className="flex h-3 items-end gap-0.5" aria-hidden>
                {[-95, -80, -70, -60].map((v, i) => (
                  <span
                    key={v}
                    className={health.rssi_dbm! >= v ? "bg-temperature" : "bg-line"}
                    style={{ width: 3, height: 3 + i * 3, borderRadius: 1 }}
                  />
                ))}
              </span>
            )}
            {label === "MQTT-yhteys" && health.mqtt_connected && (
              <span className="size-2 rounded-full bg-temperature" />
            )}
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function HealthCard({ status, onDetails }: { status: DeviceStatus; onDetails: () => void }) {
  return (
    <section className="panel panel-pad">
      <div className="mb-1.5 flex items-center justify-between">
        <h2 className="title">Laitteen tila</h2>
        <button className="text-action" onClick={onDetails}>
          Lisätiedot <ArrowUpRight size={15} />
        </button>
      </div>
      <HealthRows status={status} />
    </section>
  );
}
export function DeviceDetails({
  device,
  status,
  onClose,
  onSimulate,
}: {
  device: Device;
  status?: DeviceStatus;
  onClose: () => void;
  onSimulate?: () => void;
}) {
  return (
    <Modal
      title={device.name}
      description={[device.location, device.model].filter(Boolean).join(" · ")}
      open
      onClose={onClose}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <ConnectionBadge connected={status?.connected} />
        <code className="max-w-full truncate text-xs text-muted" title={device.id}>
          {device.id}
        </code>
      </div>
      {status && (
        <>
          <HealthRows status={status} />
          <p className="mt-6 text-sm text-muted">
            Viimeksi nähty {status.last_seen ? dateTime(status.last_seen) : "–"}
          </p>
          {onSimulate && (
            <button className="btn mt-4 w-full" onClick={onSimulate}>
              {status.connected ? (
                <>
                  <WifiOff size={16} />
                  Simuloi yhteyskatkoa
                </>
              ) : (
                <>
                  <Wifi size={16} />
                  Palauta demoyhteys
                </>
              )}
            </button>
          )}
        </>
      )}
    </Modal>
  );
}
