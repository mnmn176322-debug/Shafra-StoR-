import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowLeftRight,
  BarChart3,
  ClipboardList,
  FileText,
  Landmark,
  ShieldCheck,
  Radio,
  Settings,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MinistryEmblem, SectorEmblem, Wordmark } from "./Brand";

type Portal = "ministry" | "sector";

const navItems: Record<
  Portal,
  { href: string; label: string; icon: typeof BarChart3 }[]
> = {
  ministry: [
    { href: "/ministry", label: "لوحة الوزارة", icon: BarChart3 },
    { href: "/ministry/tasks", label: "المهام", icon: ClipboardList },
    { href: "/ministry/reports", label: "مراجعة التقارير", icon: FileText },
    { href: "/ministry/finance", label: "المالية", icon: Wallet },
  ],
  sector: [
    { href: "/sector", label: "لوحة القطاع", icon: BarChart3 },
    { href: "/sector/tasks", label: "المهام", icon: ClipboardList },
    { href: "/sector/reports", label: "التقارير", icon: FileText },
    { href: "/sector/operations", label: "مركز العمليات", icon: Radio },
    { href: "/sector/finance", label: "سجل القبض والميزانية", icon: Wallet },
    { href: "/sector/settings", label: "ربط Discord", icon: Settings },
  ],
};

export function PortalShell({
  portal,
  children,
}: {
  portal: Portal;
  children: ReactNode;
}) {
  const [location] = useLocation();
  const items = navItems[portal];
  const otherHref = portal === "ministry" ? "/login?role=sector" : "/login?role=ministry";
  const otherLabel = portal === "ministry" ? "بوابة القطاع" : "بوابة الوزارة";

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[520px] hero-glow" />
      <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[520px] grid-veil opacity-60" />

      <header className="sticky top-0 z-40 border-b border-[rgba(255,158,87,0.10)] bg-[rgba(7,5,4,0.86)] backdrop-blur-xl">
        <div className="container flex h-[68px] items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/" className="shrink-0">
              <Wordmark />
            </Link>
            <span className="hidden items-center gap-1.5 rounded-full border border-[rgba(255,158,87,0.2)] bg-[rgba(255,122,24,0.07)] px-2.5 py-1 text-[10.5px] text-[#ffc79a] md:inline-flex">
              {portal === "ministry" ? <Landmark size={11} /> : <ShieldCheck size={11} />}
              {portal === "ministry" ? "وزارة العدل" : "قطاع IAA"}
            </span>
          </div>

          <nav className="hidden items-center gap-1 rounded-full border border-[rgba(255,158,87,0.10)] bg-[rgba(14,10,7,0.7)] p-1 lg:flex">
            {items.map(item => {
              const active = location === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-active={active}
                  className="nav-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium"
                >
                  <Icon size={13} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-[rgba(79,209,165,0.25)] bg-[rgba(79,209,165,0.08)] px-2.5 py-1 text-[10.5px] text-[#8ee9c3] sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4fd1a5]" />
              متصلة
            </span>
            <Link
              href={otherHref}
              className="btn-ghost-line inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-medium"
            >
              <ArrowLeftRight size={13} />
              <span className="hidden sm:inline">{otherLabel}</span>
            </Link>
          </div>
        </div>

        <div className="border-t border-[rgba(255,158,87,0.07)] lg:hidden">
          <div className="container flex items-center gap-1 overflow-x-auto py-2">
            {items.map(item => {
              const active = location === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-active={active}
                  className="nav-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium"
                >
                  <Icon size={12} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      <main className="container relative z-10 py-7 sm:py-9">{children}</main>

      <footer className="relative z-10 mt-10 border-t border-[rgba(255,158,87,0.09)] bg-[rgba(8,6,4,0.6)]">
        <div className="container flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <MinistryEmblem size={30} muted />
            <span className="h-8 w-px bg-[rgba(255,158,87,0.16)]" />
            <SectorEmblem size={30} muted />
            <div className="ms-1">
              <p className="font-display text-[12.5px] font-bold text-[#e6d3bf]">
                بوابة العمليات — وزارة العدل × قطاع IAA
              </p>
              <p className="text-[10.5px] tracking-[0.18em] text-[#7d6a58]">
                JOINT OPERATIONS PORTAL · IAA
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#7d6a58]">
            <Link href="/" className="transition-colors hover:text-[#ffc79a]">
              الصفحة الرئيسية
            </Link>
            <span className="h-3 w-px bg-[rgba(255,158,87,0.18)]" />
            <span>نسخة تجريبية 1.0</span>
            <span className="h-3 w-px bg-[rgba(255,158,87,0.18)]" />
            <span>نظام داخلي</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PortalBadge({ portal, className }: { portal: Portal; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px]",
        portal === "ministry"
          ? "border-[rgba(255,196,130,0.24)] bg-[rgba(255,196,130,0.07)] text-[#ffd7a8]"
          : "border-[rgba(255,138,43,0.24)] bg-[rgba(255,138,43,0.07)] text-[#ffbe8a]",
        className
      )}
    >
      {portal === "ministry" ? <Landmark size={11} /> : <ShieldCheck size={11} />}
      {portal === "ministry" ? "وزارة العدل" : "قطاع IAA"}
    </span>
  );
}
