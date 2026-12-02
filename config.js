// إعدادات تشغيل مركز عمليات IAA.
import fs from "node:fs";
import path from "node:path";

const envFile = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator < 1) continue;
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) process.env[key] = value;
  }
}

const config = {
  port: Number(process.env.PORT || 28500),
  discord: {
    botToken: process.env.DISCORD_BOT_TOKEN || "",
    guildId: process.env.DISCORD_GUILD_ID || "1568733724659679413",
    roleId: process.env.DISCORD_ROLE_ID || "1569814151604477974",
  },
};

if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

// يقرأها server/portal/service.ts عند عدم وجود إعداد Discord في قاعدة البيانات.
if (!process.env.PORT) process.env.PORT = String(config.port);
if (!process.env.DISCORD_BOT_TOKEN) process.env.DISCORD_BOT_TOKEN = config.discord.botToken;
if (!process.env.DISCORD_GUILD_ID) process.env.DISCORD_GUILD_ID = config.discord.guildId;
if (!process.env.DISCORD_ROLE_ID) process.env.DISCORD_ROLE_ID = config.discord.roleId;

export default config;
