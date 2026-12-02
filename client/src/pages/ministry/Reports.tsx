import { useMemo, useState } from "react";
import { Check, ChevronDown, FileCheck2, FileText, Inbox, Wallet, X } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { EmptyState, PageHeader, Panel, StatusPill } from "@/components/kit";
import { ReviewReportDialog } from "@/components/dialogs";
import { buildStats, usePortal, type PortalSnapshot } from "@/lib/portal-data";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";

type Report = PortalSnapshot["reports"][number];

const filters = [
  { value: "all", label: "كل التقارير" },
  { value: "submitted", label: "بانتظار المراجعة" },
  { value: "approved", label: "معتمدة" },
  { value: "rejected", label: "معادة" },
];

export default function MinistryReports() {
  const { data, isLoading } = usePortal();
  const [filter, setFilter] = useState("submitted");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [review, setReview] = useState<{ report: Report; decision: "approved" | "rejected" } | null>(null);

  const stats = data ? buildStats(data) : null;
  const reports = useMemo(() => {
    if (!data) return [];
    return filter === "all" ? data.reports : data.reports.filter(report => report.status === filter);
  }, [data, filter]);

  return (
    <PortalShell portal="ministry">
      <div className="space-y-5">
        <PageHeader
          kicker="وزارة العدل · مراجعة التقارير"
          title="مراجعة تقارير القطاع"
          description="اقرأ التقرير، ثم اعتمده لتحويل المكافأة فورًا إلى سجل قبض القطاع، أو أعده بملاحظة واضحة."
        />

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              label: "بانتظار المراجعة",
              value: stats?.reportsAwaiting ?? 0,
              tone: "#d5b3ff",
              icon: Inbox,
              filter: "submitted",
            },
            {
              label: "تقارير معتمدة",
              value: stats?.reportsApproved ?? 0,
              tone: "#8ee9c3",
              icon: FileCheck2,
              filter: "approved",
            },
            {
              label: "مكافآت مرتبطة بالتقارير",
              value: stats?.rewardsTotal ?? 0,
              tone: "#ffb35c",
              icon: Wallet,
              filter: "all",
              currency: true,
            },
          ].map(item => (
            <button
              key={item.label}
              type="button"
              onClick={() => setFilter(item.filter)}
              className="panel panel-hover flex items-center justify-between gap-3 p-4 text-right"
            >
              <div>
                <p className="text-[11px] text-[#9c8874]">{item.label}</p>
                <p
                  className="mt-1.5 font-display text-[22px] font-extrabold tabular-nums"
                  style={{ color: item.tone }}
                >
                  {item.currency ? formatCurrency(item.value) : formatNumber(item.value)}
                </p>
              </div>
              <span
                className="grid h-9 w-9 place-items-center rounded-lg border"
                style={{ color: item.tone, borderColor: `${item.tone}33`, background: `${item.tone}12` }}
              >
                <item.icon size={16} />
              </span>
            </button>
          ))}
        </div>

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
          {isLoading ? (
            [0, 1, 2].map(index => (
              <div key={index} className="panel h-24 animate-pulse" />
            ))
          ) : reports.length ? (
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
                        <span>مقدّم التقرير: {report.submittedBy}</span>
                        <span>المكافأة: {formatCurrency(report.reward)}</span>
                        {report.reviewedAt ? <span>رُوجع في {formatDate(report.reviewedAt)}</span> : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {report.status === "submitted" ? (
                        <>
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
                        </>
                      ) : null}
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
                  </div>

                  {open ? (
                    <div className="border-t border-[rgba(255,158,87,0.09)] bg-[rgba(9,6,4,0.4)] px-4 py-3">
                      <p className="text-[11px] text-[#a08b77]">تفاصيل التقرير</p>
                      <p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-relaxed text-[#d9c7b4]">
                        {report.content}
                      </p>
                      {report.reviewNote ? (
                        <p className="mt-3 rounded-md border border-[rgba(255,158,87,0.14)] bg-[rgba(255,158,87,0.05)] px-3 py-2 text-[11.5px] text-[#d9b78f]">
                          ملاحظة المراجعة: {report.reviewNote}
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
                description="اختر تصنيفًا آخر أو انتظر وصول تقارير جديدة من القطاع."
              />
            </Panel>
          )}
        </div>
      </div>

      <ReviewReportDialog
        report={review?.report ?? null}
        decision={review?.decision ?? "approved"}
        open={Boolean(review)}
        onOpenChange={open => !open && setReview(null)}
      />
    </PortalShell>
  );
}
