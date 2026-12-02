
## تشغيل الموقع وبوت Discord على الكمبيوتر

1. ثبّت Node.js إصدار 20 أو أحدث.
2. انسخ `.env.example` إلى ملف جديد باسم `.env`.
3. افتح `.env` وضع توكن البوت الجديد في `DISCORD_BOT_TOKEN`، واترك `PORT=28500`.
4. افتح Terminal داخل مجلد المشروع وشغّل:

```bash
npm install
npm start
```

بعد ظهور `Discord bot online` افتح الموقع من:

```text
http://localhost:28500
```

فعّل `Server Members Intent` من Discord Developer Portal → Bot → Privileged Gateway Intents، وأعد دعوة البوت إلى السيرفر مع صلاحية View Server وView Channels. لا تضع التوكن داخل Git أو ترسله في المحادثات.
