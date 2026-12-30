import { ArrowUpRight, MapPin } from "lucide-react";
import { DevicePicker } from "./device-picker";
import { DeviceRender } from "./device-render";
import type { Device, DeviceStatus } from "@/data/contracts";

export function ConnectionBadge({ connected }: { connected?: boolean }) {
  return (
    <span
      className="connection"
      data-state={connected == null ? "unknown" : connected ? "online" : "offline"}
    >
      <span aria-hidden />
      {connected == null ? "Ei tietoa" : connected ? "Yhdistetty" : "Ei yhteyttä"}
    </span>
  );
}
export function DeviceHero({
  device,
  devices,
  status,
  onDetails,
}: {
  device: Device;
  devices: Device[];
  status?: DeviceStatus;
  onDetails: () => void;
}) {
  return (
    <section className="hero-card" aria-label="Valittu laite">
      <div className="hero-grid" aria-hidden />
      <DeviceRender
        connected={status?.connected ?? false}
        led={status?.led}
        temperature={status?.measurement?.temperature}
      />
      <div className="relative flex h-full w-[56%] flex-col items-start">
        <ConnectionBadge connected={status?.connected} />
        <h2 className="mt-4 max-w-full">
          <DevicePicker device={device} devices={devices} hero />
        </h2>
        <div className="mt-1 flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-emerald-50/80">
          {device.location && (
            <>
              <span className="inline-flex max-w-full items-center gap-1">
                <MapPin size={14} />
                <span className="truncate">{device.location}</span>
              </span>
              <span aria-hidden>·</span>
            </>
          )}
          <span className="truncate">{device.model}</span>
        </div>
        <button
          onClick={onDetails}
          className="mt-auto flex items-center gap-2 pt-5 text-[13px] font-medium text-white hover:underline hover:underline-offset-4"
        >
          Laitteen tiedot <ArrowUpRight size={16} />
        </button>
      </div>
    </section>
  );
}
