import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Measurement, Metric, Period } from "@/data/contracts";
import { axis, timeTicks } from "@/lib/chart";
import { axisLabel, dateTime, metrics, valueLabel } from "@/lib/format";

type Props = { data: Measurement[]; period: Period; visible: Metric[] };
export function MeasurementChart({ data, period, visible }: Props) {
  const uid = useId().replaceAll(":", "");
  const points = data.map((m) => ({ ...m, time: Date.parse(m.timestamp) }));
  const start = points[0]?.time ?? 0,
    end = points.at(-1)?.time ?? start;
  const tick = { fontSize: 12, fill: "var(--muted)" };
  return (
    <div
      className="chart-area"
      role="group"
      aria-label="Mittaushistoria. Voit tarkastella arvoja kuvaajan päällä nuolinäppäimillä."
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 640, height: 225 }}
      >
        <AreaChart data={points} margin={{ top: 10, right: 4, bottom: 0, left: 2 }}>
          <defs>
            {visible.map((metric) => (
              <linearGradient key={metric} id={uid + metric} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={metrics[metric].color} stopOpacity=".14" />
                <stop offset="100%" stopColor={metrics[metric].color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 4" />
          <XAxis
            dataKey="time"
            type="number"
            domain={start === end ? [start - 60000, end + 60000] : [start, end]}
            ticks={timeTicks(start, end, period)}
            minTickGap={14}
            tickMargin={12}
            height={34}
            axisLine={false}
            tickLine={false}
            tick={tick}
            tickFormatter={(t: number) => axisLabel(t, period)}
          />
          {visible.map((metric, i) => (
            <YAxis
              key={metric}
              yAxisId={metric}
              orientation={i === 0 ? "left" : "right"}
              width={46}
              {...axis(data, metric)}
              tick={tick}
              axisLine={false}
              tickLine={false}
              interval={0}
              tickFormatter={(v: number) => String(v).replace(".", ",") + metrics[metric].unit}
            />
          ))}
          <Tooltip
            cursor={{ stroke: "var(--muted)", strokeDasharray: "4 4" }}
            isAnimationActive={false}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className="rounded-xl border border-line bg-panel p-3 text-xs shadow-lg">
                  <strong>{dateTime(Number(label))}</strong>
                  {visible.map((m) => {
                    const value = payload.find((entry) => entry.dataKey === m)?.value;
                    return (
                      <div key={m} className="mt-1.5 flex items-center justify-between gap-5">
                        <span className="flex items-center gap-1.5">
                          <span
                            className="size-2 rounded-full"
                            style={{ background: metrics[m].color }}
                          />
                          {metrics[m].title}
                        </span>
                        <b>
                          {valueLabel(typeof value === "number" ? value : null)} {metrics[m].unit}
                        </b>
                      </div>
                    );
                  })}
                </div>
              ) : null
            }
          />
          {visible.map((metric) => (
            <Area
              dataKey={metric}
              key={metric}
              yAxisId={metric}
              type="monotone"
              stroke={metrics[metric].color}
              strokeWidth={2.4}
              fill={`url(#${uid + metric})`}
              isAnimationActive={false}
              dot={data.length < 3 ? { r: 4 } : false}
              activeDot={{ r: 5, stroke: "var(--panel)", strokeWidth: 2 }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
