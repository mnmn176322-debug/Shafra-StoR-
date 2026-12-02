import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowDownLeft, ArrowUpRight, Check, Loader2, Send, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import type { PortalSnapshot } from "@/lib/portal-data";
import { formatCurrency, formatDate, methodLabel, taskCategories } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field } from "./kit";

type Task = PortalSnapshot["tasks"][number];
type Report = PortalSnapshot["reports"][number];

function invalidatePortal(utils: ReturnType<typeof trpc.useUtils>) {
  void utils.portal.snapshot.invalidate();
}

export function CreateTaskDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const utils = trpc.useUtils();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("عمليات ميدانية");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "critical">("medium");
  const [reward, setReward] = useState("10000");
  const [assignee, setAssignee] = useState("فريق العمليات");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setDescription("");
    setCategory("عمليات ميدانية");
    setPriority("medium");
    setReward("10000");
    setAssignee("فريق العمليات");
    setDueDate("");
  }, [open]);

  const mutation = trpc.portal.createTask.useMutation({
    onSuccess: () => {
      toast.success("تم إرسال المهمة إلى القطاع");
      invalidatePortal(utils);
      onOpenChange(false);
    },
    onError: error => toast.error(error.message),
  });

  const submit = () => {
    const amount = Number(reward.replace(/[^\d]/g, ""));
    mutation.mutate({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      reward: Number.isFinite(amount) ? amount : 0,
      assignee: assignee.trim() || undefined,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-[rgba(255,158,87,0.18)] bg-[#0c0806] sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-lg text-[#fdf1e3]">إرسال مهمة جديدة</DialogTitle>
          <DialogDescription className="text-[12.5px] text-[#9c8874]">
            تُرسل المهمة مباشرة إلى قطاع IAA وتظهر في لوحة القطاع بحالة «جديدة».
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="عنوان المهمة" required className="sm:col-span-2">
            <Input
              value={title}
              onChange={event => setTitle(event.target.value)}
              placeholder="مثال: تدقيق ملفات القضايا المعلّقة"
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07]"
            />
          </Field>

          <Field label="وصف المهمة والمطلوب" required className="sm:col-span-2">
            <Textarea
              value={description}
              onChange={event => setDescription(event.target.value)}
              rows={3}
              placeholder="اكتب نطاق العمل والمخرجات المطلوبة وموعد التسليم…"
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07]"
            />
          </Field>

          <Field label="التصنيف" required>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full border-[rgba(255,158,87,0.18)] bg-[#100b07]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-[rgba(255,158,87,0.18)] bg-[#100b07]">
                {taskCategories.map(item => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="الأولوية" required>
            <Select
              value={priority}
              onValueChange={value => setPriority(value as typeof priority)}
            >
              <SelectTrigger className="w-full border-[rgba(255,158,87,0.18)] bg-[#100b07]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-[rgba(255,158,87,0.18)] bg-[#100b07]">
                <SelectItem value="low">منخفضة</SelectItem>
                <SelectItem value="medium">متوسطة</SelectItem>
                <SelectItem value="high">عالية</SelectItem>
                <SelectItem value="critical">حرجة</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field label="مكافأة المهمة (ر.س)" required hint="تُحوّل للقطاع بعد اعتماد التقرير.">
            <Input
              value={reward}
              onChange={event => setReward(event.target.value.replace(/[^\d]/g, ""))}
              inputMode="numeric"
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07] tabular-nums"
            />
          </Field>

          <Field label="الجهة المنفذة داخل القطاع">
            <Input
              value={assignee}
              onChange={event => setAssignee(event.target.value)}
              placeholder="فريق العمليات"
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07]"
            />
          </Field>

          <Field label="تاريخ الاستحقاق" className="sm:col-span-2">
            <Input
              type="date"
              value={dueDate}
              onChange={event => setDueDate(event.target.value)}
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07]"
            />
          </Field>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="text-[#b9a48f] hover:bg-[rgba(255,158,87,0.08)] hover:text-[#ffe3c6]"
          >
            إلغاء
          </Button>
          <Button
            onClick={submit}
            disabled={mutation.isPending}
            className="btn-ember border-0 font-semibold"
          >
            {mutation.isPending ? <Loader2 className="animate-spin" size={15} /> : <Send size={15} />}
            إرسال المهمة
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function SubmitReportDialog({
  task,
  open,
  onOpenChange,
}: {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const utils = trpc.useUtils();
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    if (!open || !task) return;
    setTitle(`تقرير ${task.title}`);
    setSummary("");
    setContent("");
  }, [open, task]);

  const mutation = trpc.portal.submitReport.useMutation({
    onSuccess: () => {
      toast.success("تم رفع التقرير إلى وزارة العدل");
      invalidatePortal(utils);
      onOpenChange(false);
    },
    onError: error => toast.error(error.message),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-[rgba(255,158,87,0.18)] bg-[#0c0806] sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-lg text-[#fdf1e3]">رفع تقرير المهمة</DialogTitle>
          <DialogDescription className="text-[12.5px] text-[#9c8874]">
            {task ? `${task.code} — ${task.title}` : "اختر مهمة أولًا"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Field label="عنوان التقرير" required>
            <Input
              value={title}
              onChange={event => setTitle(event.target.value)}
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07]"
            />
          </Field>
          <Field label="ملخص تنفيذي" required hint="سطران إلى ثلاثة توضح أهم النتائج.">
            <Textarea
              value={summary}
              onChange={event => setSummary(event.target.value)}
              rows={2}
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07]"
            />
          </Field>
          <Field label="تفاصيل التقرير" required hint="الإجراءات المنفذة، الأرقام، والملاحظات.">
            <Textarea
              value={content}
              onChange={event => setContent(event.target.value)}
              rows={6}
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07]"
            />
          </Field>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="text-[#b9a48f] hover:bg-[rgba(255,158,87,0.08)] hover:text-[#ffe3c6]"
          >
            إلغاء
          </Button>
          <Button
            onClick={() =>
              task &&
              mutation.mutate({
                taskId: task.id,
                title: title.trim(),
                summary: summary.trim(),
                content: content.trim(),
              })
            }
            disabled={mutation.isPending || !task}
            className="btn-ember border-0 font-semibold"
          >
            {mutation.isPending ? <Loader2 className="animate-spin" size={15} /> : <Send size={15} />}
            رفع التقرير
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ReviewReportDialog({
  report,
  decision,
  open,
  onOpenChange,
}: {
  report: Report | null;
  decision: "approved" | "rejected";
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const utils = trpc.useUtils();
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!open) return;
    setNote("");
  }, [open]);

  const mutation = trpc.portal.reviewReport.useMutation({
    onSuccess: () => {
      toast.success(decision === "approved" ? "تم اعتماد التقرير وتحويل المكافأة" : "تمت إعادة التقرير للقطاع");
      invalidatePortal(utils);
      onOpenChange(false);
    },
    onError: error => toast.error(error.message),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-[rgba(255,158,87,0.18)] bg-[#0c0806] sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-lg text-[#fdf1e3]">
            {decision === "approved" ? "اعتماد التقرير وتحويل المكافأة" : "إعادة التقرير إلى القطاع"}
          </DialogTitle>
          <DialogDescription className="text-[12.5px] text-[#9c8874]">
            {report ? `${report.code} — ${report.title}` : ""}
          </DialogDescription>
        </DialogHeader>

        {report ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-[rgba(255,158,87,0.12)] bg-[rgba(255,158,87,0.04)] p-3">
              <p className="text-[11px] text-[#a08b77]">ملخص التقرير</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#e8d6c3]">{report.summary}</p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-[#9c8874]">
                <span>مقدّم التقرير: {report.submittedBy}</span>
                <span>تاريخ الإرسال: {formatDate(report.createdAt)}</span>
              </div>
            </div>

            {decision === "approved" ? (
              <div className="flex items-center justify-between rounded-lg border border-[rgba(79,209,165,0.22)] bg-[rgba(79,209,165,0.07)] px-3 py-2.5">
                <span className="text-[12px] text-[#b7e8d6]">المبلغ الذي سيُحوّل للقطاع</span>
                <span className="font-display text-[15px] font-bold text-[#8ee9c3]">
                  {formatCurrency(report.reward)}
                </span>
              </div>
            ) : null}

            <Field
              label="ملاحظة المراجعة"
              required={decision === "rejected"}
              hint={
                decision === "approved"
                  ? "اختياري: ملاحظة تظهر للقطاع مع الاعتماد."
                  : "مطلوبة: وضّح ما ينقص التقرير ليُعاد للقطاع."
              }
            >
              <Textarea
                value={note}
                onChange={event => setNote(event.target.value)}
                rows={3}
                placeholder={
                  decision === "approved"
                    ? "تقرير مكتمل، تم الاعتماد…"
                    : "يلزم إرفاق المحاضر وأرقام القضايا…"
                }
                className="border-[rgba(255,158,87,0.18)] bg-[#100b07]"
              />
            </Field>
          </div>
        ) : null}

        <DialogFooter className="gap-2">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="text-[#b9a48f] hover:bg-[rgba(255,158,87,0.08)] hover:text-[#ffe3c6]"
          >
            إلغاء
          </Button>
          <Button
            onClick={() =>
              report && mutation.mutate({ id: report.id, decision, note: note.trim() || undefined })
            }
            disabled={mutation.isPending}
            className={
              decision === "approved"
                ? "border-0 bg-[#2f9e79] font-semibold text-[#04120d] hover:bg-[#37b78c]"
                : "border border-[rgba(226,84,74,0.35)] bg-[rgba(226,84,74,0.14)] font-semibold text-[#ffb3ab] hover:bg-[rgba(226,84,74,0.22)]"
            }
          >
            {mutation.isPending ? (
              <Loader2 className="animate-spin" size={15} />
            ) : decision === "approved" ? (
              <Check size={15} />
            ) : (
              <X size={15} />
            )}
            {decision === "approved" ? "اعتماد وتحويل" : "إعادة التقرير"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ReceiptDialog({
  open,
  onOpenChange,
  budgetNames,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budgetNames: string[];
}) {
  const utils = trpc.useUtils();
  const [direction, setDirection] = useState<"in" | "out">("out");
  const [category, setCategory] = useState(budgetNames[0] ?? "العمليات الميدانية");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"transfer" | "cash" | "cheque">("transfer");
  const [reference, setReference] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!open) return;
    setDirection("out");
    setCategory(budgetNames[0] ?? "العمليات الميدانية");
    setAmount("");
    setMethod("transfer");
    setReference("");
    setDescription("");
  }, [open, budgetNames]);

  const mutation = trpc.portal.createReceipt.useMutation({
    onSuccess: () => {
      toast.success("تم تسجيل القيد في سجل القبض");
      invalidatePortal(utils);
      onOpenChange(false);
    },
    onError: error => toast.error(error.message),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-[rgba(255,158,87,0.18)] bg-[#0c0806] sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-lg text-[#fdf1e3]">تسجيل قيد مالي</DialogTitle>
          <DialogDescription className="text-[12.5px] text-[#9c8874]">
            كل قيد يُسجّل في سجل القبض ويحدّث الميزانية تلقائيًا.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="نوع القيد" required className="sm:col-span-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDirection("in")}
                data-active={direction === "in"}
                className="nav-pill flex items-center justify-center gap-2 rounded-lg border border-[rgba(255,158,87,0.16)] px-3 py-2 text-[12.5px]"
              >
                <ArrowDownLeft size={14} /> قبض وارد
              </button>
              <button
                type="button"
                onClick={() => setDirection("out")}
                data-active={direction === "out"}
                className="nav-pill flex items-center justify-center gap-2 rounded-lg border border-[rgba(255,158,87,0.16)] px-3 py-2 text-[12.5px]"
              >
                <ArrowUpRight size={14} /> صرف / مصروف
              </button>
            </div>
          </Field>

          <Field label="البند / التصنيف" required>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full border-[rgba(255,158,87,0.18)] bg-[#100b07]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-[rgba(255,158,87,0.18)] bg-[#100b07]">
                {[...new Set([...budgetNames, "مكافأة مهمة", "تمويل ربع سنوي"])].map(name => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="المبلغ (ر.س)" required>
            <Input
              value={amount}
              onChange={event => setAmount(event.target.value.replace(/[^\d]/g, ""))}
              inputMode="numeric"
              placeholder="0"
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07] tabular-nums"
            />
          </Field>

          <Field label="طريقة الدفع" required>
            <Select value={method} onValueChange={value => setMethod(value as typeof method)}>
              <SelectTrigger className="w-full border-[rgba(255,158,87,0.18)] bg-[#100b07]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-[rgba(255,158,87,0.18)] bg-[#100b07]">
                {Object.entries(methodLabel).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="رقم المرجع" required>
            <Input
              value={reference}
              onChange={event => setReference(event.target.value)}
              placeholder="EXP-2211"
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07]"
            />
          </Field>

          <Field label="وصف الحركة" required className="sm:col-span-2">
            <Input
              value={description}
              onChange={event => setDescription(event.target.value)}
              placeholder="مثال: مصروفات نقل الفرق الميدانية"
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07]"
            />
          </Field>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="text-[#b9a48f] hover:bg-[rgba(255,158,87,0.08)] hover:text-[#ffe3c6]"
          >
            إلغاء
          </Button>
          <Button
            onClick={() =>
              mutation.mutate({
                direction,
                category,
                amount: Number(amount || 0),
                method,
                reference: reference.trim(),
                description: description.trim(),
              })
            }
            disabled={mutation.isPending}
            className="btn-ember border-0 font-semibold"
          >
            {mutation.isPending ? <Loader2 className="animate-spin" size={15} /> : <Check size={15} />}
            حفظ القيد
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TransferDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const utils = trpc.useUtils();
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("تمويل ربع سنوي");
  const [reference, setReference] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!open) return;
    setAmount("");
    setCategory("تمويل ربع سنوي");
    setReference("");
    setDescription("");
  }, [open]);

  const mutation = trpc.portal.transferFunds.useMutation({
    onSuccess: () => {
      toast.success("تم تحويل المبلغ إلى سجل قبض القطاع");
      invalidatePortal(utils);
      onOpenChange(false);
    },
    onError: error => toast.error(error.message),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-[rgba(255,158,87,0.18)] bg-[#0c0806] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-lg text-[#fdf1e3]">تحويل مبلغ إلى القطاع</DialogTitle>
          <DialogDescription className="text-[12.5px] text-[#9c8874]">
            يُسجّل التحويل فورًا في سجل قبض القطاع ويظهر في رصيده المتاح.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="المبلغ (ر.س)" required>
            <Input
              value={amount}
              onChange={event => setAmount(event.target.value.replace(/[^\d]/g, ""))}
              inputMode="numeric"
              placeholder="0"
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07] tabular-nums"
            />
          </Field>

          <Field label="نوع التمويل" required>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full border-[rgba(255,158,87,0.18)] bg-[#100b07]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-[rgba(255,158,87,0.18)] bg-[#100b07]">
                {["تمويل ربع سنوي", "دعم تشغيلي", "مكافأة مهمة", "تمويل طارئ"].map(name => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="رقم المرجع" required className="sm:col-span-2">
            <Input
              value={reference}
              onChange={event => setReference(event.target.value)}
              placeholder="TRF-2026-118"
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07]"
            />
          </Field>

          <Field label="وصف التحويل" required className="sm:col-span-2">
            <Input
              value={description}
              onChange={event => setDescription(event.target.value)}
              placeholder="مثال: تمويل تشغيلي للربع الرابع"
              className="border-[rgba(255,158,87,0.18)] bg-[#100b07]"
            />
          </Field>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="text-[#b9a48f] hover:bg-[rgba(255,158,87,0.08)] hover:text-[#ffe3c6]"
          >
            إلغاء
          </Button>
          <Button
            onClick={() =>
              mutation.mutate({
                amount: Number(amount || 0),
                category,
                reference: reference.trim(),
                description: description.trim(),
              })
            }
            disabled={mutation.isPending}
            className="btn-ember border-0 font-semibold"
          >
            {mutation.isPending ? <Loader2 className="animate-spin" size={15} /> : <Send size={15} />}
            تحويل المبلغ
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
