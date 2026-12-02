import { FormEvent, useMemo, useState } from "react";
import { ArrowRight, KeyRound, Landmark, Loader2, ShieldCheck } from "lucide-react";
import { Link, useLocation } from "wouter";
import { MinistryEmblem, SectorEmblem, Wordmark } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

type Portal = "ministry" | "sector";

export default function PortalLogin() {
  const [, navigate] = useLocation();
  const portal = useMemo<Portal>(() => (new URLSearchParams(window.location.search).get("role") === "ministry" ? "ministry" : "sector"), []);
  const [password, setPassword] = useState("");
  const login = trpc.portal.login.useMutation({
    onSuccess: () => {
      sessionStorage.setItem(`iaa-auth-${portal}`, "1");
      navigate(portal === "ministry" ? "/ministry" : "/sector");
    },
    onError: error => toast.error(error.message),
  });
  const isMinistry = portal === "ministry";

  function submit(event: FormEvent) {
    event.preventDefault();
    login.mutate({ portal, password });
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 hero-glow" />
      <div className="relative z-10 w-full max-w-md">
        <Link href="/" className="mb-8 block text-center"><Wordmark compact /></Link>
        <div className="panel p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-2xl border border-[rgba(255,158,87,0.2)] bg-[#120c08]">
              {isMinistry ? <MinistryEmblem size={52} /> : <SectorEmblem size={52} />}
            </div>
            <div>
              <p className="kicker">تسجيل دخول آمن</p>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-[#fdf1e3]">{isMinistry ? "وزارة العدل" : "قطاع IAA"}</h1>
              <p className="mt-1 text-xs text-[#9c8874]">دخول مركز العمليات</p>
            </div>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <label className="block text-right">
              <span className="mb-1.5 block text-xs text-[#c9b29b]">كلمة المرور</span>
              <div className="relative">
                <KeyRound size={15} className="absolute right-3 top-3 text-[#8d7965]" />
                <Input autoFocus type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="••••••" className="h-11 border-[rgba(255,158,87,0.18)] bg-[#100b07] pr-10 text-right" />
              </div>
            </label>
            <Button type="submit" disabled={login.isPending || !password} className="btn-ember h-11 w-full border-0 font-bold">
              {login.isPending ? <Loader2 size={16} className="animate-spin" /> : isMinistry ? <Landmark size={16} /> : <ShieldCheck size={16} />}
              دخول {isMinistry ? "بوابة الوزارة" : "بوابة IAA"}
              <ArrowRight size={15} />
            </Button>
          </form>
          <p className="mt-5 text-center text-[11px] text-[#6f5e4e]">كلمة المرور الافتراضية: 123456</p>
        </div>
      </div>
    </div>
  );
}
