import { useMemo, useState } from "react";
import { CheckCircle2, ClipboardList, FileText, Search, Timer } from "lucide-react";
import { toast } from "sonner";
import { PortalShell } from "@/components/PortalShell";
import { EmptyState, PageHeader, Panel, PriorityPill, ProgressBar, StatusPill } from "@/components/kit";
import { SubmitReportDialog } from "@/components/dialogs";
import { buildStats, filterTasks, usePortal, type PortalSnapshot } from "@/lib/portal-data";
import { trpc } from "@/lib/trpc";
import { dueLabel, formatCurrency, formatDate, formatNumber } from "@/lib/format";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type Task = PortalSnapshot["tasks"][number];

const statusFilters = [
  { value: "all", label: "الكل" },
  { value: "pending", label: "جديدة" },
  { value: "in_progress", label: "قيد التنفيذ" },
  { value: "submitted", label: "بانتظار المراجعة" },
  { value: "approved", label: "معتمدة" },
  { value: "rejected", label: "معادة" },
];

export default function SectorTasks() {
  const { data, isLoading } = usePortal();
  const utils = trpc.useUtils();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [reportTask, setReportTask] = useState<Task | null>(null);
  const [selected, setSelected] = useState<Task | null>(null);

  const stats = data ? buildStats(data) : null;
  const filtered = useMemo(
    () => (data ? filterTasks(data.tasks, { status, query }) : []),
    [data, status, query]
  );

  const accept = trpc.portal.acceptTask.useMutation({
    onSuccess: () => {
      toast.success("تم قبول المهمة وبدء التنفيذ");
      void utils.portal.snapshot.invalidate();
    },
    onError: error => toast.error(error.message),
  });

  const selectedReport = selected
    ? data?.reports.find(report => report.taskId === selected.id) ?? null
    : null;

  return (
    <PortalShell portal="sector">
      <div className="space-y-5">
        <PageHeader
          kicker="قطاع IAA · المهام"
          title="مهام القطاع"
          description="اقبل المهام الجديدة وارفع تقارير الإنجاز. كل تقرير معتمد يعني مكافأة تُضاف إلى سجل القبض."
          actions={
            <div className="flex items-center gap-2 rounded-lg border border-[rgba(255,158,87,0.16)] bg-[rgba(12,8,6,0.7)] px-3 py-2 text-[11px] text-[#a08b77]">
              <Timer size={13} className="text-[#ffb35c]" />
              {stats ? `${formatNumber(stats.openTasks)} مهمة مفتوحة` : "—"}
            </div>
          }
        />

        <Panel className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#7d6a58]"
              />
              <Input
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="ابحث في مهامك…"
                className="h-9 border-[rgba(255,158,87,0.16)] bg-[#0d0906] pe-9 text-[12px]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {statusFilters.map(item => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setStatus(item.value)}
                  data-active={status === item.value}
                  className="nav-pill rounded-full border border-[rgba(255,158,87,0.12)] px-3 py-1 text-[11px]"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </Panel>

        {isLoading ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map(index => (
              <div key={index} className="panel h-52 animate-pulse" />
            ))}
          </div>
        ) : filtered.length ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map(task => (
              <Panel key={task.id} hover className="flex flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-[#7d6a58]">{task.code}</span>
                  <StatusPill status={task.status} />
                </div>

                <button type="button" onClick={() => setSelected(task)} className="mt-2 text-right">
                  <h3 className="line-clamp-2 font-display text-[14.5px] font-bold leading-snug text-[#f7e7d6]">
                    {task.title}
                  </h3>
                </button>
                <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-[#93806d]">
                  {task.description}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <PriorityPill priority={task.priority} />
                  <span className="rounded-md border border-[rgba(255,158,87,0.14)] px-1.5 py-0.5 text-[10px] text-[#a08b77]">
                    {task.category}
                  </span>
                  <span className="text-[10px] text-[#7d6a58]">{dueLabel(task.dueDate)}</span>
                </div>

                <div className="mt-3">
                  <ProgressBar value={task.progress} showLabel />
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
                  <span className="text-[11.5px] font-semibold text-[#ffc79a]">
                    {formatCurrency(task.reward)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {task.status === "pending" || task.status === "rejected" ? (
                      <button
                        type="button"
                        onClick={() => accept.mutate({ id: task.id })}
                        disabled={accept.isPending}
                        className="inline-flex items-center gap-1 rounded-md border border-[rgba(255,158,87,0.28)] bg-[rgba(255,122,24,0.1)] px-2 py-1 text-[10.5px] font-medium text-[#ffc79a]"
                      >
                        <CheckCircle2 size={11} /> {task.status === "rejected" ? "إعادة" : "قبول"}
                      </button>
                    ) : null}
                    {task.status === "in_progress" || task.status === "rejected" ? (
                      <button
                        type="button"
                        onClick={() => setReportTask(task)}
                        className="inline-flex items-center gap-1 rounded-md border border-[rgba(79,209,165,0.28)] bg-[rgba(79,209,165,0.1)] px-2 py-1 text-[10.5px] font-medium text-[#8ee9c3]"
                      >
                        <FileText size={11} /> تقرير
                      </button>
                    ) : null}
                    {task.status === "submitted" || task.status === "approved" ? (
                      <button
                        type="button"
                        onClick={() => setSelected(task)}
                        className="rounded-md border border-[rgba(255,158,87,0.18)] px-2 py-1 text-[10.5px] text-[#c9a97f]"
                      >
                        التفاصيل
                      </button>
                    ) : null}
                  </div>
                </div>
              </Panel>
            ))}
          </div>
        ) : (
          <Panel>
            <EmptyState
              icon={ClipboardList}
              title="لا مهام مطابقة"
              description="لم نجد مهامًا بهذه الحالة. جرّب تغيير الفلتر أو كلمة البحث."
            />
          </Panel>
        )}
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-[rgba(255,158,87,0.18)] bg-[#0c0806] sm:max-w-2xl">
          {selected ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-[#8d7965]">{selected.code}</span>
                  <StatusPill status={selected.status} />
                  <PriorityPill priority={selected.priority} />
                </div>
                <DialogTitle className="mt-1 font-display text-lg text-[#fdf1e3]">{selected.title}</DialogTitle>
                <DialogDescription className="text-[12px] text-[#9c8874]">
                  {selected.category} · أُسندت إلى {selected.assignee} · {formatDate(selected.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="rounded-lg border border-[rgba(255,158,87,0.12)] bg-[rgba(255,158,87,0.04)] p-3">
                  <p className="text-[11px] text-[#a08b77]">المطلوب</p>
                  <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-[#e8d6c3]">
                    {selected.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: "المكافأة", value: formatCurrency(selected.reward) },
                    { label: "الاستحقاق", value: dueLabel(selected.dueDate) },
                    { label: "الإنجاز", value: `${selected.progress}%` },
                    { label: "الحالة", value: selected.status === "approved" ? "معتمدة" : "جارية" },
                  ].map(item => (
                    <div
                      key={item.label}
                      className="rounded-lg border border-[rgba(255,158,87,0.1)] bg-[rgba(10,7,5,0.6)] p-2.5"
                    >
                      <p className="text-[10px] text-[#7d6a58]">{item.label}</p>
                      <p className="mt-1 text-[11.5px] font-medium text-[#e8d6c3]">{item.value}</p>
                    </div>
                  ))}
                </div>

                {selectedReport ? (
                  <div className="rounded-lg border border-[rgba(255,158,87,0.14)] bg-[rgba(12,8,6,0.8)] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-[10px] text-[#7d6a58]">{selectedReport.code}</p>
                        <p className="mt-0.5 text-[12.5px] font-medium text-[#f0dfcc]">{selectedReport.title}</p>
                      </div>
                      <StatusPill status={selectedReport.status} />
                    </div>
                    <p className="mt-2 text-[12px] leading-relaxed text-[#b39d88]">{selectedReport.summary}</p>
                    {selectedReport.reviewNote ? (
                      <p className="mt-2 rounded-md bg-[rgba(255,158,87,0.06)] px-2.5 py-1.5 text-[11.5px] text-[#d9b78f]">
                        ملاحظة الوزارة: {selectedReport.reviewNote}
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed border-[rgba(255,158,87,0.14)] px-3 py-4 text-center text-[11.5px] text-[#7d6a58]">
                    لم يُرفع تقرير لهذه المهمة بعد.
                  </p>
                )}

                {selected.status === "in_progress" || selected.status === "rejected" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setReportTask(selected);
                      setSelected(null);
                    }}
                    className="btn-ember inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[12.5px] font-bold"
                  >
                    <FileText size={14} /> رفع تقرير الإنجاز
                  </button>
                ) : null}
              </div>
            </>
          ) : null}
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
