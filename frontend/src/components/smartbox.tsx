"use client";

import { RefreshButton } from "./ui/refresh-button";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Header } from "./layout/header";
import { DeviceList } from "./devices/device-list";
import { DevicePicker } from "./dashboard/device-picker";
import { Events } from "./dashboard/events";
import { Overview } from "./dashboard/overview";
import { Failure, Loading } from "./ui/feedback";
import { useDevices } from "@/hooks/use-smartbox";
import { useIntervalSetting } from "@/hooks/use-preferences";
import { address, type View } from "@/lib/navigation";

export function Smartbox() {
  const params = useSearchParams();
  const interval = useIntervalSetting() || false;
  const query = useDevices(interval);
  const devices = query.data ?? [];
  const router = useRouter();
  const selected = params.get("device");
  const device = selected === null ? devices[0] : devices.find((d) => d.id === selected);
  const page = params.get("view");
  const view: View =
    page === "devices" || (!device && query.isSuccess)
      ? "devices"
      : page === "events"
        ? "events"
        : "overview";
  // Pin the default choice so a reordered API response cannot switch the controls.
  useEffect(() => {
    if (!selected && device && view !== "devices")
      router.replace(address(view, device.id), { scroll: false });
  }, [device, selected, view, router]);
  return (
    <>
      <a className="sr-only focus:not-sr-only" href="#content">
        Siirry sisältöön
      </a>
      <Header view={view} id={device?.id} />
      <main id="content" className="shell pb-10">
        {query.isPending ? (
          <Loading label="Haetaan laitteita" />
        ) : query.isError ? (
          <div className="mt-8">
            <Failure
              retry={query.refetch}
              message={
                query.error.message === "Failed to fetch"
                  ? "Smartbox API ei vastaa. Tarkista osoite ja CORS-asetukset."
                  : query.error.message
              }
            />
          </div>
        ) : view === "devices" || !device ? (
          <>
            {!device && selected !== null && (
              <p role="status" className="mt-6 text-sm text-muted">
                Valittua laitetta ei löydy. Valitse laite listalta.
              </p>
            )}
            <DeviceList devices={devices} interval={interval} />
          </>
        ) : view === "events" ? (
          <>
            <div className="heading">
              <h1>Tapahtumat</h1>
              <div className="flex min-w-0 items-center gap-2">
                <div className="min-w-0">
                  <DevicePicker device={device} devices={devices} view="events" />
                </div>
                <RefreshButton />
              </div>
            </div>
            <Events key={device.id} id={device.id} interval={interval} full />
          </>
        ) : (
          <Overview key={device.id} device={device} devices={devices} interval={interval} />
        )}
      </main>
    </>
  );
}
