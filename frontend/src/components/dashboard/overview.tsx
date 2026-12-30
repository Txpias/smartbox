import { RefreshButton } from "@/components/ui/refresh-button";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { WifiOff } from "lucide-react";
import { isDemo } from "@/data/client";
import { toggleDemoConnection } from "@/data/demo";
import type { Device } from "@/data/contracts";
import { deviceKey, useReadings, useStatus } from "@/hooks/use-smartbox";
import { clock, dateTime } from "@/lib/format";
import { Failure, Loading } from "@/components/ui/feedback";
import { DeviceHero } from "./device-hero";
import { HealthCard, DeviceDetails } from "./health";
import { MetricCard } from "./metric-card";
import { HistoryCard } from "./history-card";
import { LightCard } from "./light-card";
import { Events } from "./events";

export function Overview({
  device,
  devices,
  interval,
}: {
  device: Device;
  devices: Device[];
  interval: number | false;
}) {
  const [details, setDetails] = useState(false);
  const { id } = device;
  const cache = useQueryClient();
  const query = useStatus(id, interval);
  const hour = useReadings(id, "1 h", interval);
  const status = query.isError ? undefined : query.data;
  const latest = status?.measurement;
  const refresh = () => cache.invalidateQueries({ queryKey: deviceKey(id) });
  const outdated = latest && query.dataUpdatedAt - Date.parse(latest.timestamp) > 300000;
  const live = !!status?.connected && !outdated;
  return (
    <>
      <div className="heading">
        <h1>Yleiskuva</h1>
        <div className="flex items-center gap-3 text-xs text-muted sm:text-[13px]">
          {status && (
            <span>
              Päivitetty <span className="hidden sm:inline">klo </span>
              {clock(query.dataUpdatedAt, true)}
            </span>
          )}
          <RefreshButton />
        </div>
      </div>
      {query.isPending ? (
        <Loading />
      ) : (
        <div className="dashboard-gap grid">
          {query.isError && (
            <Failure
              message="Laitteen tilaa ei saatu. Ohjaus on pois käytöstä."
              retry={query.refetch}
            />
          )}
          {status && !live && (
            <div
              role="status"
              className="flex items-center gap-3 rounded-xl bg-gold-soft px-4 py-3 text-sm text-gold-ink"
            >
              <WifiOff size={18} />
              <span>
                {status.connected ? "Mittaus on vanhentunut." : "Laite ei ole yhteydessä."}{" "}
                {latest && "Viimeisin mittaus " + dateTime(latest.timestamp) + "."}
              </span>
            </div>
          )}
          <div className="metrics-grid">
            <DeviceHero
              device={device}
              devices={devices}
              status={status}
              onDetails={() => setDetails(true)}
            />
            {(["temperature", "humidity"] as const).map((key) => (
              <MetricCard
                key={key}
                metric={key}
                latest={latest}
                data={hour.isError ? [] : (hour.data ?? [])}
                live={live}
              />
            ))}
          </div>
          <div className="details-grid">
            <HistoryCard id={id} interval={interval} />
            <LightCard id={id} led={status?.led ?? null} connected={!!status?.connected} />
            <Events id={id} interval={interval} />
            {status && <HealthCard status={status} onDetails={() => setDetails(true)} />}
          </div>
          {details && (
            <DeviceDetails
              device={device}
              status={status}
              onClose={() => setDetails(false)}
              onSimulate={
                isDemo
                  ? () => {
                      toggleDemoConnection(id);
                      void refresh();
                    }
                  : undefined
              }
            />
          )}
        </div>
      )}
    </>
  );
}
