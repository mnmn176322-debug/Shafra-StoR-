import { useMemo, useState } from "react";
import { ChevronDown, FileCheck2, FileText, Plus, RotateCcw, Send } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { EmptyState, PageHeader, Panel, PanelHeader, StatusPill } from "@/components/kit";
import { SubmitReportDialog } from "@/components/dialogs";
import { buildStats, usePortal, type PortalSnapshot } from "@/lib/portal-data";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Task = PortalSnapshot["tasks"][number];

const filters = [
  { value: "all", label: "كل التقارير" },
  { value: "submitted", label: "بانتظار المراجعة" },
  { value: "approved", label: "معتمدة" },
  { value: "rejected", label: "معادة" },
];

export default function SectorReports() {
  const { data } = usePortal();
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [reportTask, setReportTask] = useState<Task | null>(null);

  const stats = data ? buildStats(data) : null;
  const reports = useMemo(() => {
    if (!data) return [];
    return filter === "all" ? data.reports : data.reports.filter(report => report.status === filter);
  }, [data, filter]);

  const eligibleTasks =
    data?.tasks.filter(task => ["in_progress", "rejected"].includes(task.status)) ?? [];

  return (
    <PortalShell portal="sector">
      <div className="space-y-5">
        <PageHeader
          kicker="قطاع IAA · التقارير"
          title="تقارير الإنجاز"
          description="ارفع تقريرك عن المهمة، وتابع قرار الوزارة: اعتماد ومكافأة، أو ملاحظة تُعيد المهمة للتنفيذ."
          actions={
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="btn-ember inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[12.5px] font-bold"
            >
              <Plus size={15} /> رفع تقرير جديد
            </button>
          }
        />

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "إجمالي التقارير", value: data?.reports.length ?? 0, tone: "#e8d6c3" },
            { label: "بانتظار المراجعة", value: stats?.reportsAwaiting ?? 0, tone: "#d5b3ff" },
            { label: "معتمدة", value: stats?.reportsApproved ?? 0, tone: "#8ee9c3" },
            { label: "معادة للتصحيح", value: stats?.reportsRejected ?? 0, tone: "#ff9d94" },
          ].map(item => (
            <div key={item.label} className="panel p-4">
              <p className="text-[11px] text-[#9c8874]">{item.label}</p>
              <p
                className="mt-1.5 font-display text-[24px] font-extrabold tabular-nums"
                style={{ color: item.tone }}
              >
                {formatNumber(item.value)}
              </p>
            </div>
          ))}
        </div>

        <Panel>
          <PanelHeader
            title="مهام جاهزة لرفع تقرير"
            subtitle="المهام قيد التنفيذ أو المعادة من الوزارة"
            icon={Send}
            action={
              <span className="text-[10.5px] text-[#6f5e4e]">{formatNumber(eligibleTasks.length)} مهمة</span>
            }
          />
          {eligibleTasks.length ? (
            <ul className="divide-y divide-[rgba(255,158,87,0.07)]">
              {eligibleTasks.map(task => (
                <li key={task.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium text-[#eeddcb]">{task.title}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#7d6a58]">
                      {task.code} · {formatCurrency(task.reward)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setReportTask(task);
                      setPickerOpen(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(79,209,165,0.28)] bg-[rgba(79,209,165,0.1)] px-2.5 py-1.5 text-[11px] font-medium text-[#8ee9c3]"
                  >
                    <FileText size={12} /> رفع تقرير
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={FileCheck2}
              title="لا مهام تحتاج تقريرًا"
              description="كل المهام الجارية رُفع تقريرها أو بانتظار قبولها."
            />
          )}
        </Panel>

        <div className="flex flex-wrap items-center gap-1.5">
          {filters.map(item => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              data-active={filter === item.value}
              className="nav-pill rounded-full border border-[rgba(255,158,87,0.12)] px-3.5 py-1.5 text-[11.5px]"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {reports.length ? (
            reports.map(report => {
              const open = expanded === report.id;
              return (
                <Panel key={report.id} className="overflow-hidden">
                  <div className="flex flex-wrap items-start justify-between gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10.5px] text-[#8d7965]">{report.code}</span>
                        <StatusPill status={report.status} />
                        <span className="text-[10.5px] text-[#6f5e4e]">{formatDate(report.createdAt)}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-[15px] font-bold text-[#f7e7d6]">{report.title}</h3>
                      <p className="mt-1 text-[12px] leading-relaxed text-[#a6907c]">{report.summary}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] text-[#7d6a58]">
                        <span>المكافأة: {formatCurrency(report.reward)}</span>
                        {report.reviewedAt ? <span>رُوجع في {formatDate(report.reviewedAt)}</span> : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpanded(open ? null : report.id)}
                      className="grid h-7 w-7 place-items-center rounded-md border border-[rgba(255,158,87,0.18)] text-[#c9a97f] transition-colors hover:bg-[rgba(255,122,24,0.08)]"
                      aria-label="عرض التفاصيل"
                    >
                      <ChevronDown
                        size={14}
                        className="transition-transform duration-200"
                        style={{ transform: open ? "rotate(180deg)" : "none" }}
                      />
                    </button>
                  </div>

                  {open ? (
                    <div className="border-t border-[rgba(255,158,87,0.09)] bg-[rgba(9,6,4,0.4)] px-4 py-3">
                      <p className="text-[11px] text-[#a08b77]">تفاصيل التقرير</p>
                      <p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-relaxed text-[#d9c7b4]">
                        {report.content}
                      </p>
                      {report.reviewNote ? (
                        <p className="mt-3 rounded-md border border-[rgba(255,158,87,0.14)] bg-[rgba(255,158,87,0.05)] px-3 py-2 text-[11.5px] text-[#d9b78f]">
                          ملاحظة الوزارة: {report.reviewNote}
                        </p>
                      ) : null}
                      {report.status === "rejected" ? (
                        <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-[#ff9d94]">
                          <RotateCcw size={11} /> أعد تنفيذ المهمة ثم ارفع تقريرًا جديدًا.
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </Panel>
              );
            })
          ) : (
            <Panel>
              <EmptyState
                icon={FileText}
                title="لا تقارير في هذا التصنيف"
                description="ارفع تقريرًا جديدًا أو اختر تصنيفًا آخر."
              />
            </Panel>
          )}
        </div>
      </div>

      <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
        <DialogContent className="border-[rgba(255,158,87,0.18)] bg-[#0c0806] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-lg text-[#fdf1e3]">اختر المهمة</DialogTitle>
            <DialogDescription className="text-[12.5px] text-[#9c8874]">
              اختر المهمة التي تريد رفع تقرير الإنجاز عنها.
            </DialogDescription>
          </DialogHeader>
          {eligibleTasks.length ? (
            <ul className="max-h-[340px] space-y-2 overflow-y-auto">
              {eligibleTasks.map(task => (
                <li key={task.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setReportTask(task);
                      setPickerOpen(false);
                    }}
                    className="w-full rounded-lg border border-[rgba(255,158,87,0.14)] bg-[rgba(12,8,6,0.8)] px-3 py-2.5 text-right transition-colors hover:border-[rgba(255,158,87,0.3)] hover:bg-[rgba(255,122,24,0.06)]"
                  >
                    <span className="block text-[12.5px] font-medium text-[#eeddcb]">{task.title}</span>
                    <span className="mt-0.5 block font-mono text-[10px] text-[#7d6a58]">
                      {task.code} · {formatCurrency(task.reward)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={FileCheck2}
              title="لا مهام متاحة"
              description="اقبل مهمة جديدة أولًا من صفحة المهام."
            />
          )}
        </DialogContent>
      </Dialog>

      <SubmitReportDialog
        task={reportTask}
        open={Boolean(reportTask)}
        onOpenChange={open => !open && setReportTask(null)}
      />
    </PortalShell>
  );
}
