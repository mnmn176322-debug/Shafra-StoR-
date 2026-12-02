import { useState } from "react";
import { Link } from "wouter";
import {
  Check,
  ClipboardList,
  FileCheck2,
  FileText,
  Inbox,
  Plus,
  Send,
  Wallet,
  X,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader, Panel, PanelHeader, PriorityPill, StatCard, StatusPill, EmptyState } from "@/components/kit";
import { MonthlyChart, StatusDonut } from "@/components/charts";
import { ActivityFeed } from "@/components/ActivityFeed";
import { CreateTaskDialog, ReviewReportDialog } from "@/components/dialogs";
import { buildStats, usePortal } from "@/lib/portal-data";
import type { PortalSnapshot } from "@/lib/portal-data";
import { dueLabel, formatCurrency, formatNumber, formatShortDate } from "@/lib/format";

type Report = PortalSnapshot["reports"][number];

export default function MinistryDashboard() {
  const { data, isLoading, isError, refetch } = usePortal();
  const [createOpen, setCreateOpen] = useState(false);
  const [review, setReview] = useState<{ report: Report; decision: "approved" | "rejected" } | null>(null);

  const stats = data ? buildStats(data) : null;
  const awaiting = data?.reports.filter(report => report.status === "submitted") ?? [];
  const latestTasks = data?.tasks.slice(0, 5) ?? [];

  return (
    <PortalShell portal="ministry">
      <div className="space-y-5">
        <PageHeader
          kicker="وزارة العدل · لوحة الإشراف"
          title="متابعة أعمال قطاع IAA"
          description="أصدر المهام، تابع نسب الإنجاز، وراجع التقارير لاعتماد المكافآت وتحويلها."
          actions={
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="btn-ember inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[12.5px] font-bold"
            >
              <Plus size={15} />
              إرسال مهمة جديدة
            </button>
          }
        />

        {isError ? (
          <Panel className="flex items-center justify-between gap-3 p-4 text-[12.5px] text-[#ff9d94]">
            تعذّر تحميل بيانات البوابة.
            <button
              type="button"
              onClick={() => void refetch()}
              className="rounded-md border border-[rgba(226,84,74,0.3)] px-2.5 py-1 text-[11px]"
            >
              إعادة المحاولة
            </button>
          </Panel>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="مهام مفتوحة"
            value={stats ? formatNumber(stats.openTasks) : "—"}
            hint={stats ? `${formatNumber(stats.counts.pending)} جديدة · ${formatNumber(stats.counts.in_progress)} قيد التنفيذ` : undefined}
            icon={ClipboardList}
            tone="blue"
          />
          <StatCard
            label="تقارير بانتظار المراجعة"
            value={stats ? formatNumber(stats.reportsAwaiting) : "—"}
            hint="تحتاج قرارًا: اعتماد أو إعادة"
            icon={FileText}
            tone="purple"
          />
          <StatCard
            label="تقارير معتمدة"
            value={stats ? formatNumber(stats.reportsApproved) : "—"}
            hint={stats ? `نسبة الإنجاز ${stats.completionRate}%` : undefined}
            icon={FileCheck2}
            tone="green"
          />
          <StatCard
            label="مكافآت محوّلة للقطاع"
            value={stats ? formatCurrency(stats.rewardsTotal) : "—"}
            hint={stats ? `إجمالي التمويل ${formatCurrency(stats.totalIn)}` : undefined}
            icon={Wallet}
            tone="ember"
          />
        </div>

        <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
          <div className="space-y-4">
            <Panel>
              <PanelHeader
                title="حركة المهام والمكافآت"
                subtitle="آخر ستة أشهر — المهام المرسلة والمكافآت المصروفة"
                icon={ClipboardList}
                action={
                  <span className="rounded-full border border-[rgba(255,158,87,0.16)] px-2.5 py-1 text-[10.5px] text-[#a08b77]">
                    آخر ٦ أشهر
                  </span>
                }
              />
              <div className="px-3 pb-3 pt-2">
                {stats ? (
                  <MonthlyChart data={stats.monthly} />
                ) : (
                  <div className="h-[248px] animate-pulse rounded-lg bg-[rgba(255,255,255,0.02)]" />
                )}
              </div>
            </Panel>

            <Panel>
              <PanelHeader
                title="تقارير بانتظار المراجعة"
                subtitle="اعتمد التقرير لتحويل المكافأة تلقائيًا إلى القطاع"
                icon={Inbox}
                action={
                  <Link
                    href="/ministry/reports"
                    className="rounded-md border border-[rgba(255,158,87,0.2)] px-2.5 py-1 text-[11px] text-[#ffc79a] transition-colors hover:bg-[rgba(255,122,24,0.1)]"
                  >
                    كل التقارير
                  </Link>
                }
              />
              {isLoading ? (
                <div className="space-y-2 p-4">
                  {[0, 1].map(index => (
                    <div key={index} className="h-16 animate-pulse rounded-lg bg-[rgba(255,255,255,0.02)]" />
                  ))}
                </div>
              ) : awaiting.length ? (
                <ul className="divide-y divide-[rgba(255,158,87,0.07)]">
                  {awaiting.slice(0, 4).map(report => (
                    <li key={report.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10.5px] text-[#8d7965]">{report.code}</span>
                          <StatusPill status="submitted" />
                        </div>
                        <p className="mt-1 truncate text-[13px] font-medium text-[#f0dfcc]">{report.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#8d7965]">
                          {report.submittedBy} · {formatShortDate(report.createdAt)} ·{" "}
                          <span className="text-[#ffb35c]">{formatCurrency(report.reward)}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setReview({ report, decision: "approved" })}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(79,209,165,0.28)] bg-[rgba(79,209,165,0.1)] px-2.5 py-1.5 text-[11px] font-medium text-[#8ee9c3] transition-colors hover:bg-[rgba(79,209,165,0.18)]"
                        >
                          <Check size={12} /> اعتماد
                        </button>
                        <button
                          type="button"
                          onClick={() => setReview({ report, decision: "rejected" })}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(226,84,74,0.28)] bg-[rgba(226,84,74,0.08)] px-2.5 py-1.5 text-[11px] font-medium text-[#ff9d94] transition-colors hover:bg-[rgba(226,84,74,0.16)]"
                        >
                          <X size={12} /> إعادة
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={Inbox}
                  title="لا تقارير بانتظار المراجعة"
                  description="ستظهر هنا التقارير التي يرفعها القطاع فور وصولها."
                />
              )}
            </Panel>
          </div>

          <div className="space-y-4">
            <Panel>
              <PanelHeader title="توزيع حالات المهام" icon={ClipboardList} />
              <div className="p-4">{stats ? <StatusDonut stats={stats} /> : null}</div>
            </Panel>

            <Panel>
              <PanelHeader
                title="آخر الحركة"
                subtitle="ما يجري بين الوزارة والقطاع"
                icon={Send}
                action={
                  <span className="text-[10.5px] text-[#6f5e4e]">
                    {data ? `${data.activity.length} حدث` : ""}
                  </span>
                }
              />
              <div className="max-h-[360px] overflow-y-auto">
                {data ? <ActivityFeed items={data.activity.slice(0, 7)} /> : null}
              </div>
            </Panel>
          </div>
        </div>

        <Panel>
          <PanelHeader
            title="أحدث المهام المرسلة"
            subtitle="آخر خمس مهام أُصدرت إلى القطاع"
            icon={ClipboardList}
            action={
              <Link
                href="/ministry/tasks"
                className="rounded-md border border-[rgba(255,158,87,0.2)] px-2.5 py-1 text-[11px] text-[#ffc79a] transition-colors hover:bg-[rgba(255,122,24,0.1)]"
              >
                إدارة المهام
              </Link>
            }
          />
          <div className="overflow-x-auto">
            <table className="table-ember">
              <thead>
                <tr>
                  <th>المهمة</th>
                  <th>التصنيف</th>
                  <th>الأولوية</th>
                  <th>الحالة</th>
                  <th>المكافأة</th>
                  <th>الاستحقاق</th>
                </tr>
              </thead>
              <tbody>
                {latestTasks.map(task => (
                  <tr key={task.id}>
                    <td>
                      <p className="text-[12.5px] font-medium text-[#eeddcb]">{task.title}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-[#7d6a58]">{task.code}</p>
                    </td>
                    <td className="text-[11.5px] text-[#a08b77]">{task.category}</td>
                    <td>
                      <PriorityPill priority={task.priority} />
                    </td>
                    <td>
                      <StatusPill status={task.status} />
                    </td>
                    <td className="tabular-nums text-[11.5px] text-[#ffc79a]">
                      {formatCurrency(task.reward)}
                    </td>
                    <td className="whitespace-nowrap text-[11px] text-[#8d7965]">{dueLabel(task.dueDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <CreateTaskDialog open={createOpen} onOpenChange={setCreateOpen} />
      <ReviewReportDialog
        report={review?.report ?? null}
        decision={review?.decision ?? "approved"}
        open={Boolean(review)}
        onOpenChange={open => !open && setReview(null)}
      />
    </PortalShell>
  );
}
