import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency, formatNumber, statusMeta } from "@/lib/format";
import type { PortalSnapshot, PortalStats } from "@/lib/portal-data";

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[rgba(255,158,87,0.22)] bg-[#0e0a07] px-3 py-2 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.9)]">
      <p className="mb-1 text-[11px] font-medium text-[#ffd7ae]">{label}</p>
      {payload.map((item: any) => (
        <p key={item.dataKey} className="flex items-center gap-2 text-[11px] text-[#c9b39d]">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: item.color ?? item.stroke }} />
          {item.name}:{" "}
          <span className="font-semibold tabular-nums text-[#f4e4d2]">
            {item.dataKey === "rewards" || item.dataKey === "spending"
              ? formatCurrency(item.value)
              : formatNumber(item.value)}
          </span>
        </p>
      ))}
    </div>
  );
}

export function MonthlyChart({ data }: { data: PortalStats["monthly"] }) {
  return (
    <div className="h-[248px] w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="taskBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff8a2b" stopOpacity={0.85} />
              <stop offset="100%" stopColor="#ff7a18" stopOpacity={0.18} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,158,87,0.08)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#8d7965", fontSize: 10 }}
            axisLine={{ stroke: "rgba(255,158,87,0.12)" }}
            tickLine={false}
          />
          <YAxis
            yAxisId="left"
            tick={{ fill: "#7d6a58", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fill: "#7d6a58", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value: number) => `${Math.round(value / 1000)}k`}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,158,87,0.05)" }} />
          <Bar
            yAxisId="left"
            dataKey="tasks"
            name="المهام"
            fill="url(#taskBar)"
            radius={[4, 4, 0, 0]}
            barSize={18}
            isAnimationActive={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="rewards"
            name="المكافآت"
            stroke="#ffd7a8"
            strokeWidth={2}
            dot={{ r: 3, fill: "#0c0806", stroke: "#ffd7a8", strokeWidth: 2 }}
            activeDot={{ r: 5, fill: "#ff7a18", stroke: "#ffe8d1" }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDonut({ stats }: { stats: PortalStats }) {
  const order = ["pending", "in_progress", "submitted", "approved", "rejected"] as const;
  const data = order
    .map(status => ({
      key: status,
      name: statusMeta[status].label,
      value: stats.counts[status],
      color: statusMeta[status].dot,
    }))
    .filter(item => item.value > 0);

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row">
      <div className="relative h-[168px] w-[168px] shrink-0" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.length ? data : [{ name: "لا بيانات", value: 1, color: "#241811" }]}
              dataKey="value"
              nameKey="name"
              innerRadius={54}
              outerRadius={76}
              paddingAngle={data.length > 1 ? 3 : 0}
              stroke="none"
              isAnimationActive={false}
            >
              {(data.length ? data : [{ color: "#241811" }]).map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-display text-[22px] font-extrabold leading-none text-[#fdf1e3]">
              {formatNumber(stats.totalTasks)}
            </p>
            <p className="mt-1 text-[10px] text-[#8d7965]">مهمة</p>
          </div>
        </div>
      </div>

      <ul className="w-full space-y-1.5">
        {order.map(status => (
          <li key={status} className="flex items-center justify-between gap-2 text-[11.5px]">
            <span className="flex items-center gap-2 text-[#a6907c]">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: statusMeta[status].dot }} />
              {statusMeta[status].label}
            </span>
            <span className="font-semibold tabular-nums text-[#e8d6c3]">
              {formatNumber(stats.counts[status])}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BudgetBars({ lines }: { lines: PortalSnapshot["budget"] }) {
  return (
    <div className="space-y-3.5">
      {lines.map(line => {
        const usage = line.allocated ? Math.min(100, Math.round((line.spent / line.allocated) * 100)) : 0;
        return (
          <div key={line.id}>
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[11.5px]">
              <span className="text-[#c9b39d]">{line.name}</span>
              <span className="tabular-nums text-[#8d7965]">
                {formatCurrency(line.spent)}
                <span className="mx-1 text-[#5f5044]">/</span>
                {formatCurrency(line.allocated)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[rgba(255,255,255,0.05)]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${usage}%`,
                  background:
                    usage > 85
                      ? "linear-gradient(90deg, #ff8a5c, #e2544a)"
                      : "linear-gradient(90deg, #ffb35c, #ff7a18)",
                  boxShadow: "0 0 14px rgba(255,122,24,0.35)",
                }}
              />
            </div>
            <p className="mt-1 text-[10px] text-[#6f5e4e]">{usage}% مستخدم</p>
          </div>
        );
      })}
    </div>
  );
}
