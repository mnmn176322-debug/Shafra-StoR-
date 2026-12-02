// نقطة تشغيل واحدة للموقع وبوت Discord.
import "./config.js";
import "./dist/index.js";

import { Client, Events, GatewayIntentBits } from "discord.js";

const token = process.env.DISCORD_BOT_TOKEN?.trim();
if (!token) {
  console.error("DISCORD_BOT_TOKEN غير موجود. ضعه في ملف .env ثم أعد التشغيل.");
  process.exit(1);
}

const bot = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
});

bot.once(Events.ClientReady, client => {
  console.log(`Discord bot online as ${client.user.tag}`);
  console.log(`Website listening on port ${process.env.PORT || 28500}`);
});

bot.on(Events.Error, error => console.error("Discord error:", error));
bot.on(Events.ShardError, error => console.error("Discord shard error:", error));

const shutdown = async signal => {
  console.log(`${signal}: shutting down Discord bot`);
  await bot.destroy();
  process.exit(0);
};

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

bot.login(token).catch(error => {
  console.error("Discord login failed:", error.message);
  process.exit(1);
});
