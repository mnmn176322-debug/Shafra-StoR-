import { useState } from "react";
import { ArrowDownLeft, Landmark, PieChart, Wallet } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader, Panel, PanelHeader, StatCard, EmptyState } from "@/components/kit";
import { BudgetBars, MonthlyChart } from "@/components/charts";
import { TransferDialog } from "@/components/dialogs";
import { buildStats, usePortal } from "@/lib/portal-data";
import { formatCurrency, formatDate, formatNumber, methodLabel } from "@/lib/format";

export default function MinistryFinance() {
  const { data } = usePortal();
  const [transferOpen, setTransferOpen] = useState(false);
  const stats = data ? buildStats(data) : null;
  const incoming = data?.receipts.filter(receipt => receipt.direction === "in") ?? [];
  const rewards = incoming.filter(receipt => receipt.category === "مكافأة مهمة");

  return (
    <PortalShell portal="ministry">
      <div className="space-y-5">
        <PageHeader
          kicker="وزارة العدل · المالية"
          title="التمويل والمكافآت"
          description="كل اعتماد لتقرير يُنشئ تحويلًا تلقائيًا لمكافأة المهمة، ويُخصم من بند مكافآت المهام في ميزانية القطاع."
          actions={
            <button
              type="button"
              onClick={() => setTransferOpen(true)}
              className="btn-ember inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[12.5px] font-bold"
            >
              <Landmark size={15} /> تحويل مبلغ للقطاع
            </button>
          }
        />

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="إجمالي التمويل المرسل"
            value={stats ? formatCurrency(stats.totalIn) : "—"}
            hint={stats ? `${formatNumber(incoming.length)} حركة قبض` : undefined}
            icon={Landmark}
            tone="blue"
          />
          <StatCard
            label="مكافآت مهام معتمدة"
            value={stats ? formatCurrency(stats.rewardsTotal) : "—"}
            hint={stats ? `${formatNumber(rewards.length)} تحويل مكافأة` : undefined}
            icon={Wallet}
            tone="ember"
          />
          <StatCard
            label="مصروفات القطاع"
            value={stats ? formatCurrency(stats.totalOut) : "—"}
            hint="مسجّلة من سجل القبض"
            icon={ArrowDownLeft}
            tone="purple"
          />
          <StatCard
            label="رصيد القطاع"
            value={stats ? formatCurrency(stats.balance) : "—"}
            hint={stats ? `استخدام الميزانية ${stats.budgetUsage}%` : undefined}
            icon={PieChart}
            tone="green"
          />
        </div>

        <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
          <Panel>
            <PanelHeader
              title="المكافآت مقابل المصروفات"
              subtitle="آخر ستة أشهر — بالريال السعودي"
              icon={Wallet}
            />
            <div className="px-3 pb-3 pt-2">
              {stats ? <MonthlyChart data={stats.monthly} /> : null}
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="ملخص الميزانية" subtitle="بنود القطاع للسنة المالية 2026" icon={PieChart} />
            <div className="p-4">
              {data ? <BudgetBars lines={data.budget} /> : null}
              {stats ? (
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[rgba(255,158,87,0.1)] pt-3 text-center">
                  <div>
                    <p className="text-[10px] text-[#7d6a58]">المخصص</p>
                    <p className="mt-1 text-[12.5px] font-semibold tabular-nums text-[#e8d6c3]">
                      {formatCurrency(stats.budgetAllocated)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#7d6a58]">المتبقي</p>
                    <p className="mt-1 text-[12.5px] font-semibold tabular-nums text-[#8ee9c3]">
                      {formatCurrency(stats.budgetRemaining)}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </Panel>
        </div>

        <Panel>
          <PanelHeader
            title="سجل التحويلات إلى القطاع"
            subtitle="كل المبالغ الواردة إلى سجل قبض قطاع IAA"
            icon={Landmark}
            action={<span className="text-[10.5px] text-[#6f5e4e]">{formatNumber(incoming.length)} حركة</span>}
          />
          <div className="overflow-x-auto">
            <table className="table-ember">
              <thead>
                <tr>
                  <th>القيد</th>
                  <th>التصنيف</th>
                  <th>المرجع</th>
                  <th>الطريقة</th>
                  <th>المبلغ</th>
                  <th>التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {incoming.map(receipt => (
                  <tr key={receipt.id}>
                    <td>
                      <p className="font-mono text-[10.5px] text-[#8d7965]">{receipt.code}</p>
                      <p className="mt-0.5 max-w-[320px] truncate text-[12px] text-[#e8d6c3]">
                        {receipt.description}
                      </p>
                    </td>
                    <td className="whitespace-nowrap text-[11.5px] text-[#a08b77]">{receipt.category}</td>
                    <td className="whitespace-nowrap font-mono text-[10.5px] text-[#7d6a58]">
                      {receipt.reference}
                    </td>
                    <td className="whitespace-nowrap text-[11.5px] text-[#a08b77]">
                      {methodLabel[receipt.method]}
                    </td>
                    <td className="whitespace-nowrap tabular-nums text-[12px] font-semibold text-[#8ee9c3]">
                      {formatCurrency(receipt.amount)}
                    </td>
                    <td className="whitespace-nowrap text-[11px] text-[#8d7965]">
                      {formatDate(receipt.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!incoming.length ? <EmptyState icon={Landmark} title="لا تحويلات بعد" /> : null}
        </Panel>
      </div>

      <TransferDialog open={transferOpen} onOpenChange={setTransferOpen} />
    </PortalShell>
  );
}
