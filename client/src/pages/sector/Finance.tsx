import { useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, PieChart, Plus, Receipt, Wallet } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { EmptyState, PageHeader, Panel, PanelHeader, StatCard } from "@/components/kit";
import { BudgetBars } from "@/components/charts";
import { ReceiptDialog } from "@/components/dialogs";
import { buildStats, usePortal } from "@/lib/portal-data";
import { formatCurrency, formatDate, formatNumber, methodLabel } from "@/lib/format";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const directionFilters = [
  { value: "all", label: "كل الحركات" },
  { value: "in", label: "قبض وارد" },
  { value: "out", label: "صرف" },
];

export default function SectorFinance() {
  const { data } = usePortal();
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [direction, setDirection] = useState("all");

  const stats = data ? buildStats(data) : null;
  const receipts = useMemo(() => {
    if (!data) return [];
    return direction === "all"
      ? data.receipts
      : data.receipts.filter(receipt => receipt.direction === direction);
  }, [data, direction]);

  return (
    <PortalShell portal="sector">
      <div className="space-y-5">
        <PageHeader
          kicker="قطاع IAA · المالية"
          title="سجل القبض والميزانية"
          description="كل مبلغ يدخل القطاع يُسجّل بقيد قبض، وكل مصروف يُخصم من بنده في الميزانية."
          actions={
            <button
              type="button"
              onClick={() => setReceiptOpen(true)}
              className="btn-ember inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[12.5px] font-bold"
            >
              <Plus size={15} /> تسجيل قيد
            </button>
          }
        />

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="الرصيد المتاح"
            value={stats ? formatCurrency(stats.balance) : "—"}
            hint="الوارد ناقص المصروف"
            icon={Wallet}
            tone="green"
          />
          <StatCard
            label="إجمالي الوارد"
            value={stats ? formatCurrency(stats.totalIn) : "—"}
            hint={stats ? `منها ${formatCurrency(stats.rewardsTotal)} مكافآت` : undefined}
            icon={ArrowDownLeft}
            tone="blue"
          />
          <StatCard
            label="إجمالي المصروف"
            value={stats ? formatCurrency(stats.totalOut) : "—"}
            hint="مسجّل في القبوض"
            icon={ArrowUpRight}
            tone="red"
          />
          <StatCard
            label="استخدام الميزانية"
            value={stats ? `${stats.budgetUsage}%` : "—"}
            hint={stats ? `المتبقي ${formatCurrency(stats.budgetRemaining)}` : undefined}
            icon={PieChart}
            tone="ember"
          />
        </div>

        <Tabs defaultValue="receipts">
          <TabsList className="h-10 border border-[rgba(255,158,87,0.14)] bg-[rgba(12,8,6,0.8)] p-1">
            <TabsTrigger
              value="receipts"
              className="data-[state=active]:bg-[rgba(255,122,24,0.16)] data-[state=active]:text-[#ffd7ae] data-[state=active]:shadow-none"
            >
              <Receipt size={13} /> سجل القبض
            </TabsTrigger>
            <TabsTrigger
              value="budget"
              className="data-[state=active]:bg-[rgba(255,122,24,0.16)] data-[state=active]:text-[#ffd7ae] data-[state=active]:shadow-none"
            >
              <PieChart size={13} /> الميزانية
            </TabsTrigger>
          </TabsList>

          <TabsContent value="receipts" className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {directionFilters.map(item => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setDirection(item.value)}
                  data-active={direction === item.value}
                  className="nav-pill rounded-full border border-[rgba(255,158,87,0.12)] px-3.5 py-1.5 text-[11.5px]"
                >
                  {item.label}
                </button>
              ))}
              <span className="ms-auto text-[11px] text-[#8d7965]">
                {formatNumber(receipts.length)} حركة
              </span>
            </div>

            <Panel>
              <div className="overflow-x-auto">
                <table className="table-ember">
                  <thead>
                    <tr>
                      <th>القيد</th>
                      <th>النوع</th>
                      <th>التصنيف</th>
                      <th>المرجع</th>
                      <th>الطريقة</th>
                      <th>المبلغ</th>
                      <th>التاريخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {receipts.map(receipt => (
                      <tr key={receipt.id}>
                        <td>
                          <p className="font-mono text-[10px] text-[#7d6a58]">{receipt.code}</p>
                          <p className="mt-0.5 max-w-[280px] truncate text-[11.5px] text-[#e8d6c3]">
                            {receipt.description}
                          </p>
                        </td>
                        <td>
                          <span
                            className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-[10.5px]"
                            style={
                              receipt.direction === "in"
                                ? { color: "#8ee9c3", borderColor: "rgba(79,209,165,0.28)", background: "rgba(79,209,165,0.08)" }
                                : { color: "#ff9d94", borderColor: "rgba(226,84,74,0.28)", background: "rgba(226,84,74,0.08)" }
                            }
                          >
                            {receipt.direction === "in" ? <ArrowDownLeft size={10} /> : <ArrowUpRight size={10} />}
                            {receipt.direction === "in" ? "قبض" : "صرف"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap text-[11px] text-[#a08b77]">{receipt.category}</td>
                        <td className="whitespace-nowrap font-mono text-[10px] text-[#7d6a58]">
                          {receipt.reference}
                        </td>
                        <td className="whitespace-nowrap text-[11px] text-[#a08b77]">
                          {methodLabel[receipt.method]}
                        </td>
                        <td
                          className="whitespace-nowrap tabular-nums text-[11.5px] font-semibold"
                          style={{ color: receipt.direction === "in" ? "#8ee9c3" : "#ffb3ab" }}
                        >
                          {receipt.direction === "in" ? "+" : "−"}
                          {formatCurrency(receipt.amount)}
                        </td>
                        <td className="whitespace-nowrap text-[10.5px] text-[#8d7965]">
                          {formatDate(receipt.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!receipts.length ? <EmptyState icon={Receipt} title="لا حركات في هذا التصنيف" /> : null}
            </Panel>
          </TabsContent>

          <TabsContent value="budget" className="mt-4">
            <div className="grid gap-4 xl:grid-cols-[1fr_1.5fr]">
              <Panel>
                <PanelHeader title="استهلاك البنود" subtitle="السنة المالية 2026" icon={PieChart} />
                <div className="p-4">{data ? <BudgetBars lines={data.budget} /> : null}</div>
              </Panel>

              <Panel>
                <PanelHeader title="تفاصيل الميزانية" subtitle="المخصص والمصروف والمتبقي لكل بند" icon={Wallet} />
                <div className="overflow-x-auto">
                  <table className="table-ember">
                    <thead>
                      <tr>
                        <th>البند</th>
                        <th>المخصص</th>
                        <th>المصروف</th>
                        <th>المتبقي</th>
                        <th>النسبة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data?.budget.map(line => {
                        const usage = line.allocated
                          ? Math.min(100, Math.round((line.spent / line.allocated) * 100))
                          : 0;
                        return (
                          <tr key={line.id}>
                            <td className="whitespace-nowrap text-[11.5px] text-[#e8d6c3]">{line.name}</td>
                            <td className="whitespace-nowrap tabular-nums text-[11px] text-[#a08b77]">
                              {formatCurrency(line.allocated)}
                            </td>
                            <td className="whitespace-nowrap tabular-nums text-[11px] text-[#ffb3ab]">
                              {formatCurrency(line.spent)}
                            </td>
                            <td className="whitespace-nowrap tabular-nums text-[11px] text-[#8ee9c3]">
                              {formatCurrency(line.allocated - line.spent)}
                            </td>
                            <td className="tabular-nums text-[11px] text-[#c9b39d]">{usage}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {stats ? (
                  <div className="grid grid-cols-3 divide-x divide-[rgba(255,158,87,0.1)] border-t border-[rgba(255,158,87,0.1)] text-center [direction:rtl]">
                    {[
                      { label: "إجمالي المخصص", value: formatCurrency(stats.budgetAllocated), color: "#e8d6c3" },
                      { label: "إجمالي المصروف", value: formatCurrency(stats.budgetSpent), color: "#ffb3ab" },
                      { label: "المتبقي", value: formatCurrency(stats.budgetRemaining), color: "#8ee9c3" },
                    ].map(item => (
                      <div key={item.label} className="px-3 py-3">
                        <p className="text-[10px] text-[#7d6a58]">{item.label}</p>
                        <p className="mt-1 text-[12px] font-semibold tabular-nums" style={{ color: item.color }}>
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </Panel>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <ReceiptDialog
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        budgetNames={data?.budget.map(line => line.name) ?? []}
      />
    </PortalShell>
  );
}
