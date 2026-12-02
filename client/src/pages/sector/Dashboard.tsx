import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  Inbox,
  Loader2,
  Plus,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { PortalShell } from "@/components/PortalShell";
import {
  EmptyState,
  PageHeader,
  Panel,
  PanelHeader,
  ProgressBar,
  StatCard,
  StatusPill,
} from "@/components/kit";
import { BudgetBars } from "@/components/charts";
import { ActivityFeed } from "@/components/ActivityFeed";
import { ReceiptDialog, SubmitReportDialog } from "@/components/dialogs";
import { buildStats, usePortal, type PortalSnapshot } from "@/lib/portal-data";
import { trpc } from "@/lib/trpc";
import { dueLabel, formatCurrency, formatDate, formatNumber } from "@/lib/format";

type Task = PortalSnapshot["tasks"][number];

export default function SectorDashboard() {
  const { data } = usePortal();
  const utils = trpc.useUtils();
  const [reportTask, setReportTask] = useState<Task | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  const stats = data ? buildStats(data) : null;

  const accept = trpc.portal.acceptTask.useMutation({
    onSuccess: () => {
      toast.success("تم قبول المهمة وبدء التنفيذ");
      void utils.portal.snapshot.invalidate();
    },
    onError: error => toast.error(error.message),
  });

  const actionable =
    data?.tasks.filter(task =>
      ["pending", "in_progress", "rejected"].includes(task.status)
    ) ?? [];

  const latestReceipts = data?.receipts.slice(0, 5) ?? [];

  return (
    <PortalShell portal="sector">
      <div className="space-y-5">
        <PageHeader
          kicker="قطاع IAA · IAA"
          title="لوحة عمليات القطاع"
          description="استلم مهام الوزارة، ارفع تقارير الإنجاز، وتابع الرصيد والقبوض في مكان واحد."
          actions={
            <>
              <button
                type="button"
                onClick={() => setReceiptOpen(true)}
                className="btn-ghost-line inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-[12px] font-medium"
              >
                <Plus size={14} /> تسجيل قيد مالي
              </button>
              <Link
                href="/sector/tasks"
                className="btn-ember inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[12.5px] font-bold"
              >
                <ClipboardList size={15} /> مهامي
              </Link>
            </>
          }
        />

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="مهام مفتوحة"
            value={stats ? formatNumber(stats.openTasks) : "—"}
            hint={stats ? `${formatNumber(stats.counts.pending)} جديدة بانتظار القبول` : undefined}
            icon={Inbox}
            tone="blue"
          />
          <StatCard
            label="قيد التنفيذ"
            value={stats ? formatNumber(stats.counts.in_progress) : "—"}
            hint="مهام جارية حاليًا"
            icon={Loader2}
            tone="ember"
          />
          <StatCard
            label="تقارير بانتظار المراجعة"
            value={stats ? formatNumber(stats.reportsAwaiting) : "—"}
            hint="عند الوزارة"
            icon={FileText}
            tone="purple"
          />
          <StatCard
            label="الرصيد المتاح"
            value={stats ? formatCurrency(stats.balance) : "—"}
            hint={stats ? `وارد ${formatCurrency(stats.totalIn)} · مصروف ${formatCurrency(stats.totalOut)}` : undefined}
            icon={Wallet}
            tone="green"
          />
        </div>

        <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4">
            <Panel>
              <PanelHeader
                title="مهام تحتاج إجراء"
                subtitle="اقبل المهمة الجديدة، أو ارفع تقريرًا للمهمة الجارية"
                icon={ClipboardList}
                action={
                  <Link
                    href="/sector/tasks"
                    className="rounded-md border border-[rgba(255,158,87,0.2)] px-2.5 py-1 text-[11px] text-[#ffc79a] transition-colors hover:bg-[rgba(255,122,24,0.1)]"
                  >
                    كل المهام
                  </Link>
                }
              />
              {actionable.length ? (
                <ul className="divide-y divide-[rgba(255,158,87,0.07)]">
                  {actionable.slice(0, 5).map(task => (
                    <li key={task.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] text-[#7d6a58]">{task.code}</span>
                          <StatusPill status={task.status} />
                          <span className="text-[10px] text-[#6f5e4e]">{dueLabel(task.dueDate)}</span>
                        </div>
                        <p className="mt-1 truncate text-[13px] font-medium text-[#f0dfcc]">{task.title}</p>
                        <div className="mt-2 flex items-center gap-3">
                          <ProgressBar value={task.progress} className="max-w-[190px]" />
                          <span className="shrink-0 text-[10.5px] tabular-nums text-[#8d7965]">
                            {task.progress}%
                          </span>
                          <span className="shrink-0 text-[10.5px] text-[#ffb35c]">
                            {formatCurrency(task.reward)}
                          </span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {task.status === "pending" || task.status === "rejected" ? (
                          <button
                            type="button"
                            onClick={() => accept.mutate({ id: task.id })}
                            disabled={accept.isPending}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(255,158,87,0.28)] bg-[rgba(255,122,24,0.1)] px-2.5 py-1.5 text-[11px] font-medium text-[#ffc79a] transition-colors hover:bg-[rgba(255,122,24,0.18)]"
                          >
                            <CheckCircle2 size={12} />
                            {task.status === "rejected" ? "إعادة تنفيذ" : "قبول المهمة"}
                          </button>
                        ) : null}
                        {task.status !== "pending" ? (
                          <button
                            type="button"
                            onClick={() => setReportTask(task)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(79,209,165,0.28)] bg-[rgba(79,209,165,0.1)] px-2.5 py-1.5 text-[11px] font-medium text-[#8ee9c3] transition-colors hover:bg-[rgba(79,209,165,0.18)]"
                          >
                            <FileText size={12} /> رفع تقرير
                          </button>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={CheckCircle2}
                  title="لا مهام معلّقة"
                  description="كل المهام إما مكتملة أو بانتظار مراجعة الوزارة."
                />
              )}
            </Panel>

            <Panel>
              <PanelHeader
                title="سجل القبض الأخير"
                subtitle="الحركات المالية الواردة والصادرة"
                icon={Wallet}
                action={
                  <Link
                    href="/sector/finance"
                    className="rounded-md border border-[rgba(255,158,87,0.2)] px-2.5 py-1 text-[11px] text-[#ffc79a] transition-colors hover:bg-[rgba(255,122,24,0.1)]"
                  >
                    السجل الكامل
                  </Link>
                }
              />
              <div className="overflow-x-auto">
                <table className="table-ember">
                  <thead>
                    <tr>
                      <th>القيد</th>
                      <th>النوع</th>
                      <th>المبلغ</th>
                      <th>التاريخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {latestReceipts.map(receipt => (
                      <tr key={receipt.id}>
                        <td>
                          <p className="font-mono text-[10px] text-[#7d6a58]">{receipt.code}</p>
                          <p className="mt-0.5 max-w-[240px] truncate text-[11.5px] text-[#e8d6c3]">
                            {receipt.description}
                          </p>
                        </td>
                        <td>
                          <span
                            className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px]"
                            style={
                              receipt.direction === "in"
                                ? { color: "#8ee9c3", borderColor: "rgba(79,209,165,0.28)", background: "rgba(79,209,165,0.08)" }
                                : { color: "#ff9d94", borderColor: "rgba(226,84,74,0.28)", background: "rgba(226,84,74,0.08)" }
                            }
                          >
                            {receipt.direction === "in" ? <ArrowDownLeft size={10} /> : <ArrowUpRight size={10} />}
                            {receipt.direction === "in" ? "قبض" : "صرف"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap tabular-nums text-[11.5px] font-semibold text-[#f0dfcc]">
                          {formatCurrency(receipt.amount)}
                        </td>
                        <td className="whitespace-nowrap text-[10.5px] text-[#8d7965]">
                          {formatDate(receipt.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>

          <div className="space-y-4">
            <Panel>
              <PanelHeader title="الميزانية" subtitle="المخصص مقابل المصروف" icon={Wallet} />
              <div className="p-4">
                {data ? <BudgetBars lines={data.budget} /> : null}
                {stats ? (
                  <div className="mt-4 flex items-center justify-between border-t border-[rgba(255,158,87,0.1)] pt-3">
                    <span className="text-[11px] text-[#8d7965]">إجمالي المتبقي</span>
                    <span className="font-display text-[14px] font-bold text-[#8ee9c3]">
                      {formatCurrency(stats.budgetRemaining)}
                    </span>
                  </div>
                ) : null}
              </div>
            </Panel>

            <Panel>
              <PanelHeader title="آخر الحركة" icon={FileText} />
              <div className="max-h-[330px] overflow-y-auto">
                {data ? <ActivityFeed items={data.activity.slice(0, 6)} /> : null}
              </div>
            </Panel>
          </div>
        </div>
      </div>

      <SubmitReportDialog
        task={reportTask}
        open={Boolean(reportTask)}
        onOpenChange={open => !open && setReportTask(null)}
      />
      <ReceiptDialog
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        budgetNames={data?.budget.map(line => line.name) ?? []}
      />
    </PortalShell>
  );
}
