import { RefreshButton } from "@/components/ui/refresh-button";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Cpu, Plus, Trash2 } from "lucide-react";
import { isDemo } from "@/data/client";
import type { Device } from "@/data/contracts";
import { addDemoDevice, removeDemoDevice, toggleDemoConnection } from "@/data/demo";
import { deviceKey, listKey, useStatus } from "@/hooks/use-smartbox";
import { address } from "@/lib/navigation";
import { metrics, valueLabel } from "@/lib/format";
import { Modal } from "@/components/ui/dialog";
import { Empty, Failure } from "@/components/ui/feedback";
import { ConnectionBadge } from "@/components/dashboard/device-hero";
import { DeviceDetails } from "@/components/dashboard/health";

type Props = { devices: Device[]; interval: number | false };

function DeviceItem({
  device,
  interval,
  onRemove,
}: {
  device: Device;
  interval: number | false;
  onRemove: () => void;
}) {
  const [details, setDetails] = useState(false);
  const cache = useQueryClient();
  const query = useStatus(device.id, interval);
  const status = query.isError ? undefined : query.data;
  function toggle() {
    toggleDemoConnection(device.id);
    void cache.invalidateQueries({ queryKey: deviceKey(device.id) });
  }
  return (
    <article className="panel panel-pad">
      <div className="mb-5 flex items-center justify-between gap-2">
        <span className="badge-icon bg-mint text-accent">
          <Cpu size={21} />
        </span>
        <ConnectionBadge connected={status?.connected} />
      </div>
      <h2 className="title wrap-anywhere">{device.name}</h2>
      <p className="mt-1 mb-5 text-sm wrap-anywhere text-muted">
        {[device.location, device.model].filter(Boolean).join(" · ")}
      </p>
      {query.isError ? (
        <Failure message="Laitteen tilaa ei saatu." retry={query.refetch} />
      ) : (
        <dl className="grid grid-cols-2 gap-3">
          {(["temperature", "humidity"] as const).map((metric) => (
            <div key={metric}>
              <dt className="text-xs text-muted">{metrics[metric].title}</dt>
              <dd className="mt-1 text-xl font-semibold">
                {valueLabel(status?.measurement?.[metric])} {metrics[metric].unit}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
        <Link href={address("overview", device.id)} className="text-action">
          Avaa laite <ArrowRight size={16} />
        </Link>
        <div className="flex items-center gap-1">
          <button className="btn" onClick={() => setDetails(true)}>
            Tiedot
          </button>
          {isDemo && (
            <button
              className="icon-btn hover:text-danger!"
              aria-label={"Poista " + device.name}
              onClick={onRemove}
            >
              <Trash2 size={17} />
            </button>
          )}
        </div>
      </div>
      {details && (
        <DeviceDetails
          device={device}
          status={status}
          onClose={() => setDetails(false)}
          onSimulate={isDemo ? toggle : undefined}
        />
      )}
    </article>
  );
}

export function DeviceList({ devices, interval }: Props) {
  const [creating, setCreating] = useState(false);
  const [removing, setRemoving] = useState<Device | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();
  const cache = useQueryClient();
  function create(form: FormData) {
    const name = String(form.get("name") ?? "").trim();
    const location = String(form.get("location") ?? "").trim();
    if (!name || devices.some((d) => d.name.toLowerCase() === name.toLowerCase())) {
      setError("Anna uusi, yksilöllinen nimi.");
      return;
    }
    const id = addDemoDevice(name, location);
    setCreating(false);
    void cache
      .invalidateQueries({ queryKey: listKey })
      .then(() => router.push(address("overview", id)));
  }
  function remove() {
    if (!removing) return;
    removeDemoDevice(removing.id);
    cache.removeQueries({ queryKey: deviceKey(removing.id) });
    void cache.invalidateQueries({ queryKey: listKey });
    setRemoving(null);
    router.replace(address("devices"));
  }
  return (
    <>
      <div className="heading">
        <h1>Laitteet</h1>
        <div className="flex items-center gap-2">
          <RefreshButton />
          {isDemo && (
            <button
              className="btn primary"
              onClick={() => {
                setCreating(true);
                setError("");
              }}
            >
              <Plus size={17} />
              Lisää demolaite
            </button>
          )}
        </div>
      </div>
      {devices.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {devices.map((device) => (
            <DeviceItem
              key={device.id}
              device={device}
              interval={interval}
              onRemove={() => setRemoving(device)}
            />
          ))}
        </div>
      ) : (
        <div className="panel">
          <Empty>
            {isDemo ? "Lisää ensimmäinen demolaite." : "Rajapinta ei palauttanut laitteita."}
          </Empty>
        </div>
      )}
      <Modal
        title="Lisää demolaite"
        open={creating}
        onClose={() => setCreating(false)}
        description="Luo uusi simuloitu ESP32-C3 tähän selaimeen."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            create(new FormData(e.currentTarget));
          }}
          className="grid gap-4"
        >
          <label className="grid gap-1.5 text-sm font-medium">
            Laitteen nimi
            <input
              className="field"
              placeholder="Smartbox 02"
              required
              maxLength={45}
              name="name"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Sijainti
            <input className="field" placeholder="Olohuone" maxLength={45} name="location" />
          </label>
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <button className="btn primary" type="submit">
            Lisää ja avaa
          </button>
        </form>
      </Modal>
      <Modal
        title="Poista demolaite?"
        open={!!removing}
        onClose={() => setRemoving(null)}
        description={
          "Laite ”" + removing?.name + "” ja sen selaimeen tallennetut tapahtumat poistetaan."
        }
      >
        <div className="flex justify-end gap-3">
          <button className="btn" onClick={() => setRemoving(null)}>
            Peruuta
          </button>
          <button className="btn bg-red-700! text-white! hover:bg-red-800!" onClick={remove}>
            Poista laite
          </button>
        </div>
      </Modal>
    </>
  );
}
