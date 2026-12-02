import { cn } from "@/lib/utils";

type EmblemProps = {
  className?: string;
  size?: number;
  muted?: boolean;
};

/** شعار وزارة العدل: ميزان داخل ميدالية ذهبية. */
export function MinistryEmblem({ className, size = 96, muted = false }: EmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id="moj-gold" x1="18" y1="10" x2="80" y2="88" gradientUnits="userSpaceOnUse">
          <stop stopColor={muted ? "#C9A882" : "#FFE2B8"} />
          <stop offset="0.45" stopColor={muted ? "#B0885A" : "#FFAE5C"} />
          <stop offset="1" stopColor={muted ? "#7A5836" : "#C25A0E"} />
        </linearGradient>
        <radialGradient id="moj-core" cx="0.5" cy="0.42" r="0.6">
          <stop stopColor={muted ? "#2A1D12" : "#3A2110"} />
          <stop offset="1" stopColor="#0B0705" />
        </radialGradient>
      </defs>

      <path
        d="M48 4.5 78.5 17v29.6c0 18.6-12.3 33.7-30.5 44.9C29.8 80.3 17.5 65.2 17.5 46.6V17L48 4.5Z"
        fill="url(#moj-core)"
        stroke="url(#moj-gold)"
        strokeWidth="1.4"
      />
      <path
        d="M48 11 72.5 21v25.4c0 15.5-10.1 28.3-24.5 38.1C33.6 74.7 23.5 61.9 23.5 46.4V21L48 11Z"
        stroke="url(#moj-gold)"
        strokeOpacity="0.45"
        strokeWidth="0.9"
        strokeDasharray="2 4"
      />

      <g stroke="url(#moj-gold)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M48 27v34" />
        <path d="M31 61h34" />
        <path d="M35 66h26" strokeWidth="1.6" />
        <path d="M29 35h38" />
        <path d="M29 35l-8 12h16l-8-12Z" fill="url(#moj-gold)" fillOpacity="0.14" />
        <path d="M67 35l-8 12h16l-8-12Z" fill="url(#moj-gold)" fillOpacity="0.14" />
        <path d="M21 47a8 8 0 0 0 16 0" strokeWidth="1.7" />
        <path d="M59 47a8 8 0 0 0 16 0" strokeWidth="1.7" />
      </g>
      <circle cx="48" cy="26" r="3.1" fill="url(#moj-gold)" />
      <path d="M42 22.5h12" stroke="url(#moj-gold)" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/** شعار قطاع IAA: حرف IAA داخل درع سداسي. */
export function SectorEmblem({ className, size = 96, muted = false }: EmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id="iaa-copper" x1="14" y1="8" x2="84" y2="88" gradientUnits="userSpaceOnUse">
          <stop stopColor={muted ? "#D7B491" : "#FFD6A5"} />
          <stop offset="0.5" stopColor={muted ? "#A97C4E" : "#FF8A2B"} />
          <stop offset="1" stopColor={muted ? "#6E4A2A" : "#A8410A"} />
        </linearGradient>
        <radialGradient id="iaa-core" cx="0.5" cy="0.35" r="0.7">
          <stop stopColor={muted ? "#241A12" : "#331D0E"} />
          <stop offset="1" stopColor="#0B0705" />
        </radialGradient>
      </defs>

      <path
        d="M48 4 84 25v46L48 92 12 71V25L48 4Z"
        fill="url(#iaa-core)"
        stroke="url(#iaa-copper)"
        strokeWidth="1.4"
      />
      <path
        d="M48 12.5 76.5 29v38L48 83.5 19.5 67V29L48 12.5Z"
        stroke="url(#iaa-copper)"
        strokeOpacity="0.4"
        strokeWidth="0.9"
        strokeDasharray="2 4"
      />
      <path d="M32 34v28M64 34v28" stroke="url(#iaa-copper)" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      <text
        x="48"
        y="56"
        textAnchor="middle"
        fontFamily="Tajawal, IBM Plex Sans Arabic, sans-serif"
        fontSize="24"
        fontWeight="800"
        letterSpacing="1.5"
        fill="url(#iaa-copper)"
      >
        IAA
      </text>
      <path d="M38 66h20" stroke="url(#iaa-copper)" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
      <circle cx="48" cy="23.5" r="2" fill="url(#iaa-copper)" />
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid h-11 w-11 place-items-center rounded-xl border border-[rgba(255,158,87,0.24)] bg-[#120c08]">
        <MinistryEmblem size={26} />
        <span className="absolute -bottom-1 -left-1 grid h-6 w-6 place-items-center rounded-lg border border-[rgba(255,158,87,0.24)] bg-[#0d0906]">
          <SectorEmblem size={16} />
        </span>
      </div>
      <div className="leading-tight">
        <p className="font-display text-[15px] font-bold tracking-tight text-[#ffe8d1]">
          بوابة العمليات
        </p>
        <p className="text-[10px] tracking-[0.22em] text-[#9c8874]">
          {compact ? "MINISTRY × SECTOR" : "وزارة العدل × قطاع IAA"}
        </p>
      </div>
    </div>
  );
}

export function EmblemTile({
  variant,
  size = 64,
}: {
  variant: "ministry" | "sector";
  size?: number;
}) {
  return (
    <div
      className={cn(
        "relative grid place-items-center rounded-2xl border bg-[#0f0a07]",
        variant === "ministry"
          ? "border-[rgba(255,196,130,0.22)] shadow-[0_0_50px_-20px_rgba(255,196,130,0.55)]"
          : "border-[rgba(255,138,43,0.22)] shadow-[0_0_50px_-20px_rgba(255,138,43,0.55)]"
      )}
      style={{ width: size, height: size }}
    >
      {variant === "ministry" ? (
        <MinistryEmblem size={size * 0.68} />
      ) : (
        <SectorEmblem size={size * 0.68} />
      )}
    </div>
  );
}
