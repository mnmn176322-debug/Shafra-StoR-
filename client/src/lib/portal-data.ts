import { trpc } from "@/lib/trpc";
import type { PortalSnapshot } from "../../../server/portal/service";

export type { PortalSnapshot };

export function usePortal() {
  return trpc.portal.snapshot.useQuery(undefined, {
    staleTime: 10_000,
    refetchOnWindowFocus: true,
  });
}

export type PortalStats = ReturnType<typeof buildStats>;

export function buildStats(snapshot: PortalSnapshot) {
  const { tasks, reports, receipts, budget } = snapshot;

  const counts = {
    pending: 0,
    in_progress: 0,
    submitted: 0,
    approved: 0,
    rejected: 0,
  };
  for (const task of tasks) counts[task.status] += 1;

  const reportsAwaiting = reports.filter(report => report.status === "submitted").length;
  const reportsApproved = reports.filter(report => report.status === "approved").length;
  const reportsRejected = reports.filter(report => report.status === "rejected").length;

  const incoming = receipts.filter(receipt => receipt.direction === "in");
  const outgoing = receipts.filter(receipt => receipt.direction === "out");

  const totalIn = incoming.reduce((sum, receipt) => sum + receipt.amount, 0);
  const totalOut = outgoing.reduce((sum, receipt) => sum + receipt.amount, 0);
  const rewardsTotal = incoming
    .filter(receipt => receipt.category === "مكافأة مهمة")
    .reduce((sum, receipt) => sum + receipt.amount, 0);
  const fundingTotal = totalIn - rewardsTotal;

  const budgetAllocated = budget.reduce((sum, line) => sum + line.allocated, 0);
  const budgetSpent = budget.reduce((sum, line) => sum + line.spent, 0);

  const openTasks = counts.pending + counts.in_progress + counts.rejected;
  const completionRate = tasks.length ? Math.round((counts.approved / tasks.length) * 100) : 0;
  const avgReward = tasks.length
    ? Math.round(tasks.reduce((sum, task) => sum + task.reward, 0) / tasks.length)
    : 0;

  const monthly = buildMonthlySeries(receipts, tasks);
  const topCategories = buildCategoryBreakdown(tasks);

  return {
    counts,
    totalTasks: tasks.length,
    openTasks,
    reportsAwaiting,
    reportsApproved,
    reportsRejected,
    totalIn,
    totalOut,
    balance: totalIn - totalOut,
    rewardsTotal,
    fundingTotal,
    budgetAllocated,
    budgetSpent,
    budgetRemaining: budgetAllocated - budgetSpent,
    budgetUsage: budgetAllocated ? Math.round((budgetSpent / budgetAllocated) * 100) : 0,
    completionRate,
    avgReward,
    monthly,
    topCategories,
  };
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function buildMonthlySeries(
  receipts: PortalSnapshot["receipts"],
  tasks: PortalSnapshot["tasks"]
) {
  const months: { key: string; label: string; rewards: number; spending: number; tasks: number }[] = [];
  const now = new Date();

  for (let index = 5; index >= 0; index -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    months.push({
      key: monthKey(date),
      label: new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { month: "short" }).format(date),
      rewards: 0,
      spending: 0,
      tasks: 0,
    });
  }

  const byKey = new Map(months.map(month => [month.key, month]));

  for (const receipt of receipts) {
    const bucket = byKey.get(monthKey(new Date(receipt.createdAt)));
    if (!bucket) continue;
    if (receipt.direction === "in" && receipt.category === "مكافأة مهمة") bucket.rewards += receipt.amount;
    if (receipt.direction === "out") bucket.spending += receipt.amount;
  }

  for (const task of tasks) {
    const bucket = byKey.get(monthKey(new Date(task.createdAt)));
    if (bucket) bucket.tasks += 1;
  }

  return months;
}

function buildCategoryBreakdown(tasks: PortalSnapshot["tasks"]) {
  const map = new Map<string, number>();
  for (const task of tasks) {
    map.set(task.category, (map.get(task.category) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
}

export function filterTasks(
  tasks: PortalSnapshot["tasks"],
  options: { status?: string; query?: string; priority?: string }
) {
  const query = options.query?.trim();
  return tasks.filter(task => {
    if (options.status && options.status !== "all" && task.status !== options.status) return false;
    if (options.priority && options.priority !== "all" && task.priority !== options.priority) return false;
    if (!query) return true;
    return [task.title, task.code, task.assignee, task.category, task.description]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase());
  });
}
