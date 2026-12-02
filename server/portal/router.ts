import { z } from "zod";
import { ministryProcedure, publicProcedure, router, sectorProcedure } from "../_core/trpc";
import { ensureSeed } from "./seed";
import {
  acceptTask,
  authenticatePortal,
  createReceipt,
  createTask,
  getSnapshot,
  reviewReport,
  submitReport,
  getDiscordConfig,
  saveDiscordConfig,
  syncDiscordMembers,
  transferFunds,
} from "./service";

const prioritySchema = z.enum(["low", "medium", "high", "critical"]);

export const portalRouter = router({
  login: publicProcedure
    .input(z.object({ portal: z.enum(["ministry", "sector"]), password: z.string().min(1) }))
    .mutation(({ input, ctx }) => {
      const result = authenticatePortal(input.portal, input.password);
      const isHttps = ctx.req.headers["x-forwarded-proto"] === "https" || ctx.req.protocol === "https";
      ctx.res.cookie("iaa_portal", input.portal, {
        httpOnly: true,
        secure: isHttps,
        sameSite: isHttps ? "none" : "lax",
        maxAge: 8 * 60 * 60 * 1000,
        path: "/",
      });
      return result;
    }),

  discordConfig: sectorProcedure.query(() => getDiscordConfig()),

  saveDiscordConfig: sectorProcedure
    .input(
      z.object({
        guildId: z.string().trim().min(2, "أدخل ID السيرفر"),
        roleId: z.string().trim().min(2, "أدخل ID الرتبة"),
        botToken: z.string().trim().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await saveDiscordConfig(input);
      return { ok: true };
    }),

  syncDiscordMembers: sectorProcedure.mutation(() => syncDiscordMembers()),

  snapshot: publicProcedure.query(async () => {
    await ensureSeed();
    return getSnapshot();
  }),

  createTask: ministryProcedure
    .input(
      z.object({
        title: z.string().trim().min(4, "عنوان المهمة قصير جدًا").max(255),
        description: z.string().trim().min(10, "أضف وصفًا أوضح للمهمة").max(4000),
        category: z.string().trim().min(2).max(64),
        priority: prioritySchema,
        reward: z.number().int().min(0).max(10_000_000),
        assignee: z.string().trim().max(120).optional(),
        dueDate: z.string().optional().nullable(),
      })
    )
    .mutation(async ({ input }) => {
      const id = await createTask(input);
      return { id };
    }),

  acceptTask: sectorProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      await acceptTask(input.id);
      return { ok: true };
    }),

  submitReport: sectorProcedure
    .input(
      z.object({
        taskId: z.number().int().positive(),
        title: z.string().trim().min(4, "عنوان التقرير قصير جدًا").max(255),
        summary: z.string().trim().min(10, "الملخص قصير جدًا").max(2000),
        content: z.string().trim().min(20, "أضف تفاصيل التقرير").max(8000),
      })
    )
    .mutation(async ({ input }) => {
      const id = await submitReport(input);
      return { id };
    }),

  reviewReport: ministryProcedure
    .input(
      z.object({
        id: z.number().int().positive(),
        decision: z.enum(["approved", "rejected"]),
        note: z.string().trim().max(2000).optional(),
      })
    )
    .mutation(async ({ input }) => {
      await reviewReport(input);
      return { ok: true };
    }),

  createReceipt: sectorProcedure
    .input(
      z.object({
        direction: z.enum(["in", "out"]),
        category: z.string().trim().min(2).max(64),
        amount: z.number().int().positive("المبلغ يجب أن يكون أكبر من صفر").max(10_000_000),
        method: z.enum(["transfer", "cash", "cheque"]),
        reference: z.string().trim().min(2, "أضف رقم المرجع").max(120),
        description: z.string().trim().min(4, "أضف وصفًا للحركة").max(2000),
      })
    )
    .mutation(async ({ input }) => {
      await createReceipt(input);
      return { ok: true };
    }),

  transferFunds: ministryProcedure
    .input(
      z.object({
        amount: z.number().int().positive("المبلغ يجب أن يكون أكبر من صفر").max(10_000_000),
        category: z.string().trim().min(2).max(64),
        reference: z.string().trim().min(2, "أضف رقم المرجع").max(120),
        description: z.string().trim().min(4, "أضف وصفًا للتحويل").max(2000),
      })
    )
    .mutation(async ({ input }) => {
      await transferFunds(input);
      return { ok: true };
    }),
});
