import { useEffect, useState } from "react";
import { Bot, CheckCircle2, KeyRound, Save, Server, Shield, RefreshCw } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader, Panel, PanelHeader } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function DiscordSettings() {
  const utils = trpc.useUtils();
  const config = trpc.portal.discordConfig.useQuery();
  const [guildId, setGuildId] = useState("");
  const [roleId, setRoleId] = useState("");
  const [botToken, setBotToken] = useState("");
  useEffect(() => { if (config.data) { setGuildId(config.data.guildId); setRoleId(config.data.roleId); } }, [config.data]);
  const save = trpc.portal.saveDiscordConfig.useMutation({ onSuccess: () => { toast.success("تم حفظ إعدادات Discord"); setBotToken(""); void utils.portal.discordConfig.invalidate(); }, onError: error => toast.error(error.message) });
  const sync = trpc.portal.syncDiscordMembers.useMutation({ onSuccess: result => { toast.success(`تمت مزامنة ${result.count} عضوًا`); void utils.portal.snapshot.invalidate(); }, onError: error => toast.error(error.message) });

  return <PortalShell portal="sector"><div className="space-y-5"><PageHeader kicker="قطاع IAA · الإعدادات" title="ربط مركز العمليات بـ Discord" description="أدخل بيانات البوت والسيرفر والرتبة. التوكن يُحفظ في الخادم فقط ولا يظهر في الواجهة أو التقارير." />
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <Panel><PanelHeader title="بيانات الربط" subtitle="Discord Bot API" icon={Bot} /><div className="space-y-4 p-4 sm:p-5"><Field icon={KeyRound} label="توكن البوت" hint={config.data?.hasToken ? `محفوظ ${config.data.tokenPreview}` : "لا تشارك التوكن مع أحد"}><Input type="password" value={botToken} onChange={event => setBotToken(event.target.value)} placeholder={config.data?.hasToken ? "اتركه فارغًا للإبقاء على التوكن" : "ضع Bot Token هنا"} className="border-[rgba(255,158,87,0.18)] bg-[#100b07]" /></Field><Field icon={Server} label="ID السيرفر (Guild ID)"><Input value={guildId} onChange={event => setGuildId(event.target.value)} placeholder="مثال: 123456789012345678" className="border-[rgba(255,158,87,0.18)] bg-[#100b07]" /></Field><Field icon={Shield} label="ID الرتبة المطلوبة"><Input value={roleId} onChange={event => setRoleId(event.target.value)} placeholder="أعضاء رتبة العمليات" className="border-[rgba(255,158,87,0.18)] bg-[#100b07]" /></Field><div className="flex flex-wrap gap-2 pt-2"><Button type="button" onClick={() => save.mutate({ guildId, roleId, botToken: botToken || undefined })} disabled={save.isPending} className="btn-ember border-0 font-bold"><Save size={15} /> حفظ الإعدادات</Button><Button type="button" variant="outline" onClick={() => sync.mutate()} disabled={sync.isPending || !config.data?.configured} className="border-[rgba(255,158,87,0.18)] bg-transparent text-[#ffd7ae]"><RefreshCw size={15} className={sync.isPending ? "animate-spin" : ""} /> مزامنة الآن</Button></div></div></Panel>
      <Panel><PanelHeader title="متطلبات البوت" subtitle="صلاحيات Discord اللازمة" icon={CheckCircle2} /><div className="space-y-3 p-4 text-xs leading-relaxed text-[#a6907c]"><Check text="ضع البوت داخل السيرفر المطلوب." /><Check text="فعّل Server Members Intent من Developer Portal." /><Check text="أعطِ البوت صلاحية View Server و View Channels." /><Check text="استخدم ID الرتبة التي تريد ظهور حامليها في التقارير." /><div className="mt-4 rounded-lg border border-[rgba(255,158,87,0.13)] bg-[rgba(255,158,87,0.05)] p-3 text-[11px] text-[#d9b78f]">بعد الحفظ اضغط «مزامنة الآن» وسيظهر أفراد الرتبة في مركز العمليات.</div></div></Panel>
    </div></div></PortalShell>;
}
function Field({ icon: Icon, label, hint, children }: { icon: typeof Bot; label: string; hint?: string; children: React.ReactNode }) { return <label className="block"><span className="mb-1.5 flex items-center gap-2 text-xs font-medium text-[#d9c2aa]"><Icon size={14} className="text-[#ffb35c]" />{label}</span>{children}{hint ? <span className="mt-1 block text-[10px] text-[#7d6a58]">{hint}</span> : null}</label>; }
function Check({ text }: { text: string }) { return <p className="flex items-start gap-2"><CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[#8ee9c3]" />{text}</p>; }
