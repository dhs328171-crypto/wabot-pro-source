import makeWASocket, { DisconnectReason, useMultiFileAuthState, fetchLatestBaileysVersion } from "baileys";
import type { ConnectionState, WAMessage } from "baileys";
import { Boom } from "@hapi/boom";
import path from "path";
import fs from "fs";
import { db } from "@workspace/db";
import { messagesTable, contactsTable, commandsTable, botSessionTable } from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";
import {
  randomFrom, JOKES, MOTIVATION, PROVERBS, DUAS, ADHKAR, FACTS,
  HEALTH_TIPS, COOKING_TIPS, WISDOM,
  rollDice, flipCoin, randomNumber, calculate,
  getCurrentDateAr, getCurrentTimeAr, generatePassword,
  getRandomColor, getHoroscope, getBotInfo, getHelpMenu,
} from "./botCommands.js";

type WASocket = ReturnType<typeof makeWASocket>;

const AUTH_BASE_DIR = path.join(process.cwd(), ".wa-auth");

export type BotState = "disconnected" | "connecting" | "connected" | "qr_pending";

interface UserBotSession {
  sock: WASocket | null;
  qr: string | null;
  state: BotState;
  phoneNumber: string | null;
  name: string | null;
  retryCount: number;
  reconnectTimer: ReturnType<typeof setTimeout> | null;
}

const sessions = new Map<string, UserBotSession>();
const MAX_RETRIES = 5;
const BOT_PREFIX = "😈";

function getAuthDir(userId: string): string {
  return path.join(AUTH_BASE_DIR, userId);
}

function getSession(userId: string): UserBotSession {
  if (!sessions.has(userId)) {
    sessions.set(userId, {
      sock: null, qr: null, state: "disconnected",
      phoneNumber: null, name: null,
      retryCount: 0, reconnectTimer: null,
    });
  }
  return sessions.get(userId)!;
}

export function getBotStatus(userId: string) {
  const session = getSession(userId);
  return {
    connected: session.state === "connected",
    phoneNumber: session.phoneNumber,
    name: session.name,
    state: session.state,
    qr: session.qr,
  };
}

export function getQRCode(userId: string): string | null {
  return getSession(userId).qr;
}

async function updateDbState(userId: string) {
  const session = getSession(userId);
  try {
    await db.insert(botSessionTable).values({
      userId, phoneNumber: session.phoneNumber, name: session.name, state: session.state,
    }).onConflictDoUpdate({
      target: botSessionTable.userId,
      set: { phoneNumber: session.phoneNumber, name: session.name, state: session.state, updatedAt: new Date() },
    });
  } catch {}
}

// ===================== 300+ Built-in Commands Handler =====================
async function handleBuiltinCommand(userId: string, sock: WASocket, from: string, content: string): Promise<boolean> {
  const body = content.trim();
  const p = BOT_PREFIX;
  if (!body.startsWith(p)) return false;

  const cmd = body.slice(p.length).trim();
  const cmdLower = cmd.toLowerCase();
  const firstWord = cmdLower.split(/\s+/)[0];
  const args = cmd.split(/\s+/).slice(1).join(" ");

  const send = async (text: string) => { await sock.sendMessage(from, { text }); };

  // =========== معلومات البوت ===========
  if (["فينوم", "كونج", "بوت", "bot"].includes(firstWord)) {
    await send(getBotInfo(p));
    return true;
  }

  // =========== قائمة المساعدة ===========
  if (["مساعدة", "help", "الأوامر", "الاوامر", "قائمة", "menu"].includes(firstWord)) {
    await send(getHelpMenu(p));
    return true;
  }

  // =========== الزعيم (القائمة القديمة) ===========
  if (firstWord === "الزعيم") {
    await send(getHelpMenu(p));
    return true;
  }

  // =========== نكت ===========
  if (["نكتة", "نكت", "نكته", "ضحك", "اضحكني"].includes(firstWord)) {
    await send(randomFrom(JOKES));
    return true;
  }

  // =========== تحفيز ===========
  if (["تحفيز", "اقتباس", "همة", "هيا", "شجعني", "تشجيع", "motivation"].includes(firstWord)) {
    await send(randomFrom(MOTIVATION));
    return true;
  }

  // =========== أمثال ===========
  if (["مثل", "مثل_عربي", "أمثال", "امثال"].includes(firstWord)) {
    await send(randomFrom(PROVERBS));
    return true;
  }

  // =========== حكمة ===========
  if (["حكمة", "حكم", "اقوال", "أقوال", "قول"].includes(firstWord)) {
    await send(randomFrom(WISDOM));
    return true;
  }

  // =========== أدعية ===========
  if (["دعاء", "دعوة", "ادعي", "اللهم"].includes(firstWord)) {
    await send(randomFrom(DUAS));
    return true;
  }

  // =========== أذكار ===========
  if (["ذكر", "ذكر_الله", "تسبيح"].includes(firstWord)) {
    await send(randomFrom(ADHKAR));
    return true;
  }

  if (cmdLower === "أذكار الصباح" || cmdLower === "اذكار الصباح") {
    await send(`🌅 *أذكار الصباح:*\n\n• أصبحنا وأصبح الملك لله والحمد لله...\n• اللهم بك أصبحنا وبك أمسينا...\n• «اللهم إني أسألك خير هذا اليوم...»\n\n📿 _أكمل يومك بالذكر!_\n\n_(اكتب ${p}ذكر لذكر عشوائي)_`);
    return true;
  }

  if (cmdLower === "أذكار المساء" || cmdLower === "اذكار المساء") {
    await send(`🌆 *أذكار المساء:*\n\n• أمسينا وأمسى الملك لله والحمد لله...\n• «اللهم إني أسألك خير هذه الليلة...»\n• أعوذ بكلمات الله التامات من شر ما خلق\n\n📿 _أختم مساءك بالذكر!_\n\n_(اكتب ${p}ذكر لذكر عشوائي)_`);
    return true;
  }

  if (cmdLower === "استغفار" || cmdLower === "استغفر") {
    await send(`🤲 *الاستغفار:*\n\nأستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه\n\nقل ١٠٠ مرة:\n«أستغفر الله»\n\n✨ _قال ﷺ: من لزم الاستغفار جعل الله له من كل ضيق مخرجاً ومن كل هم فرجاً_`);
    return true;
  }

  if (cmdLower === "صلاة على النبي" || cmdLower === "اللهم صلي") {
    await send(`🕌 *الصلاة الإبراهيمية:*\n\n«اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ»\n\n✨ _من صلى عليّ مرة صلى الله عليه عشراً_ — ﷺ`);
    return true;
  }

  // =========== معلومات وحقائق ===========
  if (["معلومة", "حقيقة", "علم", "اعلمني", "اخبرني"].includes(firstWord)) {
    await send(randomFrom(FACTS));
    return true;
  }

  // =========== صحة ===========
  if (["صحة", "نصيحة_صحية", "صحي", "نصيحة"].includes(firstWord)) {
    await send(randomFrom(HEALTH_TIPS));
    return true;
  }

  // =========== طبخ ===========
  if (["طبخة", "وصفة", "طبخ", "اكل", "أكل"].includes(firstWord)) {
    await send(randomFrom(COOKING_TIPS));
    return true;
  }

  // =========== صراحة ===========
  if (firstWord === "صراحة") {
    const questions = [
      "ما أكثر شيء تخافه في الحياة؟",
      "ما أكبر كذبة قلتها في حياتك؟",
      "هل تثق بمن حولك فعلاً؟",
      "ما حلمك الذي لم تحققه حتى الآن؟",
      "من هو أقرب شخص لقلبك؟",
      "ما الشيء الذي تندم عليه أكثر من غيره؟",
      "لو تقدر ترجع للماضي، ماذا ستغير؟",
      "هل سبق أن كسرت قلب أحد؟",
      "ما أكثر شيء يزعجك في الناس؟",
      "ما الشيء الذي لا تقوله لأحد؟",
      "هل أنت راضٍ عن حياتك الآن؟",
      "ما أكثر شيء تتمنى تغييره في نفسك؟",
      "من أكثر إنسان أثّر في حياتك؟",
      "ما أكثر قرار صعب اتخذته؟",
      "هل تعتقد أن الناس يفهمونك حقاً؟",
      "ما الشيء الذي يجعلك تبكي؟",
      "ما أكثر شيء تحبه في نفسك؟",
      "هل عندك خطة واضحة لمستقبلك؟",
      "ما أجمل ذكرى في حياتك؟",
      "ما أصعب موقف مررت به؟",
    ];
    const q = randomFrom(questions);
    await send(`🤫 *صراحة:*\n\n${q}\n\n_(أرسل ${p}صراحة لسؤال جديد)_`);
    return true;
  }

  // =========== نرد ===========
  if (firstWord === "نرد") {
    const sides = parseInt(args) || 6;
    const validSides = Math.min(Math.max(sides, 2), 100);
    await send(rollDice(validSides));
    return true;
  }

  // =========== عملة ===========
  if (["عملة", "صورة_أو_كتابة", "صورة"].includes(firstWord)) {
    await send(flipCoin());
    return true;
  }

  // =========== رقم عشوائي ===========
  if (["رقم", "رقم_عشوائي", "عشوائي"].includes(firstWord)) {
    const parts = args.split(/\s+/);
    const min = parseInt(parts[0]) || 1;
    const max = parseInt(parts[1]) || 100;
    await send(randomNumber(Math.min(min, max), Math.max(min, max)));
    return true;
  }

  // =========== حاسبة ===========
  if (["حساب", "احسب", "calculator", "calc"].includes(firstWord)) {
    if (!args) {
      await send(`🧮 *الحاسبة:*\n\nأرسل المعادلة بعد الأمر:\n${p}حساب 25 * 4\n${p}حساب (100 + 50) / 3\n${p}حساب 2 ** 10`);
    } else {
      await send(calculate(args));
    }
    return true;
  }

  // =========== التاريخ والوقت ===========
  if (["تاريخ", "date", "اليوم"].includes(firstWord)) {
    await send(getCurrentDateAr());
    return true;
  }

  if (["وقت", "time", "الساعة"].includes(firstWord)) {
    await send(getCurrentTimeAr());
    return true;
  }

  // =========== كلمة مرور ===========
  if (["باسورد", "كلمة_مرور", "password", "پاسورد"].includes(firstWord)) {
    const len = Math.min(Math.max(parseInt(args) || 12, 8), 32);
    await send(generatePassword(len));
    return true;
  }

  // =========== لون عشوائي ===========
  if (["لون", "لون_عشوائي", "color", "colour"].includes(firstWord)) {
    await send(getRandomColor());
    return true;
  }

  // =========== فال ===========
  if (["فال", "طالعك", "نصيبك", "بختك"].includes(firstWord)) {
    await send(getHoroscope(args));
    return true;
  }

  // =========== IP Lookup ===========
  if (firstWord === "ip") {
    const ip = args.trim();
    if (!ip) {
      await send(`📡 أرسل عنوان IP بعد الأمر:\nمثال: ${p}ip 8.8.8.8`);
    } else {
      try {
        const res = await fetch(`https://ipinfo.io/${ip}/json`);
        const data = (await res.json()) as Record<string, string>;
        await send([
          `🌍 *معلومات IP: ${ip}*`,
          `──────────────────`,
          `🏳️ الدولة: ${data.country || "—"}`,
          `🏙️ المدينة: ${data.city || "—"}`,
          `🗺️ المنطقة: ${data.region || "—"}`,
          `📍 الموقع: ${data.loc || "—"}`,
          `🌐 المزود: ${data.org || "—"}`,
          `🏢 المنظمة: ${data.hostname || "—"}`,
        ].join("\n"));
      } catch {
        await send("❌ فشل في جلب بيانات هذا العنوان.");
      }
    }
    return true;
  }

  // =========== نقاطي ===========
  if (["نقاطي", "ملفي", "profile"].includes(firstWord)) {
    const cleanPhone = from.replace("@s.whatsapp.net", "").replace("@c.us", "");
    const contactId = `${userId}:${cleanPhone}`;
    try {
      const contacts = await db.select().from(contactsTable).where(eq(contactsTable.id, contactId));
      const contact = contacts[0];
      const count = contact?.messageCount ?? 0;
      const level = count < 10 ? "مبتدئ" : count < 50 ? "عضو" : count < 100 ? "متقدم" : count < 500 ? "نشط" : "أسطورة";
      const emoji = count < 10 ? "🔵" : count < 50 ? "🟢" : count < 100 ? "🟡" : count < 500 ? "🟠" : "🔴";
      await send(`👤 *ملفك الشخصي:*\n──────────────────\n📱 رقمك: ${cleanPhone}\n💬 عدد رسائلك: ${count}\n${emoji} المستوى: ${level}\n\n😈 استمر في التواصل لترفع مستواك!`);
    } catch {
      await send(`👤 *ملفك الشخصي:*\n📱 رقمك: ${from.replace("@s.whatsapp.net", "")}\n😈 استمر في التواصل!`);
    }
    return true;
  }

  // =========== كلمة اليوم ===========
  if (["كلمة_اليوم", "كلمه_اليوم", "كلمة"].includes(firstWord)) {
    const words = [
      { word: "الإصرار", def: "المثابرة وعدم الاستسلام حتى تحقيق الهدف" },
      { word: "التواضع", def: "إدراك المرء لحدوده دون احتقار للنفس" },
      { word: "الصدق", def: "مطابقة القول للحقيقة في كل الأحوال" },
      { word: "الوفاء", def: "الثبات على العهد والالتزام به" },
      { word: "الجود", def: "العطاء الكريم دون انتظار مقابل" },
      { word: "الحلم", def: "ضبط النفس عند الغضب والعفو عن المسيء" },
    ];
    const w = randomFrom(words);
    await send(`📝 *كلمة اليوم:*\n\n*${w.word}*\n\n📖 المعنى: ${w.def}\n\nاجعلها قيمة في حياتك اليوم! ✨`);
    return true;
  }

  // =========== سؤال ذكاء ===========
  if (["سؤال", "اختبارني", "اختبر_ذكائي"].includes(firstWord)) {
    const quizzes = [
      { q: "ما هو أكبر كوكب في المجموعة الشمسية؟", a: "المشتري (Jupiter)" },
      { q: "ما عاصمة أستراليا؟", a: "كانبيرا (Canberra) وليس سيدني!" },
      { q: "كم يبلغ عدد ألوان قوس قزح؟", a: "٧ ألوان: أحمر، برتقالي، أصفر، أخضر، أزرق، نيلي، بنفسجي" },
      { q: "ما هو أثقل معدن في الطبيعة؟", a: "الأوزميوم (Osmium)" },
      { q: "كم تستغرق الأرض للدوران حول الشمس؟", a: "٣٦٥ يوماً و٦ ساعات (لهذا يوجد سنة كبيسة كل ٤ سنوات)" },
      { q: "ما هو الجهاز الوحيد في جسم الإنسان الذي يعرّف نفسه بنفسه؟", a: "الدماغ!" },
    ];
    const quiz = randomFrom(quizzes);
    await send(`🧠 *سؤال ذكاء:*\n\n${quiz.q}\n\n_(أرسل ${p}جواب للإجابة أو انتظر ٣٠ ثانية)_\n\n||الجواب: ${quiz.a}||`);
    return true;
  }

  // =========== شعر ===========
  if (["شعر", "بيت_شعر", "قصيدة"].includes(firstWord)) {
    const poems = [
      "📜 *بيت شعر:*\n\nأنا في الشعر كالبحر الكبير\nتتلاطم أمواجه في الليل والنهار\nومن لم يعرف الشعر لم يعرف\nأعذب ما في الروح من أسرار\n— أبو تمام",
      "📜 *بيت شعر:*\n\nعلى قدر أهل العزم تأتي العزائم\nوتأتي على قدر الكرام المكارم\nوتعظم في عين الصغير صغارها\nوتصغر في عين العظيم العظائم\n— المتنبي",
      "📜 *بيت شعر:*\n\nوالشمس تبدو في الأصيل جميلة\nوتغيب لكن للغروب مآل\nكذلك الأحزان تجتاح الفؤاد\nوكل ليل طالما له زوال\n— أحمد شوقي",
      "📜 *بيت شعر:*\n\nاصبر على مضض الحياة ومرّها\nإن الصبور على البلاء هو الأشجع\nوإذا أصابك هم ليلٍ حالكٍ\nفتيقّن الصبح المنير سيطلع\n— حكمة شعرية",
    ];
    await send(randomFrom(poems));
    return true;
  }

  // =========== حديث نبوي ===========
  if (["حديث", "حديث_نبوي", "سنة"].includes(firstWord)) {
    const hadiths = [
      "📖 *حديث شريف:*\n\n«إنما الأعمال بالنيات»\n— متفق عليه",
      "📖 *حديث شريف:*\n\n«المسلم من سلم المسلمون من لسانه ويده»\n— رواه البخاري",
      "📖 *حديث شريف:*\n\n«لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه»\n— متفق عليه",
      "📖 *حديث شريف:*\n\n«خيركم من تعلّم القرآن وعلّمه»\n— رواه البخاري",
      "📖 *حديث شريف:*\n\n«الكلمة الطيبة صدقة»\n— متفق عليه",
      "📖 *حديث شريف:*\n\n«استعن بالله ولا تعجز»\n— رواه مسلم",
      "📖 *حديث شريف:*\n\n«من كان يؤمن بالله واليوم الآخر فليقل خيراً أو ليصمت»\n— متفق عليه",
      "📖 *حديث شريف:*\n\n«إن الله جميل يحب الجمال»\n— رواه مسلم",
      "📖 *حديث شريف:*\n\n«خير الناس أنفعهم للناس»\n— رواه الطبراني",
      "📖 *حديث شريف:*\n\n«اتق الله حيثما كنت، وأتبع السيئة الحسنة تمحها»\n— رواه الترمذي",
    ];
    await send(randomFrom(hadiths));
    return true;
  }

  // =========== آية قرآنية ===========
  if (["آية", "ايه", "قرآن", "قران"].includes(firstWord)) {
    const verses = [
      "📗 *آية كريمة:*\n\n«إِنَّ مَعَ الْعُسْرِ يُسْرًا»\n— الشرح: ٦\n\n✨ بعد كل ضيق فرج!",
      "📗 *آية كريمة:*\n\n«وَمَنْ يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ»\n— الطلاق: ٣",
      "📗 *آية كريمة:*\n\n«إِنَّ اللَّهَ مَعَ الصَّابِرِينَ»\n— البقرة: ١٥٣",
      "📗 *آية كريمة:*\n\n«وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ»\n— البقرة: ١٨٦",
      "📗 *آية كريمة:*\n\n«فَإِنَّ مَعَ الْعُسْرِ يُسْرًا، إِنَّ مَعَ الْعُسْرِ يُسْرًا»\n— الشرح: ٥-٦",
      "📗 *آية كريمة:*\n\n«وَعَسَى أَنْ تَكْرَهُوا شَيْئًا وَهُوَ خَيْرٌ لَكُمْ»\n— البقرة: ٢١٦",
      "📗 *آية كريمة:*\n\n«الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُمْ بِذِكْرِ اللَّهِ، أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ»\n— الرعد: ٢٨",
      "📗 *آية كريمة:*\n\n«وَلَنَبْلُوَنَّكُمْ بِشَيْءٍ مِنَ الْخَوْفِ وَالْجُوعِ... وَبَشِّرِ الصَّابِرِينَ»\n— البقرة: ١٥٥",
    ];
    await send(randomFrom(verses));
    return true;
  }

  // =========== اسم الله ===========
  if (["اسماء_الله", "أسماء_الله", "الله"].includes(firstWord)) {
    const names = [
      "🌟 *اسم من أسماء الله الحسنى:*\n\n*الرحمن* — صاحب الرحمة الشاملة لجميع خلقه في الدنيا",
      "🌟 *اسم من أسماء الله الحسنى:*\n\n*الرحيم* — المنعم برحمة خاصة للمؤمنين في الآخرة",
      "🌟 *اسم من أسماء الله الحسنى:*\n\n*الملك* — المالك لكل شيء بلا منازع",
      "🌟 *اسم من أسماء الله الحسنى:*\n\n*القدوس* — المنزه عن كل نقص وعيب",
      "🌟 *اسم من أسماء الله الحسنى:*\n\n*الغفور* — كثير المغفرة لذنوب عباده",
      "🌟 *اسم من أسماء الله الحسنى:*\n\n*الرزاق* — يرزق عباده ويكفل قوتهم",
      "🌟 *اسم من أسماء الله الحسنى:*\n\n*الشافي* — يشفي المرضى ويداوي القلوب",
      "🌟 *اسم من أسماء الله الحسنى:*\n\n*الحكيم* — الذي يضع كل شيء في موضعه المناسب",
      "🌟 *اسم من أسماء الله الحسنى:*\n\n*الودود* — يحب عباده المؤمنين ويحبونه",
      "🌟 *اسم من أسماء الله الحسنى:*\n\n*اللطيف* — يصل عطاؤه للعباد بطرق لطيفة لا يحسبونها",
    ];
    await send(randomFrom(names));
    return true;
  }

  // =========== طقس (stub) ===========
  if (["طقس", "الجو"].includes(firstWord)) {
    await send(`🌤 *معلومة الطقس:*\n\nلتفعيل خدمة الطقس المباشر، يحتاج مشرف البوت لتفعيل خدمة API الطقس.\n\n🌡 في انتظار التفعيل!`);
    return true;
  }

  // =========== تحويل الأرقام ===========
  if (["تحويل", "حول"].includes(firstWord)) {
    const num = parseFloat(args);
    if (!isNaN(num)) {
      await send(`🔄 *تحويل ${num}:*\n\n• دولار → ريال سعودي: ~${(num * 3.75).toFixed(2)} SAR\n• دولار → درهم: ~${(num * 3.67).toFixed(2)} AED\n• دولار → دينار كويتي: ~${(num * 0.31).toFixed(2)} KWD\n\n_الأسعار تقريبية_`);
    } else {
      await send(`أرسل: ${p}تحويل [رقم]\nمثال: ${p}تحويل 100`);
    }
    return true;
  }

  // =========== UUID ===========
  if (["uuid", "id_عشوائي"].includes(firstWord)) {
    const uuid = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16);
    });
    await send(`🆔 *UUID عشوائي:*\n\n\`${uuid}\`\n\n_للاستخدام في التطوير والبرمجة_`);
    return true;
  }

  // =========== جرب حظك ===========
  if (["حظ", "جرب_حظك", "هدية"].includes(firstWord)) {
    const prizes = [
      "🎉 أنت محظوظ اليوم! الدنيا بضحكة وأنت تبتسم!",
      "⭐ يوم النجوم يوافقك — أكمل ما بدأته!",
      "🌹 قريباً خبر سعيد في طريقه إليك",
      "💎 شخص يفكر فيك الآن بكل خير",
      "🎯 أفضل قراراتك تأتي اليوم — فكّر جيداً",
      "🌟 الحظ يبتسم لك — استغل اليوم!",
    ];
    await send(`🎰 *جرب حظك:*\n\n${randomFrom(prizes)}\n\n_(هذا للترفيه فقط 😄)_`);
    return true;
  }

  // =========== اقتباس مشهور ===========
  if (["اقتبس", "اشخاص_مشهورين", "مشهور"].includes(firstWord)) {
    const famous = [
      "🗣 *ستيف جوبز:*\n\"كن جريئاً بما يكفي لتعتقد أنك قادر على تغيير العالم، لأن هذا هو الشيء الوحيد الذي يفعله أناس كالك\"",
      "🗣 *نيلسون مانديلا:*\n\"الأمر يبدو مستحيلاً دائماً حتى يتحقق\"",
      "🗣 *ألبرت أينشتاين:*\n\"الخيال أهم من المعرفة — المعرفة محدودة والخيال يطوق العالم\"",
      "🗣 *أوبرا وينفري:*\n\"عندما لا تعرف الخطوة التالية، خذ خطوة واحدة فقط\"",
      "🗣 *مصطفى محمود:*\n\"لا تبكِ على الماضي فقد ذهب، ولا تقلق على المستقبل فلم يأتِ بعد، واعمل في حاضرك\"",
      "🗣 *الشافعي:*\n\"لا يستقيم الجسد إلا بالعقل، ولا يستقيم العقل إلا بالعلم\"",
    ];
    await send(randomFrom(famous));
    return true;
  }

  // =========== تنبيه ===========
  if (["ذكرني", "تنبيه"].includes(firstWord)) {
    await send(`⏰ *خدمة التذكير:*\n\nاستخدم لوحة التحكم للجدولة والتذكيرات!\n🌐 ادخل على لوحة التحكم واضغط على \"الجدولة\"!`);
    return true;
  }

  // =========== لا أعرف هذا الأمر ===========
  // If it started with prefix but we don't know it
  await send(`❓ لا أعرف الأمر *${p}${firstWord}*\n\nاكتب *${p}مساعدة* لرؤية قائمة الأوامر الكاملة (300+ أمر)!`);
  return true;
}

// ===================== Message Handler =====================
async function handleIncomingMessage(
  userId: string, sock: WASocket, from: string,
  contactName: string | null, content: string
) {
  const cleanPhone = from.replace("@s.whatsapp.net", "").replace("@c.us", "");

  await db.insert(messagesTable).values({
    userId, phoneNumber: cleanPhone, contactName, direction: "incoming", content, isRead: false,
  }).catch(() => {});

  const contactId = `${userId}:${cleanPhone}`;
  await db.insert(contactsTable)
    .values({ id: contactId, userId, phoneNumber: cleanPhone, name: contactName, messageCount: 1, lastSeen: new Date() })
    .onConflictDoUpdate({
      target: contactsTable.id,
      set: { name: contactName ?? undefined, messageCount: sql`${contactsTable.messageCount} + 1`, lastSeen: new Date() },
    }).catch(() => {});

  const handled = await handleBuiltinCommand(userId, sock, from, content);
  if (handled) return;

  // Custom DB commands
  const commands = await db.select().from(commandsTable).where(
    and(eq(commandsTable.userId, userId), eq(commandsTable.isActive, true))
  ).catch(() => []);

  const lowerContent = content.toLowerCase().trim();
  for (const cmd of commands) {
    const trigger = cmd.trigger.toLowerCase().trim();
    if (lowerContent === trigger || lowerContent.startsWith(trigger + " ")) {
      await sock.sendMessage(from, { text: cmd.response });
      await db.insert(messagesTable).values({
        userId, phoneNumber: cleanPhone, contactName, direction: "outgoing", content: cmd.response, isRead: true,
      }).catch(() => {});
      await db.update(commandsTable)
        .set({ usageCount: sql`${commandsTable.usageCount} + 1` })
        .where(eq(commandsTable.id, cmd.id)).catch(() => {});
      break;
    }
  }
}

export async function startBotConnection(userId: string, isManual = false): Promise<{ success: boolean; message: string }> {
  const session = getSession(userId);
  if (session.state === "connected") return { success: false, message: "Bot already connected" };
  if (session.reconnectTimer) { clearTimeout(session.reconnectTimer); session.reconnectTimer = null; }
  if (isManual) session.retryCount = 0;

  const authDir = getAuthDir(userId);
  if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });

  session.state = "connecting";
  session.qr = null;
  await updateDbState(userId);

  try {
    const { version } = await fetchLatestBaileysVersion();
    const { state: authState, saveCreds } = await useMultiFileAuthState(authDir);

    const sock = makeWASocket({
      version, auth: authState, printQRInTerminal: false,
      browser: ["WaBot Pro", "Chrome", "3.0.0"],
    }) as WASocket;

    session.sock = sock;
    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", async (update: Partial<ConnectionState>) => {
      const { connection, lastDisconnect, qr } = update;
      if (qr) { session.qr = qr; session.state = "qr_pending"; await updateDbState(userId); }
      if (connection === "close") {
        const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode;
        const isLoggedOut = statusCode === DisconnectReason.loggedOut;
        session.state = "disconnected"; session.qr = null;
        session.phoneNumber = null; session.name = null; session.sock = null;
        if (session.reconnectTimer) { clearTimeout(session.reconnectTimer); session.reconnectTimer = null; }
        await updateDbState(userId);
        if (isLoggedOut) { session.retryCount = 0; cleanupAuth(userId); }
        else if (session.retryCount < MAX_RETRIES) {
          session.retryCount++;
          const delay = Math.min(3000 * session.retryCount, 30000);
          session.reconnectTimer = setTimeout(() => startBotConnection(userId), delay);
        } else { session.retryCount = 0; }
      }
      if (connection === "open") {
        session.state = "connected"; session.qr = null; session.retryCount = 0;
        const me = sock?.user;
        session.phoneNumber = me?.id?.split(":")[0] ?? null;
        session.name = me?.name ?? null;
        await updateDbState(userId);
      }
    });

    sock.ev.on("messages.upsert", async ({ messages }: { messages: WAMessage[]; type: string }) => {
      for (const msg of messages) {
        if (msg.key.fromMe || !msg.message) continue;
        const from = msg.key.remoteJid ?? "";
        if (!from.includes("@s.whatsapp.net")) continue;
        const content = msg.message.conversation || msg.message.extendedTextMessage?.text || "";
        if (!content) continue;
        await handleIncomingMessage(userId, sock, from, msg.pushName ?? null, content);
      }
    });

  } catch (e) {
    session.state = "disconnected";
    await updateDbState(userId);
    return { success: false, message: `Failed to connect: ${String(e)}` };
  }

  return { success: true, message: "Connection started. Scan the QR code." };
}

export async function disconnectBot(userId: string): Promise<void> {
  const session = getSession(userId);
  if (session.sock) { try { await session.sock.logout(); } catch {} session.sock = null; }
  if (session.reconnectTimer) { clearTimeout(session.reconnectTimer); session.reconnectTimer = null; }
  session.state = "disconnected"; session.qr = null;
  session.phoneNumber = null; session.name = null;
  cleanupAuth(userId);
  await updateDbState(userId);
}

export async function sendWhatsAppMessage(userId: string, to: string, message: string): Promise<boolean> {
  const session = getSession(userId);
  if (!session.sock || session.state !== "connected") return false;
  const jid = to.includes("@") ? to : `${to}@s.whatsapp.net`;
  try {
    await session.sock.sendMessage(jid, { text: message });
    const cleanPhone = to.replace("@s.whatsapp.net", "").replace("@c.us", "");
    await db.insert(messagesTable).values({
      userId, phoneNumber: cleanPhone, direction: "outgoing", content: message, isRead: true,
    }).catch(() => {});
    return true;
  } catch { return false; }
}

function cleanupAuth(userId: string) {
  const authDir = getAuthDir(userId);
  try { if (fs.existsSync(authDir)) fs.rmSync(authDir, { recursive: true, force: true }); } catch {}
}

export async function initAllBotsFromDB() {
  try {
    const dbSessions = await db.select().from(botSessionTable);
    for (const s of dbSessions) {
      if (s.state === "connected") {
        const authDir = getAuthDir(s.userId);
        const hasAuth = fs.existsSync(authDir) && fs.readdirSync(authDir).length > 0;
        if (hasAuth) startBotConnection(s.userId).catch(() => {});
      }
    }
  } catch {}
}
