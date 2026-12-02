import { useMemo, useState } from "react";
import { Activity, BadgeCheck, Bot, FileText, Radio, RefreshCw, Shield, Users } from "lucide-react";
import { Link } from "wouter";
import { PortalShell } from "@/components/PortalShell";
import { EmptyState, PageHeader, Panel, PanelHeader, StatusPill } from "@/components/kit";
import { usePortal } from "@/lib/portal-data";
import { formatDate, formatNumber } from "@/lib/format";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const units = ["الكل", "عمليات", "نائي", "ميم", "لام", "الدوريات", "التحقيق", "الدعم"];

export default function OperationsCenter() {
  const { data, refetch } = usePortal();
  const [unit, setUnit] = useState("الكل");
  const sync = trpc.portal.syncDiscordMembers.useMutation({
    onSuccess: result => { toast.success(`تمت مزامنة ${result.count} عضوًا`); void refetch(); },
    onError: error => toast.error(error.message),
  });
  const reports = useMemo(() => {
    if (!data) return [];
    if (unit === "الكل") return data.reports;
    const taskIds = new Set(data.tasks.filter(task => task.category === unit || task.assignee.includes(unit)).map(task => task.id));
    return data.reports.filter(report => report.taskId && taskIds.has(report.taskId));
  }, [data, unit]);

  return (
    <PortalShell portal="sector">
      <div className="space-y-5">
        <PageHeader
          kicker="قطاع IAA · مركز العمليات"
          title="تقارير العساكر والعمليات"
          description="لوحة موزعة حسب الوحدات: عمليات، نائي، ميم، لام وبقية الشعب. أعضاء رتبة العمليات يُسحبون من Discord ويظهرون هنا تلقائيًا."
          actions={<button type="button" onClick={() => sync.mutate()} disabled={sync.isPending} className="btn-ember inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold"><RefreshCw size={15} className={sync.isPending ? "animate-spin" : ""} /> مزامنة Discord</button>}
        />

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric icon={FileText} label="إجمالي التقارير" value={formatNumber(data?.reports.length ?? 0)} tone="#ffd0a0" />
          <Metric icon={Users} label="أعضاء رتبة العمليات" value={formatNumber(data?.discord.memberCount ?? 0)} tone="#8ee9c3" />
          <Metric icon={Radio} label="تقارير بانتظار المراجعة" value={formatNumber(data?.reports.filter(report => report.status === "submitted").length ?? 0)} tone="#d5b3ff" />
          <Metric icon={Bot} label="حالة الربط" value={data?.discord.configured ? "متصل" : "غير مضبوط"} tone={data?.discord.configured ? "#8ee9c3" : "#ffb35c"} />
        </div>

        <Panel>
          <PanelHeader title="توزيع التقارير حسب الوحدة" subtitle="اختر الشعبة لعرض تقاريرها فقط" icon={Activity} action={<Link href="/sector/settings" className="text-xs text-[#ffb35c] hover:text-[#ffe0bd]">إعدادات الربط</Link>} />
          <div className="flex flex-wrap gap-2 px-4 pb-4">
            {units.map(item => <button key={item} type="button" onClick={() => setUnit(item)} data-active={unit === item} className="nav-pill rounded-full border border-[rgba(255,158,87,0.14)] px-3 py-1.5 text-xs">{item}</button>)}
          </div>
        </Panel>

        <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
          <Panel>
            <PanelHeader title={`تقارير ${unit}`} subtitle={`${formatNumber(reports.length)} تقرير`} icon={FileText} />
            {reports.length ? <div className="divide-y divide-[rgba(255,158,87,0.08)]">{reports.map(report => <div key={report.id} className="p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><span className="font-mono text-[10px] text-[#8d7965]">{report.code}</span><StatusPill status={report.status} /></div><span className="text-[10.5px] text-[#6f5e4e]">{formatDate(report.createdAt)}</span></div><h3 className="mt-2 font-display text-sm font-bold text-[#f7e7d6]">{report.title}</h3><p className="mt-1 text-xs leading-relaxed text-[#9c8874]">{report.summary}</p><p className="mt-2 text-[10.5px] text-[#7d6a58]">المعدّ: {report.submittedBy}</p></div>)}</div> : <EmptyState icon={FileText} title="لا توجد تقارير" description="ارفع تقريرًا من صفحة التقارير أو غيّر الوحدة." />}
          </Panel>
          <Panel>
            <PanelHeader title="أفراد رتبة العمليات" subtitle="من Discord" icon={Shield} />
            {data?.discordMembers.length ? <div className="divide-y divide-[rgba(255,158,87,0.08)]">{data.discordMembers.map(member => <div key={member.discordId} className="flex items-center gap-3 px-4 py-3"><div className="grid h-8 w-8 place-items-center rounded-full border border-[rgba(255,158,87,0.2)] bg-[#1b1009] text-xs font-bold text-[#ffb35c]">{member.displayName.slice(0, 1)}</div><div className="min-w-0"><p className="truncate text-xs font-medium text-[#ead8c6]">{member.displayName}</p><p className="text-[10px] text-[#7d6a58]">@{member.username}</p></div><BadgeCheck size={14} className="ms-auto text-[#8ee9c3]" /></div>)}</div> : <EmptyState icon={Users} title="لا يوجد أعضاء بعد" description="اضبط الربط من الإعدادات ثم اضغط مزامنة Discord." />}
          </Panel>
        </div>
      </div>
    </PortalShell>
  );
}

function Metric({ icon: Icon, label, value, tone }: { icon: typeof FileText; label: string; value: string; tone: string }) {
  return <div className="panel p-4"><div className="flex items-center justify-between"><p className="text-[11px] text-[#9c8874]">{label}</p><Icon size={16} style={{ color: tone }} /></div><p className="mt-1.5 font-display text-2xl font-extrabold" style={{ color: tone }}>{value}</p></div>;
}
