import { Link } from "wouter";
import {
  ArrowLeft,
  BarChart3,
  CircleDot,
  ClipboardList,
  FileCheck2,
  Landmark,
  Scale,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { MinistryEmblem, SectorEmblem, Wordmark } from "@/components/Brand";
import { buildStats, usePortal } from "@/lib/portal-data";
import { formatCurrency, formatNumber, timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function PortalGate() {
  const { data, isLoading, isError, refetch } = usePortal();
  const stats = data ? buildStats(data) : null;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[760px] hero-glow" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[720px] grid-veil" />

      <header className="relative z-30 border-b border-[rgba(255,158,87,0.08)] bg-[rgba(7,5,4,0.6)] backdrop-blur-md">
        <div className="container flex h-[72px] items-center justify-between gap-3">
          <Wordmark />
          <nav className="hidden items-center gap-1 lg:flex">
            {[
              { href: "#portals", label: "البوابتان" },
              { href: "#stats", label: "المؤشرات" },
              { href: "#how", label: "آلية العمل" },
            ].map(item => (
              <a
                key={item.href}
                href={item.href}
                className="nav-pill rounded-full px-3.5 py-1.5 text-[12.5px] font-medium"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-[rgba(79,209,165,0.24)] bg-[rgba(79,209,165,0.07)] px-2.5 py-1 text-[10.5px] text-[#8ee9c3] sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4fd1a5]" />
              النظام متصل
            </span>
            <Link
              href="/login?role=ministry"
              className="btn-ghost-line hidden rounded-lg px-3 py-2 text-[12px] font-medium sm:inline-flex"
            >
              بوابة الوزارة
            </Link>
            <Link href="/login?role=sector" className="btn-ember rounded-lg px-3.5 py-2 text-[12px] font-bold">
              بوابة القطاع
            </Link>
          </div>
        </div>
      </header>

      <section className="relative z-10">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-[120px] h-[560px] w-[560px] -translate-x-1/2 rounded-full border border-[rgba(255,158,87,0.10)]" />
          <div className="absolute left-1/2 top-[80px] h-[760px] w-[760px] -translate-x-1/2 rounded-full border border-[rgba(255,158,87,0.06)]" />
          <div className="absolute left-1/2 top-[36px] h-[980px] w-[980px] -translate-x-1/2 rounded-full border border-[rgba(255,158,87,0.04)]" />
          <div className="animate-orbit absolute left-1/2 top-[120px] h-[560px] w-[560px] -translate-x-1/2 rounded-full">
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#ff9d4d] shadow-[0_0_16px_4px_rgba(255,122,24,0.55)]" />
            <span className="absolute bottom-10 right-10 h-1.5 w-1.5 rounded-full bg-[#ffd0a0]/70" />
          </div>
          <div className="animate-orbit-reverse absolute left-1/2 top-[80px] h-[760px] w-[760px] -translate-x-1/2 rounded-full">
            <span className="absolute bottom-0 left-1/3 h-1.5 w-1.5 rounded-full bg-[#ffb35c]/80 shadow-[0_0_14px_3px_rgba(255,158,87,0.35)]" />
          </div>

          <span className="animate-drift absolute left-[18%] top-[58%] h-1 w-1 rounded-full bg-[#ffb35c]" />
          <span
            className="animate-drift absolute right-[22%] top-[48%] h-1 w-1 rounded-full bg-[#ffd0a0]"
            style={{ animationDelay: "2.2s" }}
          />
          <span
            className="animate-drift absolute left-[38%] top-[70%] h-1.5 w-1.5 rounded-full bg-[#ff7a18]"
            style={{ animationDelay: "4.5s" }}
          />

          <span className="absolute right-6 top-10 h-8 w-8 border-r border-t border-[rgba(255,158,87,0.25)]" />
          <span className="absolute left-6 top-10 h-8 w-8 border-l border-t border-[rgba(255,158,87,0.25)]" />
          <span className="absolute bottom-6 right-6 h-8 w-8 border-b border-r border-[rgba(255,158,87,0.18)]" />
          <span className="absolute bottom-6 left-6 h-8 w-8 border-b border-l border-[rgba(255,158,87,0.18)]" />
        </div>

        <div className="container relative flex flex-col items-center pb-8 pt-10 text-center sm:pt-14">
          <div className="animate-rise flex items-center justify-center gap-3 sm:gap-6">
            <div className="flex flex-col items-center gap-1.5">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,196,130,0.28),transparent_68%)] blur-xl" />
                <MinistryEmblem size={64} className="relative drop-shadow-[0_0_18px_rgba(255,196,130,0.35)] sm:hidden" />
                <MinistryEmblem size={78} className="relative hidden drop-shadow-[0_0_18px_rgba(255,196,130,0.35)] sm:block" />
              </div>
              <span className="text-[10px] tracking-[0.18em] text-[#b39d88]">وزارة العدل</span>
            </div>

            <span className="hidden h-px w-8 bg-[linear-gradient(90deg,transparent,rgba(255,158,87,0.45))] sm:block" />

            <div className="relative">
              <div className="animate-ember absolute -inset-5 rounded-[26px] bg-[radial-gradient(circle,rgba(255,122,24,0.4),transparent_70%)] blur-xl" />
              <div className="glow-ring relative grid h-[54px] w-[54px] place-items-center rounded-2xl border border-[rgba(255,158,87,0.4)] bg-[linear-gradient(160deg,rgba(255,122,24,0.26),rgba(12,8,6,0.95))] sm:h-[62px] sm:w-[62px]">
                <Scale size={24} className="text-[#ffbe86]" />
                <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#ffb35c] shadow-[0_0_10px_3px_rgba(255,122,24,0.6)]" />
              </div>
            </div>

            <span className="hidden h-px w-8 bg-[linear-gradient(270deg,transparent,rgba(255,158,87,0.45))] sm:block" />

            <div className="flex flex-col items-center gap-1.5">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,138,43,0.3),transparent_68%)] blur-xl" />
                <SectorEmblem size={64} className="relative drop-shadow-[0_0_18px_rgba(255,138,43,0.35)] sm:hidden" />
                <SectorEmblem size={78} className="relative hidden drop-shadow-[0_0_18px_rgba(255,138,43,0.35)] sm:block" />
              </div>
              <span className="text-[10px] tracking-[0.18em] text-[#b39d88]">قطاع IAA</span>
            </div>
          </div>

          <div className="animate-rise mt-7 flex flex-wrap items-center justify-center gap-3 sm:mt-5" style={{ animationDelay: "80ms" }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(79,209,165,0.25)] bg-[rgba(79,209,165,0.07)] px-3 py-1 text-[10.5px] text-[#9bead0]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4fd1a5]" />
              نظام العمليات — الإصدار 1.0
            </span>
            <span className="hidden h-px w-16 bg-[linear-gradient(90deg,transparent,rgba(255,158,87,0.5))] sm:block" />
            <span className="kicker hidden sm:inline">MINISTRY × SECTOR</span>
          </div>

          <h1
            className="animate-rise mt-5 max-w-4xl font-display text-[34px] font-extrabold leading-[1.12] text-gradient sm:text-[48px] lg:text-[56px]"
            style={{ animationDelay: "140ms" }}
          >
            بوابة العمليات المشتركة
            <br />
            بين الوزارة والقطاع
          </h1>

          <p
            className="animate-rise mt-4 max-w-2xl text-[13px] leading-relaxed text-[#a6907c] sm:text-[14.5px]"
            style={{ animationDelay: "200ms" }}
          >
            منصة واحدة تجمع وزارة العدل وقطاع IAA: تُرسل الوزارة المهام، ينفّذها القطاع
            ويرفع تقاريرها، وتُعتمد المكافآت وتُسجّل في سجل القبض والميزانية — بشفافية لحظية.
          </p>

          <div
            className="animate-rise mt-7 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: "260ms" }}
          >
            <Link
              href="/login?role=sector"
              className="btn-ember inline-flex items-center gap-2 rounded-xl px-5 py-3 text-[13.5px] font-bold"
            >
              <ShieldCheck size={16} />
              دخول بوابة القطاع
              <ArrowLeft size={15} />
            </Link>
            <Link
              href="/login?role=ministry"
              className="btn-ghost-line inline-flex items-center gap-2 rounded-xl px-5 py-3 text-[13.5px] font-semibold"
            >
              <Landmark size={16} />
              دخول بوابة الوزارة
            </Link>
            <a
              href="#portals"
              className="inline-flex items-center gap-2 rounded-xl px-3 py-3 text-[12.5px] text-[#b9a48f] transition-colors hover:text-[#ffd7ae]"
            >
              <Sparkles size={14} />
              استعرض البوابتين
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] text-[#7d6a58]">
            <span className="inline-flex items-center gap-1.5">
              <CircleDot size={11} className="text-[#ff9d4d]" />
              بيانات مباشرة من قاعدة العمليات
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileCheck2 size={11} className="text-[#8ee9c3]" />
              {stats ? `${formatNumber(stats.reportsApproved)} تقريرًا معتمدًا` : "تقارير معتمدة"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wallet size={11} className="text-[#9cc4ff]" />
              {stats ? `${formatCurrency(stats.totalIn)} إجمالي التمويل` : "تمويل ومكافآت"}
            </span>
          </div>
        </div>
      </section>

      <section id="stats" className="relative z-10">
        <div className="container">
          <div className="panel-flat grid grid-cols-2 divide-[rgba(255,158,87,0.10)] overflow-hidden [&>*+*]:border-s [&>*+*]:border-[rgba(255,158,87,0.10)] lg:grid-cols-4">
            {[
              {
                value: stats ? formatNumber(stats.totalTasks) : "—",
                label: "إجمالي المهام",
                color: "#9cc4ff",
              },
              {
                value: stats ? formatNumber(stats.reportsAwaiting) : "—",
                label: "تقارير بانتظار المراجعة",
                color: "#d5b3ff",
              },
              {
                value: stats ? formatNumber(stats.reportsApproved) : "—",
                label: "تقارير معتمدة",
                color: "#8ee9c3",
              },
              {
                value: stats ? formatCurrency(stats.balance) : "—",
                label: "رصيد القطاع الحالي",
                color: "#ffb35c",
              },
            ].map(item => (
              <div key={item.label} className="px-4 py-5 text-center sm:px-6 sm:py-6">
                <p
                  className="font-display text-[22px] font-extrabold tabular-nums sm:text-[26px]"
                  style={{ color: item.color }}
                >
                  {item.value}
                </p>
                <p className="mt-1.5 text-[11px] text-[#8d7965] sm:text-[11.5px]">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="portals" className="relative z-10 scroll-mt-24">
        <div className="container py-12 sm:py-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="kicker mb-2">اختر جهتك</p>
              <h2 className="font-display text-[26px] font-extrabold text-[#fdf1e3] sm:text-[32px]">
                بوابتان، قاعدة عمليات واحدة
              </h2>
            </div>
            <p className="max-w-md text-[12.5px] leading-relaxed text-[#8d7965]">
              كل جهة ترى ما يخصها فقط: الوزارة تُصدر المهام وتراجع التقارير، والقطاع ينفّذ ويرفع
              التقارير ويدير ماليته.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <PortalCard
              href="/login?role=ministry"
              variant="ministry"
              title="وزارة العدل"
              subtitle="الجهة المشرفة"
              description="إرسال المهام إلى القطاع، متابعة نسب الإنجاز، مراجعة التقارير واعتمادها، وتحويل مكافآت المهام المعتمدة."
              metrics={
                stats
                  ? [
                      { label: "مهام مُرسلة", value: formatNumber(stats.totalTasks) },
                      { label: "بانتظار المراجعة", value: formatNumber(stats.reportsAwaiting) },
                      { label: "مبالغ محوّلة", value: formatCurrency(stats.rewardsTotal) },
                    ]
                  : []
              }
              cta="الدخول إلى بوابة الوزارة"
              icon={<Landmark size={15} />}
            />
            <PortalCard
              href="/login?role=sector"
              variant="sector"
              title="قطاع IAA"
              subtitle="الجهة المنفذة · IAA"
              description="استلام المهام وقبولها، رفع التقارير للإنجاز، متابعة الرصيد الوارد، وتسجيل القبوض والمصروفات في الميزانية."
              metrics={
                stats
                  ? [
                      { label: "مهام مفتوحة", value: formatNumber(stats.openTasks) },
                      { label: "قيد التنفيذ", value: formatNumber(stats.counts.in_progress) },
                      { label: "رصيد متاح", value: formatCurrency(stats.balance) },
                    ]
                  : []
              }
              cta="الدخول إلى بوابة القطاع"
              icon={<ShieldCheck size={15} />}
            />
          </div>

          {isLoading ? (
            <p className="mt-4 text-center text-[11px] text-[#7d6a58]">جارٍ تحميل المؤشرات…</p>
          ) : null}
          {isError ? (
            <div className="mt-4 flex items-center justify-center gap-3 text-[12px] text-[#ff9d94]">
              تعذّر تحميل البيانات.
              <button
                type="button"
                onClick={() => void refetch()}
                className="rounded-md border border-[rgba(226,84,74,0.3)] px-2 py-1 text-[11px]"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <section id="how" className="relative z-10 scroll-mt-24 border-y border-[rgba(255,158,87,0.08)] bg-[rgba(10,7,5,0.5)]">
        <div className="container py-12">
          <div className="mb-8 max-w-2xl">
            <p className="kicker mb-2">دورة العمل</p>
            <h2 className="font-display text-[24px] font-extrabold text-[#fdf1e3] sm:text-[28px]">
              من إصدار المهمة إلى إيداع المكافأة
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "الوزارة تُصدر المهمة",
                text: "عنوان ووصف ومكافأة وموعد استحقاق، وتُرسل فورًا إلى القطاع.",
                icon: ClipboardList,
              },
              {
                step: "02",
                title: "القطاع ينفّذ ويرفع التقرير",
                text: "قبول المهمة، تحديث الإنجاز، ثم رفع التقرير ليصبح بانتظار المراجعة.",
                icon: FileCheck2,
              },
              {
                step: "03",
                title: "الاعتماد وتحويل المكافأة",
                text: "تُعتمد التقارير وتُسجّل المكافأة في سجل القبض وتُحدّث الميزانية تلقائيًا.",
                icon: Wallet,
              },
            ].map(item => (
              <div key={item.step} className="panel panel-hover p-5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[28px] font-extrabold text-[rgba(255,158,87,0.22)]">
                    {item.step}
                  </span>
                  <span className="grid h-9 w-9 place-items-center rounded-lg border border-[rgba(255,158,87,0.18)] bg-[rgba(255,122,24,0.07)] text-[#ffb35c]">
                    <item.icon size={16} />
                  </span>
                </div>
                <h3 className="mt-4 font-display text-[15px] font-bold text-[#f7e7d6]">{item.title}</h3>
                <p className="mt-2 text-[12px] leading-relaxed text-[#93806d]">{item.text}</p>
              </div>
            ))}
          </div>

          {data && data.activity.length ? (
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-[rgba(255,158,87,0.1)] bg-[rgba(12,8,6,0.6)] px-4 py-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#ffb35c]">
                <CircleDot size={11} /> آخر الحركة
              </span>
              {data.activity.slice(0, 3).map(item => (
                <span key={item.id} className="text-[11.5px] text-[#9c8874]">
                  {item.action}
                  <span className="mx-1.5 text-[#5f5044]">·</span>
                  <span className="text-[#7d6a58]">{timeAgo(item.createdAt)}</span>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <footer className="relative z-10">
        <div className="container flex flex-col items-center justify-between gap-4 py-7 sm:flex-row">
          <div className="flex items-center gap-3">
            <MinistryEmblem size={34} muted />
            <span className="h-7 w-px bg-[rgba(255,158,87,0.16)]" />
            <SectorEmblem size={34} muted />
            <p className="ms-1 text-[11px] leading-relaxed text-[#7d6a58]">
              بوابة العمليات المشتركة
              <br />
              وزارة العدل × قطاع IAA
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#6f5e4e]">
            <BarChart3 size={12} />
            <span>نسخة تجريبية 1.0</span>
            <span className="h-3 w-px bg-[rgba(255,158,87,0.16)]" />
            <span>نظام داخلي — غير مخصص للعامة</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function PortalCard({
  href,
  variant,
  title,
  subtitle,
  description,
  metrics,
  cta,
  icon,
}: {
  href: string;
  variant: "ministry" | "sector";
  title: string;
  subtitle: string;
  description: string;
  metrics: { label: string; value: string }[];
  cta: string;
  icon: React.ReactNode;
}) {
  const accent = variant === "ministry" ? "#ffd7a8" : "#ffbe8a";
  return (
    <Link href={href} className="group block">
      <div
        className={cn(
          "panel panel-hover relative h-full overflow-hidden p-5 sm:p-6",
          variant === "ministry"
            ? "hover:border-[rgba(255,196,130,0.34)]"
            : "hover:border-[rgba(255,138,43,0.36)]"
        )}
      >
        <div
          className="pointer-events-none absolute -left-16 -top-20 h-52 w-52 rounded-full blur-3xl transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              variant === "ministry"
                ? "radial-gradient(circle, rgba(255,196,130,0.16), transparent 70%)"
                : "radial-gradient(circle, rgba(255,122,24,0.18), transparent 70%)",
            opacity: 0.7,
          }}
        />
        <span className="absolute right-0 top-0 h-10 w-10 border-r border-t border-[rgba(255,158,87,0.22)]" />
        <span className="absolute bottom-0 left-0 h-10 w-10 border-b border-l border-[rgba(255,158,87,0.14)]" />

        <div className="relative flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,122,24,0.22),transparent_70%)] blur-lg" />
              {variant === "ministry" ? (
                <MinistryEmblem size={74} />
              ) : (
                <SectorEmblem size={74} />
              )}
            </div>
            <div>
              <p className="kicker">{subtitle}</p>
              <h3 className="mt-1.5 font-display text-[22px] font-extrabold text-[#fdf1e3]">{title}</h3>
              <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-[#93806d]">{description}</p>
            </div>
          </div>
        </div>

        {metrics.length ? (
          <div className="relative mt-5 grid grid-cols-3 gap-2 rounded-lg border border-[rgba(255,158,87,0.1)] bg-[rgba(9,6,4,0.55)] p-2">
            {metrics.map(metric => (
              <div key={metric.label} className="px-2 py-1.5 text-center">
                <p className="font-display text-[14px] font-bold tabular-nums" style={{ color: accent }}>
                  {metric.value}
                </p>
                <p className="mt-0.5 text-[10px] text-[#7d6a58]">{metric.label}</p>
              </div>
            ))}
          </div>
        ) : null}

        <div className="relative mt-5 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#ffc79a]">
            {icon}
            {cta}
          </span>
          <span className="grid h-8 w-8 place-items-center rounded-full border border-[rgba(255,158,87,0.24)] bg-[rgba(255,122,24,0.08)] text-[#ffb35c] transition-transform duration-300 group-hover:-translate-x-1">
            <ArrowLeft size={14} />
          </span>
        </div>
      </div>
    </Link>
  );
}
