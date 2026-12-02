import { Landmark, ShieldCheck, Sparkles } from "lucide-react";
import type { PortalSnapshot } from "@/lib/portal-data";
import { timeAgo } from "@/lib/format";
import { EmptyState } from "./kit";

export function ActivityFeed({ items }: { items: PortalSnapshot["activity"] }) {
  if (!items.length) {
    return <EmptyState title="لا حركة مسجّلة بعد" description="ستظهر هنا كل الإجراءات بين الجهتين." />;
  }

  return (
    <ol className="relative space-y-0 px-4 py-2">
      {items.map((item, index) => {
        const Icon = item.actor === "ministry" ? Landmark : item.actor === "sector" ? ShieldCheck : Sparkles;
        const color =
          item.actor === "ministry" ? "#ffd7a8" : item.actor === "sector" ? "#ffb35c" : "#9cc4ff";
        return (
          <li key={item.id} className="relative flex gap-3 py-3">
            {index !== items.length - 1 ? (
              <span className="absolute right-[13px] top-10 h-[calc(100%-24px)] w-px bg-[rgba(255,158,87,0.12)]" />
            ) : null}
            <span
              className="relative z-10 grid h-[27px] w-[27px] shrink-0 place-items-center rounded-full border"
              style={{
                color,
                borderColor: `${color}44`,
                background: `${color}12`,
              }}
            >
              <Icon size={12} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] leading-snug text-[#e8d6c3]">{item.action}</p>
              {item.detail ? (
                <p className="mt-0.5 truncate text-[11px] text-[#8d7965]" title={item.detail}>
                  {item.detail}
                </p>
              ) : null}
              <p className="mt-1 text-[10px] text-[#6f5e4e]">{timeAgo(item.createdAt)}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
