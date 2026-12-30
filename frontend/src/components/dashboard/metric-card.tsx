import { ArrowDownRight, ArrowUpRight, Droplets, Minus, Thermometer } from "lucide-react";
import { useId } from "react";
import { Area, AreaChart, ResponsiveContainer, YAxis } from "recharts";
import type { Measurement, Metric } from "@/data/contracts";
import { metrics, valueLabel } from "@/lib/format";
import { hourChange } from "@/lib/chart";

type Props = { metric: Metric; latest?: Measurement | null; data: Measurement[]; live: boolean };

function Sparkline({ data, metric }: Pick<Props, "metric" | "data">) {
  const id = useId().replaceAll(":", "");
  const { color } = metrics[metric];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%]">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 260, height: 68 }}>
        <AreaChart
          data={data}
          margin={{ top: 5, bottom: 0, right: 0, left: 0 }}
          accessibilityLayer={false}
        >
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity=".23" />
              <stop offset="1" stopColor={color} stopOpacity=".025" />
            </linearGradient>
          </defs>
          <YAxis hide domain={["dataMin - 0.1", "dataMax + 0.05"]} />
          <Area
            dataKey={metric}
            type="monotone"
            strokeWidth={2.25}
            stroke={color}
            fill={`url(#${id})`}
            isAnimationActive={false}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
export function MetricCard({ metric, latest, data, live }: Props) {
  const temperature = metric === "temperature";
  const Icon = temperature ? Thermometer : Droplets;
  const { title, unit } = metrics[metric];
  const value = latest?.[metric];
  const diff = hourChange(data, metric);
  const Arrow = diff === 0 ? Minus : diff !== null && diff > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <section className="panel metric-card">
      <h2 className="metric-title flex items-center font-medium text-secondary">
        <span
          className={
            temperature ? "badge-icon bg-mint text-accent" : "badge-icon bg-sky-soft text-sky-ink"
          }
        >
          <Icon size={21} />
        </span>
        {title}
      </h2>
      <div className="metric-number">
        {valueLabel(value)} <span>{unit}</span>
      </div>
      {!live || value == null ? (
        <p className="text-xs text-muted">{value == null ? "Ei mittausta" : "Viimeisin mittaus"}</p>
      ) : (
        diff !== null && (
          <div className="trend" aria-label="Muutos tunnissa">
            <span className={temperature ? "text-accent" : "text-sky-ink"}>
              <Arrow size={15} />
              {diff > 0 ? "+" : ""}
              {valueLabel(diff)} {temperature ? "°C" : "%-yks."}
            </span>
            <span className="text-muted">/ 1 h</span>
          </div>
        )
      )}
      {data.some((row) => row[metric] !== null) && data.length > 1 && (
        <Sparkline data={data} metric={metric} />
      )}
    </section>
  );
}
