import { desc, eq } from "drizzle-orm";
import { getDb } from "../db";
import {
  activity,
  budgetLines,
  discordConfig,
  discordMembers,
  receipts,
  reports,
  tasks,
  type Activity,
  type BudgetLine,
  type Receipt,
  type Report,
  type Task,
} from "../../drizzle/schema";

export type PortalSnapshot = {
  tasks: Task[];
  reports: Report[];
  receipts: Receipt[];
  budget: BudgetLine[];
  activity: Activity[];
  generatedAt: string;
  discord: {
    configured: boolean;
    guildId: string;
    roleId: string;
    memberCount: number;
    lastSync: string | null;
  };
  discordMembers: typeof discordMembers.$inferSelect[];
};

export const OPERATIONS_UNITS = ["عمليات", "ناي", "ميم", "لام", "الدوريات", "التحقيق", "الدعم"] as const;

export function authenticatePortal(portal: "ministry" | "sector", password: string) {
  if (password !== "123456") throw new Error("كلمة المرور غير صحيحة");
  return { ok: true, portal };
}

const REWARD_BUDGET_LINE = "مكافآت المهام";

function discordConfigFromEnvironment() {
  const guildId = process.env.DISCORD_GUILD_ID?.trim() ?? "";
  const roleId = process.env.DISCORD_ROLE_ID?.trim() ?? "";
  const botToken = process.env.DISCORD_BOT_TOKEN?.trim() ?? "";
  return { id: 1, guildId, roleId, botToken };
}

async function db() {
  const instance = await getDb();
  if (!instance) throw new Error("قاعدة البيانات غير متاحة حاليًا");
  return instance;
}

async function logActivity(input: {
  actor: "ministry" | "sector" | "system";
  action: string;
  detail?: string;
  entityType?: string;
  entityId?: number;
}) {
  const connection = await db();
  await connection.insert(activity).values({
    actor: input.actor,
    action: input.action,
    detail: input.detail ?? null,
    entityType: input.entityType ?? null,
    entityId: input.entityId ?? null,
  });
}

async function nextCode(prefix: string, table: "tasks" | "reports" | "receipts") {
  const connection = await db();
  const map = { tasks, reports, receipts } as const;
  const rows = await connection.select({ code: map[table].code }).from(map[table]);
  const highest = rows.reduce((max, row) => {
    const suffix = Number(String(row.code).split("-")[1]);
    return Number.isFinite(suffix) && suffix > max ? suffix : max;
  }, 1000);
  return `${prefix}-${highest + 1}`;
}

export async function getSnapshot(): Promise<PortalSnapshot> {
  const connection = await db();
  const [taskRows, reportRows, receiptRows, budgetRows, activityRows, configRows, memberRows] = await Promise.all([
    connection.select().from(tasks).orderBy(desc(tasks.createdAt)),
    connection.select().from(reports).orderBy(desc(reports.createdAt)),
    connection.select().from(receipts).orderBy(desc(receipts.createdAt)),
    connection.select().from(budgetLines).orderBy(budgetLines.sortOrder),
    connection.select().from(activity).orderBy(desc(activity.createdAt)).limit(24),
    connection.select().from(discordConfig).limit(1),
    connection.select().from(discordMembers).orderBy(discordMembers.displayName),
  ]);

  const config = configRows[0] ?? discordConfigFromEnvironment();

  return {
    tasks: taskRows,
    reports: reportRows,
    receipts: receiptRows,
    budget: budgetRows,
    activity: activityRows,
    generatedAt: new Date().toISOString(),
    discord: {
      configured: Boolean(config?.guildId && config.roleId && config.botToken),
      guildId: config?.guildId ?? "",
      roleId: config?.roleId ?? "",
      memberCount: memberRows.length,
      lastSync: memberRows[0]?.syncedAt?.toISOString() ?? null,
    },
    discordMembers: memberRows,
  };
}

export async function getDiscordConfig() {
  const connection = await db();
  const [storedConfig] = await connection.select().from(discordConfig).limit(1);
  const config = storedConfig ?? discordConfigFromEnvironment();
  return {
    guildId: config?.guildId ?? "",
    roleId: config?.roleId ?? "",
    configured: Boolean(config?.guildId && config.roleId && config.botToken),
    hasToken: Boolean(config?.botToken),
    tokenPreview: config?.botToken ? `••••••••${config.botToken.slice(-4)}` : "",
  };
}

export async function saveDiscordConfig(input: { guildId: string; roleId: string; botToken?: string }) {
  const connection = await db();
  const [current] = await connection.select().from(discordConfig).limit(1);
  const values = {
    id: 1,
    guildId: input.guildId.trim(),
    roleId: input.roleId.trim(),
    botToken: input.botToken?.trim() || current?.botToken || "",
  };
  if (current) {
    await connection.update(discordConfig).set(values).where(eq(discordConfig.id, 1));
  } else {
    await connection.insert(discordConfig).values(values);
  }
}

export async function syncDiscordMembers() {
  const connection = await db();
  const [storedConfig] = await connection.select().from(discordConfig).limit(1);
  const config = storedConfig ?? discordConfigFromEnvironment();
  if (!config?.guildId || !config.roleId || !config.botToken) {
    throw new Error("أكمل توكن البوت وID السيرفر وID الرتبة أولًا");
  }

  const response = await fetch(`https://discord.com/api/v10/guilds/${config.guildId}/members?limit=1000`, {
    headers: { Authorization: `Bot ${config.botToken}` },
  });
  if (!response.ok) {
    const message = response.status === 401 ? "توكن البوت غير صالح" : response.status === 403 ? "البوت لا يملك صلاحية قراءة أعضاء السيرفر" : `تعذر الاتصال بـ Discord (${response.status})`;
    throw new Error(message);
  }

  const members = (await response.json()) as Array<{
    user: { id: string; username: string; global_name?: string | null; avatar?: string | null };
    roles: string[];
  }>;
  const selected = members.filter(member => member.roles.includes(config.roleId));
  await connection.delete(discordMembers);
  if (selected.length) {
    await connection.insert(discordMembers).values(
      selected.map(member => ({
        discordId: member.user.id,
        username: member.user.username,
        displayName: member.user.global_name || member.user.username,
        roleId: config.roleId,
        roleName: "رتبة العمليات",
        avatar: member.user.avatar ? `https://cdn.discordapp.com/avatars/${member.user.id}/${member.user.avatar}.png` : null,
        online: 0,
      }))
    );
  }
  await logActivity({ actor: "system", action: "مزامنة أعضاء رتبة العمليات", detail: `تمت مزامنة ${selected.length} عضوًا من Discord` });
  return { count: selected.length };
}

export async function createTask(input: {
  title: string;
  description: string;
  category: string;
  priority: "low" | "medium" | "high" | "critical";
  reward: number;
  assignee?: string;
  dueDate?: string | null;
}) {
  const connection = await db();
  const code = await nextCode("TSK", "tasks");
  const [created] = await connection
    .insert(tasks)
    .values({
      code,
      title: input.title,
      description: input.description,
      category: input.category,
      priority: input.priority,
      reward: input.reward,
      assignee: input.assignee?.trim() || "فريق العمليات",
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      status: "pending",
      progress: 0,
      createdBy: "وزارة العدل",
    })
    .$returningId();

  await logActivity({
    actor: "ministry",
    action: "إرسال مهمة جديدة إلى القطاع",
    detail: `${code} — ${input.title}`,
    entityType: "task",
    entityId: created.id,
  });

  return created.id;
}

export async function acceptTask(id: number) {
  const connection = await db();
  const [task] = await connection.select().from(tasks).where(eq(tasks.id, id)).limit(1);
  if (!task) throw new Error("المهمة غير موجودة");
  if (task.status !== "pending" && task.status !== "rejected") {
    throw new Error("لا يمكن قبول هذه المهمة في حالتها الحالية");
  }

  await connection
    .update(tasks)
    .set({ status: "in_progress", progress: Math.max(task.progress, 15) })
    .where(eq(tasks.id, id));

  await logActivity({
    actor: "sector",
    action: "قبول المهمة وبدء التنفيذ",
    detail: `${task.code} — ${task.title}`,
    entityType: "task",
    entityId: id,
  });
}

export async function submitReport(input: {
  taskId: number;
  title: string;
  summary: string;
  content: string;
}) {
  const connection = await db();
  const [task] = await connection.select().from(tasks).where(eq(tasks.id, input.taskId)).limit(1);
  if (!task) throw new Error("المهمة غير موجودة");

  const code = await nextCode("RPT", "reports");
  const [created] = await connection
    .insert(reports)
    .values({
      code,
      taskId: task.id,
      title: input.title,
      summary: input.summary,
      content: input.content,
      submittedBy: task.assignee || "قطاع IAA",
      status: "submitted",
      reward: task.reward,
    })
    .$returningId();

  await connection
    .update(tasks)
    .set({ status: "submitted", progress: 100 })
    .where(eq(tasks.id, task.id));

  await logActivity({
    actor: "sector",
    action: "رفع تقرير بانتظار المراجعة",
    detail: `${code} — ${input.title}`,
    entityType: "report",
    entityId: created.id,
  });

  return created.id;
}

export async function reviewReport(input: {
  id: number;
  decision: "approved" | "rejected";
  note?: string;
}) {
  const connection = await db();
  const [report] = await connection.select().from(reports).where(eq(reports.id, input.id)).limit(1);
  if (!report) throw new Error("التقرير غير موجود");
  if (report.status !== "submitted") throw new Error("تمت مراجعة هذا التقرير مسبقًا");

  const note = input.note?.trim() || null;
  if (input.decision === "rejected" && !note) {
    throw new Error("ملاحظة المراجعة مطلوبة عند إعادة التقرير");
  }

  await connection
    .update(reports)
    .set({
      status: input.decision,
      reviewNote: note,
      reviewedBy: "وزارة العدل",
      reviewedAt: new Date(),
    })
    .where(eq(reports.id, input.id));

  if (report.taskId) {
    await connection
      .update(tasks)
      .set(
        input.decision === "approved"
          ? { status: "approved", progress: 100 }
          : { status: "rejected", progress: 60 }
      )
      .where(eq(tasks.id, report.taskId));
  }

  if (input.decision === "approved") {
    const amount = report.reward || 0;
    if (amount > 0) {
      const receiptCode = await nextCode("RCP", "receipts");
      await connection.insert(receipts).values({
        code: receiptCode,
        direction: "in",
        category: "مكافأة مهمة",
        amount,
        method: "transfer",
        reference: `TRF-${report.code}`,
        description: `تحويل مكافأة المهمة ${report.code} بعد اعتماد التقرير`,
        status: "confirmed",
        taskId: report.taskId,
        party: "وزارة العدل",
      });

      const [line] = await connection
        .select()
        .from(budgetLines)
        .where(eq(budgetLines.name, REWARD_BUDGET_LINE))
        .limit(1);

      if (line) {
        await connection
          .update(budgetLines)
          .set({ spent: line.spent + amount })
          .where(eq(budgetLines.id, line.id));
      }
    }
  }

  await logActivity({
    actor: "ministry",
    action:
      input.decision === "approved"
        ? "اعتماد التقرير وتحويل المكافأة"
        : "إعادة التقرير إلى القطاع",
    detail: `${report.code} — ${report.title}`,
    entityType: "report",
    entityId: report.id,
  });
}

export async function createReceipt(input: {
  direction: "in" | "out";
  category: string;
  amount: number;
  method: "transfer" | "cash" | "cheque";
  reference: string;
  description: string;
}) {
  const connection = await db();
  const code = await nextCode("RCP", "receipts");

  await connection.insert(receipts).values({
    code,
    direction: input.direction,
    category: input.category,
    amount: input.amount,
    method: input.method,
    reference: input.reference,
    description: input.description,
    status: "confirmed",
    party: input.direction === "in" ? "وزارة العدل" : "قطاع IAA",
  });

  if (input.direction === "out") {
    const [line] = await connection
      .select()
      .from(budgetLines)
      .where(eq(budgetLines.name, input.category))
      .limit(1);
    if (line) {
      await connection
        .update(budgetLines)
        .set({ spent: line.spent + input.amount })
        .where(eq(budgetLines.id, line.id));
    }
  }

  await logActivity({
    actor: "sector",
    action: input.direction === "in" ? "تسجيل قيد قبض" : "تسجيل مصروف على الميزانية",
    detail: `${code} — ${input.description}`,
    entityType: "receipt",
  });
}

/** تحويل مبلغ من وزارة العدل إلى القطاع (تمويل أو مكافأة). */
export async function transferFunds(input: {
  amount: number;
  category: string;
  reference: string;
  description: string;
}) {
  const connection = await db();
  const code = await nextCode("RCP", "receipts");

  await connection.insert(receipts).values({
    code,
    direction: "in",
    category: input.category,
    amount: input.amount,
    method: "transfer",
    reference: input.reference,
    description: input.description,
    status: "confirmed",
    party: "وزارة العدل",
  });

  await logActivity({
    actor: "ministry",
    action: "تحويل مبلغ إلى القطاع",
    detail: `${code} — ${input.description}`,
    entityType: "receipt",
  });
}
