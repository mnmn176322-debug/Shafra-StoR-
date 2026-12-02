const numberFormatter = new Intl.NumberFormat("en-US");

export function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) return "0";
  return numberFormatter.format(Math.round(value));
}

export function formatCurrency(value: number | null | undefined) {
  return `${formatNumber(value)} ر.س`;
}

export function formatCompactCurrency(value: number) {
  if (Math.abs(value) >= 1_000_000) {
    return `${(value / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 1 })} مليون ر.س`;
  }
  if (Math.abs(value) >= 1_000) {
    return `${(value / 1_000).toLocaleString("en-US", { maximumFractionDigits: 1 })} ألف ر.س`;
  }
  return formatCurrency(value);
}

const dateFormatter = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortDateFormatter = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
  day: "2-digit",
  month: "2-digit",
});

const monthFormatter = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
  month: "short",
});

const timeFormatter = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
  hour: "2-digit",
  minute: "2-digit",
});

export function toDate(value: string | Date | null | undefined) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string | Date | null | undefined) {
  const date = toDate(value);
  return date ? dateFormatter.format(date) : "—";
}

export function formatShortDate(value: string | Date | null | undefined) {
  const date = toDate(value);
  return date ? shortDateFormatter.format(date) : "—";
}

export function formatMonth(value: string | Date) {
  const date = toDate(value);
  return date ? monthFormatter.format(date) : "—";
}

export function formatTime(value: string | Date | null | undefined) {
  const date = toDate(value);
  return date ? timeFormatter.format(date) : "—";
}

export function timeAgo(value: string | Date | null | undefined) {
  const date = toDate(value);
  if (!date) return "—";
  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "الآن";
  if (minutes < 60) return `قبل ${formatNumber(minutes)} دقيقة`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `قبل ${formatNumber(hours)} ساعة`;
  const days = Math.round(hours / 24);
  if (days < 30) return `قبل ${formatNumber(days)} يوم`;
  const months = Math.round(days / 30);
  if (months < 12) return `قبل ${formatNumber(months)} شهر`;
  return `قبل ${formatNumber(Math.round(months / 12))} سنة`;
}

export function daysUntil(value: string | Date | null | undefined) {
  const date = toDate(value);
  if (!date) return null;
  const diff = Math.ceil((date.getTime() - Date.now()) / 86_400_000);
  return diff;
}

export function dueLabel(value: string | Date | null | undefined) {
  const days = daysUntil(value);
  if (days === null) return "بدون موعد";
  if (days < 0) return `متأخرة ${formatNumber(Math.abs(days))} يوم`;
  if (days === 0) return "تستحق اليوم";
  if (days === 1) return "تستحق غدًا";
  return `باقٍ ${formatNumber(days)} يوم`;
}

export const statusMeta: Record<
  string,
  { label: string; text: string; bg: string; border: string; dot: string }
> = {
  pending: {
    label: "جديدة",
    text: "#ffc98a",
    bg: "rgba(255, 179, 92, 0.10)",
    border: "rgba(255, 179, 92, 0.28)",
    dot: "#ffb35c",
  },
  in_progress: {
    label: "قيد التنفيذ",
    text: "#9cc4ff",
    bg: "rgba(127, 179, 255, 0.10)",
    border: "rgba(127, 179, 255, 0.28)",
    dot: "#7fb3ff",
  },
  submitted: {
    label: "بانتظار المراجعة",
    text: "#d5b3ff",
    bg: "rgba(185, 139, 255, 0.10)",
    border: "rgba(185, 139, 255, 0.28)",
    dot: "#b98bff",
  },
  approved: {
    label: "معتمدة",
    text: "#8ee9c3",
    bg: "rgba(79, 209, 165, 0.10)",
    border: "rgba(79, 209, 165, 0.28)",
    dot: "#4fd1a5",
  },
  rejected: {
    label: "معادة",
    text: "#ff9d94",
    bg: "rgba(226, 84, 74, 0.10)",
    border: "rgba(226, 84, 74, 0.3)",
    dot: "#e2544a",
  },
};

export const priorityMeta: Record<
  string,
  { label: string; text: string; bg: string; border: string }
> = {
  low: { label: "منخفضة", text: "#a7b4c4", bg: "rgba(167, 180, 196, 0.08)", border: "rgba(167,180,196,0.22)" },
  medium: { label: "متوسطة", text: "#9cc4ff", bg: "rgba(127, 179, 255, 0.08)", border: "rgba(127,179,255,0.24)" },
  high: { label: "عالية", text: "#ffc078", bg: "rgba(255, 179, 92, 0.10)", border: "rgba(255,179,92,0.26)" },
  critical: { label: "حرجة", text: "#ff9d94", bg: "rgba(226, 84, 74, 0.10)", border: "rgba(226,84,74,0.28)" },
};

export const methodLabel: Record<string, string> = {
  transfer: "تحويل بنكي",
  cash: "نقدًا",
  cheque: "شيك",
};

export const taskCategories = [
  "عمليات",
  "نائي",
  "ميم",
  "لام",
  "الدوريات",
  "الدعم",
  "تدقيق قضائي",
  "تحقيقات",
  "عمليات ميدانية",
  "تقارير",
  "إدارة الأصول",
  "متابعة قضائية",
  "عقود",
  "أرشفة",
  "تدريب",
  "تخطيط",
  "خدمة المراجعين",
  "تحليل",
];
