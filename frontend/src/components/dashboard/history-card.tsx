import { useState } from "react";
import { Download, ChartNoAxesColumn } from "lucide-react";
import { periods, type Metric, type Period } from "@/data/contracts";
import { metrics, saveCsv, summary, valueLabel } from "@/lib/format";
import { useReadings } from "@/hooks/use-smartbox";
import { Empty, Failure, Loading } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/dialog";
import { MeasurementChart } from "./measurement-chart";

const series: Metric[] = ["temperature", "humidity"];
export function HistoryCard({ id, interval }: { id: string; interval: number | false }) {
  const [period, setPeriod] = useState<Period>("24 h");
  const [single, setSingle] = useState<Metric | null>(null);
  const [stats, setStats] = useState(false);
  const query = useReadings(id, period, interval);
  const data = query.isError ? [] : (query.data ?? []);
  const available = series.filter((key) => data.some((row) => row[key] !== null));
  const visible = single && available.includes(single) ? [single] : available;
  function toggle(metric: Metric) {
    // Keep at least one series visible.
    if (!visible.includes(metric)) setSingle(null);
    else setSingle(series.find((key) => key !== metric) ?? null);
  }
  return (
    <section className="panel panel-pad history-card flex flex-col" aria-label="Mittaushistoria">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="title">Mittaushistoria</h2>
        <div className="segments flex" role="group" aria-label="Aikaväli">
          {(Object.keys(periods) as Period[]).map((p) => (
            <button key={p} aria-pressed={period === p} onClick={() => setPeriod(p)}>
              {p}
            </button>
          ))}
        </div>
      </div>
      <div className="my-4 flex flex-wrap items-center justify-between gap-1">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {series.map((m) => (
            <button
              key={m}
              className="legend"
              aria-pressed={visible.includes(m)}
              disabled={available.length < 2}
              onClick={() => toggle(m)}
            >
              <span className="size-2.5 rounded-full" style={{ background: metrics[m].color }} />
              {metrics[m].title}
            </button>
          ))}
        </div>
        <div className="flex items-center">
          <button
            className="icon-btn compact"
            aria-label="Näytä tilastot"
            title="Näytä tilastot"
            disabled={!available.length}
            onClick={() => setStats(true)}
          >
            <ChartNoAxesColumn size={18} />
          </button>
          <button
            className="icon-btn compact"
            aria-label="Lataa mittaukset CSV-tiedostona"
            title="Lataa CSV"
            disabled={!available.length}
            onClick={() => saveCsv(data, `smartbox-${id}-${periods[period]}h.csv`)}
          >
            <Download size={17} />
          </button>
        </div>
      </div>
      {query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <Failure message="Mittauksia ei saatu." retry={query.refetch} />
      ) : visible.length ? (
        <MeasurementChart data={data} period={period} visible={visible} />
      ) : (
        <Empty>Ei mittauksia tällä aikavälillä.</Empty>
      )}
      <Modal
        title="Mittaustilastot"
        open={stats}
        onClose={() => setStats(false)}
        description={`${period} · ${data.length} mittauspistettä`}
      >
        {series.map((key) => {
          const values = summary(data, key);
          return (
            <section key={key} className="mt-4 rounded-xl bg-soft p-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: metrics[key].color }}
                />
                {metrics[key].title}
              </h3>
              <dl className="mt-4 grid grid-cols-3 gap-1">
                {[
                  ["Pienin", values?.min],
                  ["Keskiarvo", values?.mean],
                  ["Suurin", values?.max],
                ].map(([label, n]) => (
                  <div key={label}>
                    <dt className="text-xs text-muted">{label}</dt>
                    <dd className="mt-1 font-semibold">
                      {valueLabel(typeof n === "number" ? n : null)} {metrics[key].unit}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </Modal>
    </section>
  );
}
