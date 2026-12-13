import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDay } from "@/lib/formatters/date";

type Point = { date: string; value: number };

/** One series per chart (no dual axes): bars per day, hover for the exact number. */
export function DailyBars(props: {
  title: string;
  subtitle: string;
  data: Point[];
  color: string;
  unit: string;
}) {
  const total = props.data.reduce((a, p) => a + p.value, 0);
  return (
    <section className="rounded-xl border bg-card p-5">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h2 className="font-sans text-sm font-semibold tracking-normal">{props.title}</h2>
          <p className="text-xs text-muted-foreground">{props.subtitle}</p>
        </div>
        <span className="text-2xl font-bold tabular-nums">{total}</span>
      </div>
      <div className="mt-4 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={props.data} margin={{ top: 4, right: 0, bottom: 0, left: -24 }} barCategoryGap={3}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDay}
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: "var(--muted)" }}
              content={({ active, payload }) => {
                const p = payload?.[0]?.payload as Point | undefined;
                if (!active || !p) return null;
                return (
                  <div className="rounded-md border bg-popover px-3 py-2 text-xs shadow-md">
                    <p className="font-semibold">{formatDay(p.date)}</p>
                    <p className="text-muted-foreground">
                      {p.value} {props.unit}
                    </p>
                  </div>
                );
              }}
            />
            <Bar dataKey="value" fill={props.color} radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
