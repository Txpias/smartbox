import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Lightbulb,
  TriangleAlert,
  Radio,
  Settings2,
  PersonStanding,
  Search,
} from "lucide-react";
import { useEvents } from "@/hooks/use-smartbox";
import { Empty, Failure, Loading } from "@/components/ui/feedback";
import { clock, dateLabel } from "@/lib/format";
import { address } from "@/lib/navigation";

const kinds = {
  light: { label: "Valaistus", icon: Lightbulb, style: "bg-gold-soft text-gold-ink" },
  motion: { label: "Liike", icon: PersonStanding, style: "bg-sky-soft text-sky-ink" },
  connection: { label: "Yhteys", icon: Radio, style: "bg-mint text-accent" },
  system: { label: "Järjestelmä", icon: Settings2, style: "bg-soft text-muted" },
  warning: { label: "Häiriö", icon: TriangleAlert, style: "bg-danger-soft text-danger" },
} as const;

export function Events({
  id,
  interval,
  full = false,
}: {
  id: string;
  interval: number | false;
  full?: boolean;
}) {
  const [kind, setKind] = useState("all");
  const [search, setSearch] = useState("");
  const query = useEvents(id, interval);
  const items = query.data ?? [];
  const filtered = full
    ? items.filter(
        (e) =>
          (kind === "all" || e.kind === kind) &&
          e.message.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : items.slice(0, 4);
  return (
    <section className="panel panel-pad flex flex-col" aria-label="Tapahtumaloki">
      {full ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <label className="relative min-w-40 flex-1 sm:max-w-sm">
            <Search className="absolute top-3 left-3 text-muted" size={17} />
            <input
              className="field pl-10!"
              aria-label="Hae tapahtumista"
              type="search"
              placeholder="Hae tapahtumista"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <select
            aria-label="Tapahtumatyyppi"
            className="field sm:w-auto!"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <option value="all">Kaikki tapahtumat</option>
            {Object.entries(kinds).map(([key, { label }]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="title">Viime tapahtumat</h2>
          <Link href={address("events", id)} className="text-action">
            Näytä kaikki <ArrowRight size={15} />
          </Link>
        </div>
      )}
      {query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <Failure message="Tapahtumia ei saatu." retry={query.refetch} />
      ) : filtered.length === 0 ? (
        <Empty>{items.length ? "Ei hakua vastaavia tapahtumia." : "Ei vielä tapahtumia."}</Empty>
      ) : (
        <ul className="divide-y divide-line">
          {filtered.map((event) => {
            const { icon: Icon, label, style } = kinds[event.kind];
            return (
              <li key={event.id} className="flex items-center gap-3 py-3 last:pb-0">
                <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${style}`}>
                  <Icon aria-hidden size={18} />
                </span>
                <div className="min-w-0 flex-1 text-[13px] font-medium wrap-anywhere sm:text-sm">
                  {event.message}
                </div>
                <span className="hidden w-[22%] text-sm text-muted sm:block">{label}</span>
                <time
                  dateTime={event.timestamp}
                  className="text-right text-xs text-muted tabular-nums sm:text-[13px]"
                >
                  {dateLabel(event.timestamp)}{" "}
                  <span className="ml-1 inline-block">{clock(event.timestamp, true)}</span>
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
