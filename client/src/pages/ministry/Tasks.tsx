import { useMemo, useState } from "react";
import { Check, ClipboardList, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import {
  EmptyState,
  PageHeader,
  Panel,
  PriorityPill,
  ProgressBar,
  StatusPill,
} from "@/components/kit";
import { CreateTaskDialog, ReviewReportDialog } from "@/components/dialogs";
import { buildStats, filterTasks, usePortal, type PortalSnapshot } from "@/lib/portal-data";
import { dueLabel, formatCurrency, formatDate, formatNumber, statusMeta } from "@/lib/format";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

type Task = PortalSnapshot["tasks"][number];
type Report = PortalSnapshot["reports"][number];

const statusFilters = [
  { value: "all", label: "الكل" },
  { value: "pending", label: "جديدة" },
  { value: "in_progress", label: "قيد التنفيذ" },
  { value: "submitted", label: "بانتظار المراجعة" },
  { value: "approved", label: "معتمدة" },
  { value: "rejected", label: "معادة" },
];

export default function MinistryTasks() {
  const { data, isLoading } = usePortal();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<Task | null>(null);
  const [review, setReview] = useState<{ report: Report; decision: "approved" | "rejected" } | null>(null);

  const stats = data ? buildStats(data) : null;
  const filtered = useMemo(
    () => (data ? filterTasks(data.tasks, { status, query, priority }) : []),
    [data, status, query, priority]
  );

  const selectedReport = selected
    ? data?.reports.find(report => report.taskId === selected.id) ?? null
    : null;

  return (
    <PortalShell portal="ministry">
      <div className="space-y-5">
        <PageHeader
          kicker="وزارة العدل · إدارة المهام"
          title="المهام المرسلة إلى القطاع"
          description="كل مهمة تحمل مكافأة وموعد استحقاق، وتُتابع من الإصدار حتى اعتماد التقرير."
          actions={
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="btn-ember inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[12.5px] font-bold"
            >
              <Plus size={15} /> مهمة جديدة
            </button>
          }
        />

        <Panel className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1">
                <Search
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#7d6a58]"
                />
                <Input
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="ابحث بعنوان المهمة أو الرقم أو الجهة المنفذة…"
                  className="h-9 border-[rgba(255,158,87,0.16)] bg-[#0d0906] pe-9 text-[12px]"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal size={13} className="text-[#7d6a58]" />
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="h-9 w-[130px] border-[rgba(255,158,87,0.16)] bg-[#0d0906] text-[11.5px]">
                    <SelectValue placeholder="الأولوية" />
                  </SelectTrigger>
                  <SelectContent className="border-[rgba(255,158,87,0.18)] bg-[#100b07]">
                    <SelectItem value="all">كل الأولويات</SelectItem>
                    <SelectItem value="critical">حرجة</SelectItem>
                    <SelectItem value="high">عالية</SelectItem>
                    <SelectItem value="medium">متوسطة</SelectItem>
                    <SelectItem value="low">منخفضة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="text-[11px] text-[#8d7965]">
              {formatNumber(filtered.length)} من {formatNumber(data?.tasks.length ?? 0)} مهمة
            </p>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {statusFilters.map(item => (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatus(item.value)}
                data-active={status === item.value}
                className="nav-pill inline-flex items-center gap-1.5 rounded-full border border-[rgba(255,158,87,0.12)] px-3 py-1 text-[11.5px]"
              >
                {item.label}
                {item.value !== "all" && stats ? (
                  <span className="tabular-nums text-[10px] opacity-70">
                    {formatNumber(stats.counts[item.value as keyof typeof stats.counts])}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </Panel>

        <Panel>
          <div className="overflow-x-auto">
            <table className="table-ember">
              <thead>
                <tr>
                  <th>المهمة</th>
                  <th>الجهة المنفذة</th>
                  <th>الأولوية</th>
                  <th>الحالة</th>
                  <th className="min-w-[120px]">الإنجاز</th>
                  <th>المكافأة</th>
                  <th>الاستحقاق</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? Array.from({ length: 5 }).map((_, index) => (
                      <tr key={index}>
                        <td colSpan={8}>
                          <div className="h-6 animate-pulse rounded bg-[rgba(255,255,255,0.02)]" />
                        </td>
                      </tr>
                    ))
                  : filtered.map(task => (
                      <tr key={task.id} className="cursor-pointer" onClick={() => setSelected(task)}>
                        <td>
                          <p className="max-w-[280px] truncate text-[12.5px] font-medium text-[#eeddcb]">
                            {task.title}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-[#7d6a58]">
                            {task.code} · {task.category}
                          </p>
                        </td>
                        <td className="whitespace-nowrap text-[11.5px] text-[#a08b77]">{task.assignee}</td>
                        <td>
                          <PriorityPill priority={task.priority} />
                        </td>
                        <td>
                          <StatusPill status={task.status} />
                        </td>
                        <td>
                          <ProgressBar value={task.progress} showLabel />
                        </td>
                        <td className="whitespace-nowrap tabular-nums text-[11.5px] text-[#ffc79a]">
                          {formatCurrency(task.reward)}
                        </td>
                        <td className="whitespace-nowrap text-[11px] text-[#8d7965]">
                          {dueLabel(task.dueDate)}
                        </td>
                        <td className="text-left">
                          <span className="rounded-md border border-[rgba(255,158,87,0.18)] px-2 py-1 text-[10.5px] text-[#c9a97f]">
                            تفاصيل
                          </span>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
          {!isLoading && !filtered.length ? (
            <EmptyState
              icon={ClipboardList}
              title="لا مهام مطابقة"
              description="جرّب تغيير كلمة البحث أو الفلاتر، أو أرسل مهمة جديدة."
              action={
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className="btn-ember rounded-md px-3 py-1.5 text-[11.5px] font-semibold"
                >
                  إرسال مهمة
                </button>
              }
            />
          ) : null}
        </Panel>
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
                  {selected.category} · أُرسلت في {formatDate(selected.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="rounded-lg border border-[rgba(255,158,87,0.12)] bg-[rgba(255,158,87,0.04)] p-3">
                  <p className="text-[11px] text-[#a08b77]">وصف المهمة</p>
                  <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-[#e8d6c3]">
                    {selected.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: "الجهة المنفذة", value: selected.assignee },
                    { label: "المكافأة", value: formatCurrency(selected.reward) },
                    { label: "الاستحقاق", value: dueLabel(selected.dueDate) },
                    { label: "الإنجاز", value: `${selected.progress}%` },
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

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#8d7965]">
                    <span>نسبة الإنجاز</span>
                    <span className="tabular-nums">{selected.progress}%</span>
                  </div>
                  <ProgressBar value={selected.progress} />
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
                        ملاحظة المراجعة: {selectedReport.reviewNote}
                      </p>
                    ) : null}

                    {selectedReport.status === "submitted" ? (
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setReview({ report: selectedReport, decision: "approved" });
                            setSelected(null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(79,209,165,0.28)] bg-[rgba(79,209,165,0.1)] px-3 py-1.5 text-[11px] font-medium text-[#8ee9c3]"
                        >
                          <Check size={12} /> اعتماد وتحويل المكافأة
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReview({ report: selectedReport, decision: "rejected" });
                            setSelected(null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(226,84,74,0.28)] bg-[rgba(226,84,74,0.08)] px-3 py-1.5 text-[11px] font-medium text-[#ff9d94]"
                        >
                          <X size={12} /> إعادة التقرير
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed border-[rgba(255,158,87,0.14)] px-3 py-4 text-center text-[11.5px] text-[#7d6a58]">
                    لا يوجد تقرير مرتبط بهذه المهمة بعد.
                  </p>
                )}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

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
