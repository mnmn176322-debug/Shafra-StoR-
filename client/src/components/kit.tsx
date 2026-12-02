import type { ReactNode } from "react";
import { ArrowDownLeft, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { priorityMeta, statusMeta } from "@/lib/format";

export function Panel({
  className,
  children,
  hover = false,
}: {
  className?: string;
  children: ReactNode;
  hover?: boolean;
}) {
  return (
    <div className={cn("panel", hover && "panel-hover", className)}>{children}</div>
  );
}

export function PanelHeader({
  title,
  subtitle,
  action,
  icon: Icon,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[rgba(255,158,87,0.09)] px-5 py-4">
      <div className="flex items-start gap-3">
        {Icon ? (
          <span className="mt-0.5 grid h-8 w-8 place-items-center rounded-lg border border-[rgba(255,158,87,0.18)] bg-[rgba(255,122,24,0.08)] text-[#ffb35c]">
            <Icon size={15} />
          </span>
        ) : null}
        <div>
          <h3 className="font-display text-[15px] font-bold text-[#f7e7d6]">{title}</h3>
          {subtitle ? <p className="mt-0.5 text-xs text-[#9c8874]">{subtitle}</p> : null}
        </div>
      </div>
      {action}
    </div>
  );
}

const toneStyles: Record<string, { text: string; border: string; bg: string }> = {
  ember: { text: "#ffb35c", border: "rgba(255,158,87,0.22)", bg: "rgba(255,122,24,0.09)" },
  blue: { text: "#9cc4ff", border: "rgba(127,179,255,0.22)", bg: "rgba(127,179,255,0.08)" },
  green: { text: "#8ee9c3", border: "rgba(79,209,165,0.22)", bg: "rgba(79,209,165,0.08)" },
  purple: { text: "#d5b3ff", border: "rgba(185,139,255,0.22)", bg: "rgba(185,139,255,0.08)" },
  red: { text: "#ff9d94", border: "rgba(226,84,74,0.24)", bg: "rgba(226,84,74,0.08)" },
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "ember",
  trend,
  className,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: LucideIcon;
  tone?: keyof typeof toneStyles;
  trend?: { value: string; positive?: boolean };
  className?: string;
}) {
  const palette = toneStyles[tone] ?? toneStyles.ember;
  return (
    <div className={cn("panel panel-hover relative overflow-hidden p-4", className)}>
      <div
        className="pointer-events-none absolute -left-10 -top-14 h-32 w-32 rounded-full blur-3xl"
        style={{ background: palette.bg }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium tracking-wide text-[#9c8874]">{label}</p>
          <p className="mt-2 font-display text-[26px] font-extrabold leading-none text-[#fdf1e3]">
            {value}
          </p>
          {hint ? <p className="mt-2 text-[11px] text-[#8d7965]">{hint}</p> : null}
        </div>
        {Icon ? (
          <span
            className="grid h-9 w-9 place-items-center rounded-lg border"
            style={{ borderColor: palette.border, background: palette.bg, color: palette.text }}
          >
            <Icon size={16} />
          </span>
        ) : null}
      </div>
      {trend ? (
        <div className="relative mt-3 flex items-center gap-1.5 text-[11px]">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5",
              trend.positive === false
                ? "bg-[rgba(226,84,74,0.10)] text-[#ff9d94]"
                : "bg-[rgba(79,209,165,0.10)] text-[#8ee9c3]"
            )}
          >
            {trend.positive === false ? <ArrowDownLeft size={11} /> : <ArrowUpRight size={11} />}
            {trend.value}
          </span>
        </div>
      ) : null}
    </div>
  );
}

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const meta = statusMeta[status] ?? statusMeta.pending;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium",
        className
      )}
      style={{ color: meta.text, background: meta.bg, borderColor: meta.border }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta.dot }} />
      {meta.label}
    </span>
  );
}

export function PriorityPill({ priority }: { priority: string }) {
  const meta = priorityMeta[priority] ?? priorityMeta.medium;
  return (
    <span
      className="inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-medium"
      style={{ color: meta.text, background: meta.bg, borderColor: meta.border }}
    >
      {meta.label}
    </span>
  );
}

export function ProgressBar({
  value,
  tone = "#ff7a18",
  className,
  showLabel = false,
}: {
  value: number;
  tone?: string;
  className?: string;
  showLabel?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[rgba(255,255,255,0.06)]">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${clamped}%`,
            background: `linear-gradient(90deg, ${tone}99, ${tone})`,
            boxShadow: `0 0 12px ${tone}55`,
          }}
        />
      </div>
      {showLabel ? (
        <span className="w-9 text-left text-[11px] tabular-nums text-[#a08b77]">{clamped}%</span>
      ) : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon: Icon,
  action,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      {Icon ? (
        <span className="grid h-11 w-11 place-items-center rounded-xl border border-[rgba(255,158,87,0.16)] bg-[rgba(255,122,24,0.06)] text-[#c99a6c]">
          <Icon size={18} />
        </span>
      ) : null}
      <div>
        <p className="font-display text-sm font-bold text-[#ead9c6]">{title}</p>
        {description ? <p className="mt-1 text-xs text-[#8d7965]">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({
  kicker,
  title,
  description,
  actions,
}: {
  kicker?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pb-2">
      <div>
        {kicker ? <p className="kicker mb-2">{kicker}</p> : null}
        <h1 className="font-display text-[26px] font-extrabold leading-tight text-[#fdf1e3] sm:text-[30px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-[#9c8874]">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Field({
  label,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="flex items-center gap-1 text-[12px] font-medium text-[#d9c3ac]">
        {label}
        {required ? <span className="text-[#ff8a5c]">*</span> : null}
      </span>
      {children}
      {hint ? <span className="block text-[11px] text-[#8d7965]">{hint}</span> : null}
    </label>
  );
}

export function MetricRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[rgba(255,158,87,0.07)] py-2.5 last:border-0">
      <span className="text-[12px] text-[#9c8874]">{label}</span>
      <span className="text-[13px] font-semibold tabular-nums" style={{ color: tone ?? "#f3e2cf" }}>
        {value}
      </span>
    </div>
  );
}
