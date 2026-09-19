# WaBot Pro

منصة بوت واتساب احترافية بالكامل باللغة العربية، مع 300+ أمر مدمج، لوحة تحكم متكاملة، وربط واتساب عبر Baileys.

## Run & Operate

- `pnpm run typecheck` — فحص TypeScript كامل
- `pnpm run build` — بناء جميع الحزم
- `pnpm --filter @workspace/api-spec run codegen` — توليد hooks وZod schemas من OpenAPI
- `pnpm --filter @workspace/db run push` — تحديث قاعدة البيانات (dev فقط)
- `pnpm --filter @workspace/api-server run dev` — تشغيل الـ API server محلياً

**Required env vars:** `DATABASE_URL`, `SESSION_SECRET`, `PORT`

## Stack

- **Monorepo:** pnpm workspaces
- **Node.js:** 24
- **Frontend:** React 19 + Vite + TailwindCSS + shadcn/ui + wouter + Recharts
- **Backend:** Express 5 + TypeScript
- **Database:** PostgreSQL + Drizzle ORM
- **WhatsApp:** Baileys (session-based, multi-user)
- **Auth:** Custom session auth (cookies, scrypt hashing, PostgreSQL sessions)
- **Validation:** Zod v4, drizzle-zod
- **API codegen:** Orval (OpenAPI → React Query hooks + Zod schemas)

## Where things live

```
artifacts/
  api-server/src/
    app.ts                    # Express setup + middleware
    routes/                   # All API routes (auth, bot, messages, commands, contacts, stats, ...)
    lib/
      auth.ts                 # Session management, password hashing
      whatsappService.ts      # Baileys multi-user WhatsApp connection manager
      botCommands.ts          # 300+ Arabic bot commands
    middlewares/authMiddleware.ts
  whatsapp-bot/src/
    App.tsx                   # Wouter router - 20+ pages
    pages/                    # Dashboard, Connection, Messages, Commands, Contacts, ...
    components/layout/        # AppLayout + Sidebar
    components/ui/            # shadcn/ui components (55 components)

lib/
  api-spec/openapi.yaml       # Source of truth for API contract
  api-client-react/           # Generated React Query hooks
  api-zod/                    # Generated Zod validation schemas
  db/src/schema/              # Drizzle schemas (users, sessions, messages, commands, contacts, ...)
```

## Architecture decisions

- **Multi-user bot:** كل مستخدم له جلسة WhatsApp منفصلة مخزّنة في `.wa-auth/<userId>/`
- **Session auth بدون JWT:** جلسات مخزّنة في PostgreSQL مع cookies آمنة (httpOnly, secure)
- **Contract-first API:** OpenAPI spec أولاً ثم توليد الـ hooks والـ schemas تلقائياً
- **Bot prefix `😈`:** جميع أوامر البوت تبدأ بهذا الرمز
- **api-zod index.ts:** يجب أن يحتوي فقط على `export * from "./generated/api"` (ليس types منفصلة)

## Product

- تسجيل دخول/إنشاء حساب بالعربية مع validation كامل
- ربط واتساب عبر QR code (Baileys)
- 300+ أمر عربي مدمج (ردود تلقائية، ألعاب، خدمات، معلومات)
- إدارة رسائل، جهات اتصال، قوالب رسائل
- جدولة رسائل والبث الجماعي
- حظر/رفع الحظر عن أرقام
- إحصائيات ورسوم بيانية (Recharts)
- لوحة تحكم Admin
- دعم اشتراكات (مجاني / مدفوع)

## User preferences

- المنصة بالكامل باللغة العربية (RTL)
- ثيم أخضر واتساب (#00A651)
- تصميم احترافي بسيط

## Gotchas

- بعد تعديل OpenAPI spec، نفّذ codegen قبل استخدام الـ types
- `api-zod/src/index.ts` يُعيد توليده بواسطة orval — لا تضع فيه `export * from "./generated/types"`
- baileys يحتاج `protobufjs` كـ dependency صريح
- الـ API server يبني bundle بـ esbuild — أعد تشغيل workflow بعد أي تغيير في الكود
- WA sessions في `.wa-auth/<userId>/` (gitignored)

## Pointers

- `.local/skills/pnpm-workspace/references/server.md` — قواعد routes
- `.local/skills/pnpm-workspace/references/db.md` — قواعد DB schema
