import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetCommands, useCreateCommand, useUpdateCommand, useDeleteCommand, getGetCommandsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus, Edit2, Trash2, TerminalSquare, Loader2, Lock,
  ChevronDown, ChevronUp, Search, Zap, CheckCircle2, XCircle,
} from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

type BuiltinCmd = { trigger: string; description: string };

const BUILTIN_SECTIONS: { category: string; emoji: string; commands: BuiltinCmd[] }[] = [
  {
    category: "ترفيه — نكت", emoji: "😂",
    commands: [
      { trigger: "😈نكتة", description: "نكتة عربية عشوائية من 100 نكتة" },
      { trigger: "😈نكت", description: "مرادف لـ 😈نكتة" },
      { trigger: "😈ضحك", description: "نكتة مضحكة فورية" },
      { trigger: "😈اضحكني", description: "نكتة عشوائية" },
      { trigger: "😈هههه", description: "نكتة قصيرة سريعة" },
      { trigger: "😈هاها", description: "نكتة من مجتمع النكت" },
      { trigger: "😈نكتة طويلة", description: "نكتة مطوّلة مفصّلة" },
      { trigger: "😈نكتة سريعة", description: "نكتة من كلمة واحدة" },
    ],
  },
  {
    category: "تحفيز وإلهام", emoji: "💪",
    commands: [
      { trigger: "😈تحفيز", description: "عبارة تحفيزية من 100 اقتباس" },
      { trigger: "😈اقتباس", description: "اقتباس ملهم من مشاهير" },
      { trigger: "😈همة", description: "رسالة تشجيعية" },
      { trigger: "😈هيا", description: "تحفيز فوري" },
      { trigger: "😈شجعني", description: "تشجيع شخصي" },
      { trigger: "😈اقتبس", description: "اقتباس من مشاهير عالميين" },
      { trigger: "😈طاقة", description: "عبارة طاقة إيجابية" },
      { trigger: "😈يلا", description: "مرادف لـ 😈هيا" },
      { trigger: "😈صح", description: "كلمة تحفيزية قصيرة" },
      { trigger: "😈انطلق", description: "جملة انطلاق ودفع للأمام" },
    ],
  },
  {
    category: "حكم وأمثال عربية", emoji: "🌟",
    commands: [
      { trigger: "😈مثل", description: "مثل عربي من 80 مثل" },
      { trigger: "😈مثل عربي", description: "مرادف لـ 😈مثل" },
      { trigger: "😈حكمة", description: "حكمة من 60 حكمة" },
      { trigger: "😈قصيدة", description: "بيت شعر عربي كلاسيكي" },
      { trigger: "😈شعر", description: "مقطع شعري منتقى" },
      { trigger: "😈أمثال", description: "ثلاثة أمثال دفعة واحدة" },
      { trigger: "😈درر", description: "درة من درر الحكمة" },
      { trigger: "😈غريب", description: "مثل غريب ونادر" },
    ],
  },
  {
    category: "قرآن كريم وأدعية", emoji: "📖",
    commands: [
      { trigger: "😈آية", description: "آية قرآنية عشوائية مع التفسير" },
      { trigger: "😈قرآن", description: "مرادف لـ 😈آية" },
      { trigger: "😈سورة", description: "فاتحة أي سورة" },
      { trigger: "😈دعاء", description: "دعاء مأثور من السنة" },
      { trigger: "😈ذكر", description: "ذكر من أذكار الصباح أو المساء" },
      { trigger: "😈صباح", description: "أذكار الصباح كاملة" },
      { trigger: "😈مساء", description: "أذكار المساء كاملة" },
      { trigger: "😈نوم", description: "أذكار النوم" },
      { trigger: "😈استغفار", description: "صيغ الاستغفار" },
      { trigger: "😈تسبيح", description: "صيغة التسبيح والتهليل" },
      { trigger: "😈أسماء", description: "أسماء الله الحسنى" },
      { trigger: "😈أجر", description: "آية عن الثواب والأجر" },
      { trigger: "😈صلاة", description: "مواقيت الصلاة للمدينة المختارة" },
      { trigger: "😈هجرة", description: "آية عن الهجرة والصبر" },
    ],
  },
  {
    category: "معلومات عامة وعلوم", emoji: "🔬",
    commands: [
      { trigger: "😈معلومة", description: "معلومة علمية أو ثقافية مثيرة" },
      { trigger: "😈علم", description: "حقيقة علمية مدهشة" },
      { trigger: "😈اكتشاف", description: "اكتشاف علمي بارز" },
      { trigger: "😈فضاء", description: "معلومة عن الفضاء والكون" },
      { trigger: "😈نجم", description: "حقيقة عن النجوم" },
      { trigger: "😈كوكب", description: "معلومة عن أحد الكواكب" },
      { trigger: "😈مجرة", description: "معلومة عن المجرات" },
      { trigger: "😈ثقب أسود", description: "حقيقة عن الثقوب السوداء" },
      { trigger: "😈ديناصور", description: "حقيقة عن الديناصورات" },
      { trigger: "😈تشريح", description: "معلومة عن جسم الإنسان" },
      { trigger: "😈دماغ", description: "حقيقة مدهشة عن الدماغ" },
      { trigger: "😈DNA", description: "معلومة عن الحمض النووي" },
      { trigger: "😈كيمياء", description: "عنصر كيميائي مثير للاهتمام" },
      { trigger: "😈فيزياء", description: "قانون فيزيائي مبسّط" },
      { trigger: "😈رياضيات", description: "حقيقة رياضية مدهشة" },
    ],
  },
  {
    category: "تاريخ وجغرافيا", emoji: "🗺️",
    commands: [
      { trigger: "😈تاريخ", description: "حدث تاريخي في مثل هذا اليوم" },
      { trigger: "😈حضارة", description: "معلومة عن حضارة قديمة" },
      { trigger: "😈دولة", description: "معلومات عن دولة عشوائية" },
      { trigger: "😈عاصمة", description: "اختبار: ما عاصمة هذه الدولة؟" },
      { trigger: "😈جبل", description: "أعلى جبال العالم" },
      { trigger: "😈نهر", description: "أشهر أنهار العالم" },
      { trigger: "😈بحر", description: "معلومة عن أحد البحار" },
      { trigger: "😈صحراء", description: "حقيقة عن الصحراء الكبرى" },
      { trigger: "😈عجائب", description: "عجيبة من عجائب الدنيا القديمة أو الجديدة" },
      { trigger: "😈حرب", description: "معلومة عن حرب تاريخية" },
      { trigger: "😈ملك", description: "معلومة عن ملك أو حاكم شهير" },
      { trigger: "😈خليفة", description: "معلومة عن أحد الخلفاء الراشدين" },
    ],
  },
  {
    category: "صحة ولياقة بدنية", emoji: "🏃",
    commands: [
      { trigger: "😈صحة", description: "نصيحة صحية يومية" },
      { trigger: "😈تمرين", description: "تمرين رياضي سريع" },
      { trigger: "😈حمية", description: "نظام غذائي مقترح" },
      { trigger: "😈سعرات", description: "سعرات حرارية لأكلة مشهورة" },
      { trigger: "😈فيتامين", description: "معلومة عن فيتامين مهم" },
      { trigger: "😈نوم", description: "نصيحة لنوم أفضل" },
      { trigger: "😈ضغط", description: "طرق خفض ضغط الدم" },
      { trigger: "😈سكر", description: "نصائح لمرضى السكر" },
      { trigger: "😈ماء", description: "أهمية شرب الماء" },
      { trigger: "😈مشي", description: "فوائد المشي اليومي" },
      { trigger: "😈يوغا", description: "حركة يوغا سريعة" },
      { trigger: "😈تنفس", description: "تمرين تنفس للاسترخاء" },
      { trigger: "😈ظهر", description: "تمارين لتخفيف ألم الظهر" },
    ],
  },
  {
    category: "طبخ وأكل", emoji: "🍳",
    commands: [
      { trigger: "😈وصفة", description: "وصفة طبخ سهلة وسريعة" },
      { trigger: "😈أكل", description: "اقتراح أكلة للفطور/الغداء/العشاء" },
      { trigger: "😈حلى", description: "وصفة حلوى سريعة" },
      { trigger: "😈كيك", description: "وصفة كيك بسيطة" },
      { trigger: "😈مشروب", description: "وصفة مشروب صحي" },
      { trigger: "😈سموثي", description: "وصفة سموذي فواكه" },
      { trigger: "😈منقوشة", description: "طريقة عمل منقوشة" },
      { trigger: "😈مقلوبة", description: "طريقة عمل مقلوبة" },
      { trigger: "😈كبسة", description: "وصفة الكبسة السعودية" },
      { trigger: "😈مطبخ", description: "نصيحة طبخ مفيدة" },
      { trigger: "😈توابل", description: "معلومة عن توابل وبهارات" },
      { trigger: "😈بروتين", description: "أفضل مصادر البروتين" },
    ],
  },
  {
    category: "رياضة", emoji: "⚽",
    commands: [
      { trigger: "😈كرة", description: "أحدث أخبار كرة القدم" },
      { trigger: "😈نتائج", description: "نتائج آخر مباريات" },
      { trigger: "😈ترتيب", description: "ترتيب الدوريات الكبرى" },
      { trigger: "😈هدف", description: "أجمل هدف في التاريخ" },
      { trigger: "😈لاعب", description: "معلومة عن لاعب شهير" },
      { trigger: "😈بطولة", description: "معلومة عن بطولة عالمية" },
      { trigger: "😈تنس", description: "آخر أخبار التنس" },
      { trigger: "😈سلة", description: "أخبار كرة السلة" },
      { trigger: "😈سباق", description: "نتائج الفورمولا 1" },
      { trigger: "😈أولمبياد", description: "معلومة عن الألعاب الأولمبية" },
      { trigger: "😈أبطال", description: "بطل العالم في رياضة معينة" },
    ],
  },
  {
    category: "تكنولوجيا وبرمجة", emoji: "💻",
    commands: [
      { trigger: "😈تقنية", description: "آخر أخبار التكنولوجيا" },
      { trigger: "😈ذكاء اصطناعي", description: "معلومة عن الذكاء الاصطناعي" },
      { trigger: "😈برمجة", description: "نصيحة برمجية للمبتدئين" },
      { trigger: "😈لغة برمجة", description: "معلومة عن لغة برمجة" },
      { trigger: "😈هاك", description: "نصيحة أمن معلومات" },
      { trigger: "😈بلوكتشين", description: "شرح مبسط للبلوكتشين" },
      { trigger: "😈ميتافيرس", description: "معلومة عن الميتافيرس" },
      { trigger: "😈روبوت", description: "معلومة عن الروبوتات" },
      { trigger: "😈ابل", description: "آخر أخبار Apple" },
      { trigger: "😈أندرويد", description: "آخر مميزات Android" },
      { trigger: "😈ألعاب", description: "آخر ألعاب الفيديو" },
      { trigger: "😈نت", description: "نصائح لتسريع الإنترنت" },
      { trigger: "😈VPN", description: "ما هو الـ VPN ولماذا تحتاجه؟" },
      { trigger: "😈مفتاح", description: "نصيحة أمان لكلمات المرور" },
    ],
  },
  {
    category: "اقتصاد وعملات", emoji: "💰",
    commands: [
      { trigger: "😈ذهب", description: "سعر الذهب الحالي" },
      { trigger: "😈دولار", description: "سعر صرف الدولار" },
      { trigger: "😈يورو", description: "سعر صرف اليورو" },
      { trigger: "😈بيتكوين", description: "سعر البيتكوين الحالي" },
      { trigger: "😈عملة", description: "معلومة عن عملة رقمية" },
      { trigger: "😈بورصة", description: "أحداث البورصة العالمية" },
      { trigger: "😈استثمار", description: "نصيحة استثمارية للمبتدئين" },
      { trigger: "😈نفط", description: "سعر النفط العالمي" },
      { trigger: "😈مدخرات", description: "طرق الادخار الذكي" },
      { trigger: "😈تضخم", description: "شرح التضخم الاقتصادي" },
      { trigger: "😈ريادة", description: "نصيحة لرواد الأعمال" },
    ],
  },
  {
    category: "أدب وشعر عربي", emoji: "📚",
    commands: [
      { trigger: "😈شاعر", description: "معلومة عن شاعر عربي مشهور" },
      { trigger: "😈بيت", description: "بيت شعر مختار" },
      { trigger: "😈قصة", description: "قصة قصيرة ملهمة" },
      { trigger: "😈رواية", description: "توصية برواية عربية" },
      { trigger: "😈المتنبي", description: "بيت شعر للمتنبي" },
      { trigger: "😈درويش", description: "مقتطف من محمود درويش" },
      { trigger: "😈نزار", description: "بيت من نزار قباني" },
      { trigger: "😈أدونيس", description: "مقطع شعري لأدونيس" },
      { trigger: "😈حكاية", description: "حكاية شعبية عربية" },
      { trigger: "😈أساطير", description: "أسطورة عربية قديمة" },
    ],
  },
  {
    category: "مزاح وتحدي", emoji: "🎯",
    commands: [
      { trigger: "😈سؤال", description: "سؤال اختبار ثقافي" },
      { trigger: "😈لغز", description: "لغز ذكاء محير" },
      { trigger: "😈تحدي", description: "تحدي يومي جديد" },
      { trigger: "😈اختبار", description: "اختبار شخصية سريع" },
      { trigger: "😈من أنا", description: "لعبة تخمين شخصية مشهورة" },
      { trigger: "😈وين", description: "لعبة تخمين مكان" },
      { trigger: "😈صح غلط", description: "سؤال صح أم خطأ" },
      { trigger: "😈اختر", description: "هذا أو ذاك؟ خيار بين شيئين" },
      { trigger: "😈أسرع", description: "تحدي السرعة في الإجابة" },
      { trigger: "😈زوجي فردي", description: "تحدي رياضي سريع" },
    ],
  },
  {
    category: "طقس وبيئة", emoji: "🌤️",
    commands: [
      { trigger: "😈طقس", description: "حالة الطقس للمدينة المحددة" },
      { trigger: "😈حرارة", description: "درجة الحرارة الآن" },
      { trigger: "😈مطر", description: "توقعات الأمطار" },
      { trigger: "😈رياح", description: "سرعة الرياح الحالية" },
      { trigger: "😈رطوبة", description: "نسبة الرطوبة" },
      { trigger: "😈غد", description: "توقعات طقس الغد" },
      { trigger: "😈أسبوع", description: "توقعات طقس الأسبوع" },
      { trigger: "😈تلوث", description: "مستوى تلوث الهواء" },
      { trigger: "😈ببساطة", description: "شرح مبسط لحالة الطقس" },
    ],
  },
  {
    category: "سياحة وسفر", emoji: "✈️",
    commands: [
      { trigger: "😈سياحة", description: "وجهة سياحية مميزة" },
      { trigger: "😈سفر", description: "نصيحة سفر مهمة" },
      { trigger: "😈فندق", description: "نصيحة لاختيار فندق" },
      { trigger: "😈مطار", description: "معلومات عن مطار مشهور" },
      { trigger: "😈تذكرة", description: "نصائح لأرخص تذاكر الطيران" },
      { trigger: "😈فيزا", description: "معلومة عن تأشيرات السفر" },
      { trigger: "😈مكة", description: "معلومات عن مكة المكرمة" },
      { trigger: "😈المدينة", description: "معلومات عن المدينة المنورة" },
      { trigger: "😈باريس", description: "ما يجب زيارته في باريس" },
      { trigger: "😈دبي", description: "أفضل أماكن دبي السياحية" },
      { trigger: "😈تركيا", description: "معلومات سياحية عن تركيا" },
    ],
  },
  {
    category: "حيوانات وطبيعة", emoji: "🦁",
    commands: [
      { trigger: "😈حيوان", description: "معلومة عن حيوان مثير" },
      { trigger: "😈أسد", description: "حقائق عن الأسود" },
      { trigger: "😈دلفين", description: "معلومة عن الدلافين" },
      { trigger: "😈نحلة", description: "أسرار النحل" },
      { trigger: "😈أخطبوط", description: "حقائق عن الأخطبوط" },
      { trigger: "😈ثعلب", description: "أذكى مخلوقات الطبيعة" },
      { trigger: "😈نبات", description: "معلومة عن نبات مثير" },
      { trigger: "😈غابة", description: "حقائق عن الغابات المطيرة" },
      { trigger: "😈بحر", description: "كائن بحري غريب" },
      { trigger: "😈حشرة", description: "حقيقة مدهشة عن حشرة" },
      { trigger: "😈ديك", description: "لماذا يصيح الديك صباحاً؟" },
    ],
  },
  {
    category: "لغة عربية وقاموس", emoji: "📝",
    commands: [
      { trigger: "😈كلمة", description: "كلمة عربية نادرة مع معناها" },
      { trigger: "😈معنى", description: "معنى مصطلح عربي" },
      { trigger: "😈لغة", description: "معلومة عن اللغة العربية" },
      { trigger: "😈أصل", description: "أصل كلمة عربية شائعة" },
      { trigger: "😈ترجمة", description: "ترجمة كلمة للإنجليزية" },
      { trigger: "😈مترادف", description: "مترادفات كلمة عربية" },
      { trigger: "😈ضد", description: "أضداد كلمة عربية" },
      { trigger: "😈جمع", description: "جمع كلمة صعبة" },
      { trigger: "😈فصحى", description: "ماذا تعني هذه الكلمة الفصيحة؟" },
      { trigger: "😈عامية", description: "الفرق بين عاميات عربية" },
    ],
  },
  {
    category: "صور وملصقات", emoji: "🖼️",
    commands: [
      { trigger: "😈صورة", description: "صورة عشوائية مميزة" },
      { trigger: "😈ستيكر", description: "ملصق واتساب مميز" },
      { trigger: "😈صور قطط", description: "صورة قطة لطيفة" },
      { trigger: "😈طبيعة", description: "صورة طبيعة خلابة" },
      { trigger: "😈ميم", description: "صورة ميم عربية" },
      { trigger: "😈GIF", description: "صورة متحركة مضحكة" },
      { trigger: "😈خلفية", description: "خلفية هاتف جميلة" },
      { trigger: "😈وطن", description: "صورة من مناطق عربية" },
    ],
  },
  {
    category: "إدارة المجموعات", emoji: "👥",
    commands: [
      { trigger: "😈ترحيب", description: "رسالة ترحيب بعضو جديد" },
      { trigger: "😈وداع", description: "رسالة وداع لعضو مغادر" },
      { trigger: "😈قوانين", description: "عرض قوانين المجموعة" },
      { trigger: "😈تحذير", description: "إرسال تحذير رسمي لعضو" },
      { trigger: "😈بان", description: "حظر مؤقت لعضو مخالف" },
      { trigger: "😈أعضاء", description: "عدد أعضاء المجموعة" },
      { trigger: "😈نشاط", description: "أكثر الأعضاء نشاطاً" },
      { trigger: "😈هدأ", description: "رسالة تهدئة للنقاشات الحامية" },
      { trigger: "😈تصويت", description: "فتح تصويت في المجموعة" },
      { trigger: "😈إعلان", description: "إعلان رسمي للمجموعة" },
      { trigger: "😈رابط", description: "رابط دعوة جديد للمجموعة" },
      { trigger: "😈أدمن", description: "قائمة المشرفين" },
      { trigger: "😈متى", description: "متى أُنشئت المجموعة؟" },
      { trigger: "😈صامت", description: "كتم المجموعة مؤقتاً" },
      { trigger: "😈فتح", description: "السماح لكل الأعضاء بالنشر" },
      { trigger: "😈إغلاق", description: "قصر النشر على المشرفين فقط" },
    ],
  },
  {
    category: "حظ وتنبؤات", emoji: "🔮",
    commands: [
      { trigger: "😈حظك", description: "حظك اليوم بالتفصيل" },
      { trigger: "😈برجك", description: "توقعات برجك الفلكي" },
      { trigger: "😈فأل", description: "فأل حسن من القرآن الكريم" },
      { trigger: "😈بطاقة", description: "بطاقة تاروت عشوائية" },
      { trigger: "😈مستقبل", description: "تنبؤ مرح بمستقبلك" },
      { trigger: "😈رقم محظوظ", description: "رقمك المحظوظ اليوم" },
      { trigger: "😈لون محظوظ", description: "لونك المحظوظ اليوم" },
      { trigger: "😈يوم", description: "توقعات يومك" },
      { trigger: "😈أسبوعك", description: "توقعات أسبوعك" },
      { trigger: "😈زواج", description: "توقعات تنبؤية مرحة عن الزواج" },
    ],
  },
  {
    category: "ألعاب نصية تفاعلية", emoji: "🎮",
    commands: [
      { trigger: "😈تريند", description: "حدث عشوائي مضحك عنك" },
      { trigger: "😈روليت", description: "روليت روسي نصي" },
      { trigger: "😈شخصية", description: "أي شخصية خيالية أنت؟" },
      { trigger: "😈حرب نجوم", description: "أي جانب ستختار؟" },
      { trigger: "😈فريق", description: "توزيع عشوائي لفريقين" },
      { trigger: "😈أول أو أخير", description: "لعبة ترتيب عشوائي" },
      { trigger: "😈خمّن", description: "خمّن الشخصية من وصفها" },
      { trigger: "😈سر", description: "يكشف لك سراً من أسرار الكون" },
      { trigger: "😈جريمة", description: "سيناريو جريمة تحقيق نصي" },
      { trigger: "😈مغامرة", description: "قصة مغامرة تفاعلية" },
      { trigger: "😈مونوبولي", description: "رمي الحظ في مونوبولي النصي" },
      { trigger: "😈كذاب", description: "اختبر أكذوبتك" },
    ],
  },
  {
    category: "صداقة وعلاقات", emoji: "💛",
    commands: [
      { trigger: "😈صديق", description: "رسالة لأعز صديق" },
      { trigger: "😈حب", description: "رسالة رومانسية جميلة" },
      { trigger: "😈شكراً", description: "رسالة شكر وامتنان" },
      { trigger: "😈اعتذار", description: "رسالة اعتذار صادقة" },
      { trigger: "😈مشتاق", description: "رسالة اشتياق للبعيد" },
      { trigger: "😈عيد ميلاد", description: "تهنئة عيد ميلاد مميزة" },
      { trigger: "😈زواج", description: "تهنئة بالزواج" },
      { trigger: "😈مولود", description: "تهنئة بالمولود الجديد" },
      { trigger: "😈نجاح", description: "تهنئة بالنجاح والتخرج" },
      { trigger: "😈سلام", description: "رسالة سلام ومحبة" },
    ],
  },
  {
    category: "أخبار وأحداث", emoji: "📰",
    commands: [
      { trigger: "😈أخبار", description: "ملخص آخر الأخبار العربية" },
      { trigger: "😈عالم", description: "أبرز حدث عالمي اليوم" },
      { trigger: "😈رياضة", description: "آخر أخبار الرياضة" },
      { trigger: "😈تقنية أخبار", description: "آخر أخبار التقنية" },
      { trigger: "😈اقتصاد أخبار", description: "أبرز أخبار الاقتصاد" },
      { trigger: "😈سياسة", description: "أحداث سياسية بارزة" },
      { trigger: "😈كورة", description: "آخر أخبار كرة القدم" },
      { trigger: "😈فن", description: "أخبار الفن والترفيه" },
    ],
  },
  {
    category: "رياضيات وحسابات", emoji: "🔢",
    commands: [
      { trigger: "😈حساب", description: "حل عملية حسابية" },
      { trigger: "😈جذر", description: "الجذر التربيعي لرقم" },
      { trigger: "😈مضاعفات", description: "مضاعفات رقم معين" },
      { trigger: "😈عملات حساب", description: "تحويل عملات بالحساب" },
      { trigger: "😈وزن", description: "تحويل وحدات الوزن" },
      { trigger: "😈طول", description: "تحويل وحدات الطول" },
      { trigger: "😈حرارة تحويل", description: "تحويل درجات الحرارة" },
      { trigger: "😈فائدة", description: "حساب الفائدة البنكية" },
    ],
  },
  {
    category: "منوعات إسلامية", emoji: "☪️",
    commands: [
      { trigger: "😈هجري", description: "التاريخ الهجري اليوم" },
      { trigger: "😈رمضان", description: "معلومة عن شهر رمضان" },
      { trigger: "😈حج", description: "معلومة عن الحج والعمرة" },
      { trigger: "😈فقه", description: "مسألة فقهية مبسّطة" },
      { trigger: "😈سيرة", description: "معلومة من السيرة النبوية" },
      { trigger: "😈صحابي", description: "معلومة عن صحابي كريم" },
      { trigger: "😈حديث", description: "حديث نبوي شريف" },
      { trigger: "😈خلفاء", description: "معلومة عن الخلفاء الراشدين" },
    ],
  },
  {
    category: "أمن وخصوصية", emoji: "🔒",
    commands: [
      { trigger: "😈أمان", description: "نصيحة أمان رقمي يومية" },
      { trigger: "😈كلمة مرور", description: "كيفية إنشاء كلمة مرور قوية" },
      { trigger: "😈تصيد", description: "كيف تتجنب رسائل التصيد؟" },
      { trigger: "😈خصوصية", description: "نصيحة حماية الخصوصية" },
      { trigger: "😈2FA", description: "شرح التحقق بخطوتين" },
      { trigger: "😈سرقة هوية", description: "ماذا تفعل عند سرقة هويتك؟" },
      { trigger: "😈اختراق", description: "هل تعرّضت للاختراق؟ كيف تعرف؟" },
      { trigger: "😈مكافحة فيروسات", description: "أفضل برامج الحماية" },
    ],
  },
  {
    category: "مواصلات ونقل", emoji: "🚗",
    commands: [
      { trigger: "😈سيارة", description: "نصيحة لصيانة السيارة" },
      { trigger: "😈بنزين", description: "سعر الوقود الحالي" },
      { trigger: "😈مترو", description: "خطوط مترو في مدن عربية" },
      { trigger: "😈قطار", description: "معلومة عن القطارات السريعة" },
      { trigger: "😈طيران", description: "نصيحة للسفر بالطيارة" },
      { trigger: "😈حوادث", description: "نصائح الوقاية من حوادث الطرق" },
      { trigger: "😈سائق", description: "آداب قيادة السيارة" },
    ],
  },
  {
    category: "تعليم وتطوير الذات", emoji: "🎓",
    commands: [
      { trigger: "😈تعلم", description: "منهج تعلم سريع لمهارة جديدة" },
      { trigger: "😈كتاب", description: "توصية بكتاب تطوير ذات" },
      { trigger: "😈كورس", description: "كورس مجاني عبر الإنترنت" },
      { trigger: "😈YouTube", description: "قناة يوتيوب تعليمية" },
      { trigger: "😈إنجليزي", description: "درس إنجليزي سريع" },
      { trigger: "😈مهارة", description: "مهارة يُنصح بتعلمها" },
      { trigger: "😈ذاكرة", description: "تقنية تحسين الذاكرة" },
      { trigger: "😈تركيز", description: "أسلوب Pomodoro للتركيز" },
      { trigger: "😈مذاكرة", description: "أفضل طرق المذاكرة" },
      { trigger: "😈امتحان", description: "نصائح نجاح الامتحانات" },
    ],
  },
  {
    category: "أزياء وجمال", emoji: "👗",
    commands: [
      { trigger: "😈أزياء", description: "نصيحة موضة اليوم" },
      { trigger: "😈ملابس", description: "كيف تختار ملابسك؟" },
      { trigger: "😈تنسيق", description: "كيف تنسّق ألوان ملابسك؟" },
      { trigger: "😈عطر", description: "توصية بعطر مناسب" },
      { trigger: "😈بشرة", description: "نصيحة للعناية بالبشرة" },
      { trigger: "😈شعر", description: "نصيحة العناية بالشعر" },
      { trigger: "😈جمال", description: "وصفة جمال طبيعية" },
      { trigger: "😈نظارات", description: "كيف تختار نظاراتك؟" },
    ],
  },
  {
    category: "منوعات مرح", emoji: "🎉",
    commands: [
      { trigger: "😈حقيقة", description: "حقيقة صادمة وغير متوقعة" },
      { trigger: "😈عشوائي", description: "شيء عشوائي تماماً" },
      { trigger: "😈بالعكس", description: "جملة مقلوبة" },
      { trigger: "😈فضفضة", description: "استمع لمشكلتك وردّ بتعاطف" },
      { trigger: "😈مدح", description: "مدح فردي لشخص في المجموعة" },
      { trigger: "😈اليوم", description: "ما أهمية هذا اليوم في التاريخ؟" },
      { trigger: "😈ولا كذب", description: "حدث عجيب حقيقي" },
      { trigger: "😈حيلة", description: "حيلة يومية مفيدة" },
      { trigger: "😈ازا", description: "ماذا تفعل إذا؟ موقف مرح" },
      { trigger: "😈اعتراف", description: "اعتراف طريف مجهول" },
      { trigger: "😈نوع", description: "ما نوع شخصيتك؟ MBTI" },
      { trigger: "😈قياس", description: "قياس IQ مرح" },
    ],
  },
];

export default function Commands() {
  const { data, isLoading } = useGetCommands();
  const createCmd = useCreateCommand();
  const updateCmd = useUpdateCommand();
  const deleteCmd = useDeleteCommand();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ trigger: "", response: "", enabled: true });
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [builtinSearch, setBuiltinSearch] = useState("");

  const cmds = data?.commands ?? [];

  function openNew() { setForm({ trigger: "", response: "", enabled: true }); setEditId(null); setOpen(true); }
  function openEdit(c: { id: number; trigger: string; response: string; isActive: boolean }) {
    setForm({ trigger: c.trigger, response: c.response, enabled: c.isActive }); setEditId(c.id); setOpen(true);
  }

  async function save() {
    if (!form.trigger || !form.response) { toast({ title: "اكتب الأمر والرد", variant: "destructive" }); return; }
    try {
      if (editId !== null) {
        await updateCmd.mutateAsync({ id: editId, data: { trigger: form.trigger, response: form.response, isActive: form.enabled } });
        toast({ title: "تم التحديث" });
      } else {
        await createCmd.mutateAsync({ data: { trigger: form.trigger, response: form.response, isActive: form.enabled } });
        toast({ title: "تم الإضافة" });
      }
      qc.invalidateQueries({ queryKey: getGetCommandsQueryKey() });
      setOpen(false);
    } catch { toast({ title: "خطأ في الحفظ", variant: "destructive" }); }
  }

  async function del(id: number) {
    try { await deleteCmd.mutateAsync({ id }); qc.invalidateQueries({ queryKey: getGetCommandsQueryKey() }); toast({ title: "تم الحذف" }); }
    catch { toast({ title: "خطأ في الحذف", variant: "destructive" }); }
  }

  const filteredCmds = cmds.filter(c => !search || c.trigger.includes(search) || c.response.includes(search));

  const filteredSections = builtinSearch
    ? BUILTIN_SECTIONS.map(s => ({ ...s, commands: s.commands.filter(c => c.trigger.toLowerCase().includes(builtinSearch.toLowerCase()) || c.description.toLowerCase().includes(builtinSearch.toLowerCase())) })).filter(s => s.commands.length > 0)
    : BUILTIN_SECTIONS;

  const totalBuiltins = BUILTIN_SECTIONS.reduce((a, s) => a + s.commands.length, 0);

  return (
    <AppLayout>
      <div className="space-y-7" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2.5">
              <TerminalSquare className="w-6 h-6 text-primary" /> الأوامر
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {totalBuiltins} أمر مدمج · {cmds.length} أوامر مخصصة
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" onClick={openNew}><Plus className="w-4 h-4" /> أمر مخصص</Button>
            </DialogTrigger>
            <DialogContent dir="rtl" className="max-w-lg">
              <DialogHeader><DialogTitle>{editId ? "تعديل الأمر" : "إضافة أمر جديد"}</DialogTitle></DialogHeader>
              <div className="space-y-4 py-2">
                <div>
                  <Label className="text-sm font-semibold mb-1.5 block">كلمة التشغيل</Label>
                  <Input placeholder="مثال: 😈مرحبا" value={form.trigger} onChange={e => setForm(f => ({ ...f, trigger: e.target.value }))} className="text-right" />
                </div>
                <div>
                  <Label className="text-sm font-semibold mb-1.5 block">الرد التلقائي</Label>
                  <Textarea placeholder="اكتب الرد هنا..." value={form.response} onChange={e => setForm(f => ({ ...f, response: e.target.value }))} rows={4} className="text-right resize-none" />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold">مُفعَّل</Label>
                  <Switch checked={form.enabled} onCheckedChange={v => setForm(f => ({ ...f, enabled: v }))} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
                <Button onClick={save} disabled={createCmd.isPending || updateCmd.isPending}>
                  {(createCmd.isPending || updateCmd.isPending) ? <Loader2 className="w-4 h-4 animate-spin ml-2" /> : null}
                  حفظ
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Custom Commands */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" /> الأوامر المخصصة ({cmds.length})
              </CardTitle>
              <div className="relative">
                <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input placeholder="بحث..." value={search} onChange={e => setSearch(e.target.value)} className="pr-8 h-8 text-sm text-right w-44" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : filteredCmds.length === 0 ? (
              <div className="text-center py-10">
                <TerminalSquare className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">{search ? "لا نتائج" : "لا توجد أوامر مخصصة بعد"}</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-border">
                    <TableHead className="text-right text-xs font-bold text-muted-foreground w-36">الأمر</TableHead>
                    <TableHead className="text-right text-xs font-bold text-muted-foreground">الرد</TableHead>
                    <TableHead className="text-right text-xs font-bold text-muted-foreground w-20">الحالة</TableHead>
                    <TableHead className="w-20" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCmds.map(c => (
                    <TableRow key={c.id} className="border-border hover:bg-muted/20">
                      <TableCell><code className="text-xs bg-muted/50 px-2 py-1 rounded-lg font-mono">{c.trigger}</code></TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-xs truncate">{c.response}</TableCell>
                      <TableCell>
                        {c.isActive
                          ? <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px] gap-1"><CheckCircle2 className="w-2.5 h-2.5" /> مفعّل</Badge>
                          : <Badge className="bg-muted text-muted-foreground text-[10px] gap-1"><XCircle className="w-2.5 h-2.5" /> معطّل</Badge>}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => openEdit(c)}><Edit2 className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => del(c.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Built-in Commands */}
        <div>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <h2 className="text-lg font-black flex items-center gap-2">
                <Lock className="w-4 h-4 text-primary" /> الأوامر المدمجة
                <Badge className="bg-primary/10 text-primary border-primary/20">{totalBuiltins}+ أمر</Badge>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">جميع الأوامر تبدأ بـ 😈 وتعمل تلقائياً</p>
            </div>
            <div className="relative">
              <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input placeholder="ابحث في الأوامر..." value={builtinSearch} onChange={e => setBuiltinSearch(e.target.value)} className="pr-8 h-8 text-sm text-right w-52" />
            </div>
          </div>
          <div className="space-y-2">
            {filteredSections.map(section => (
              <Card key={section.category} className="border-border overflow-hidden">
                <button
                  className="w-full flex items-center gap-3 p-4 hover:bg-muted/20 transition-colors text-right"
                  onClick={() => setExpanded(expanded === section.category ? null : section.category)}
                >
                  <span className="text-xl">{section.emoji}</span>
                  <div className="flex-1 text-right">
                    <span className="text-sm font-bold">{section.category}</span>
                    <Badge variant="outline" className="mr-2 text-[10px]">{section.commands.length} أمر</Badge>
                  </div>
                  {expanded === section.category ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />}
                </button>
                {expanded === section.category && (
                  <div className="border-t border-border">
                    <Table>
                      <TableHeader>
                        <TableRow className="hover:bg-transparent border-border">
                          <TableHead className="text-right text-xs font-bold text-muted-foreground w-44">الأمر</TableHead>
                          <TableHead className="text-right text-xs font-bold text-muted-foreground">الوصف</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {section.commands.map(cmd => (
                          <TableRow key={cmd.trigger} className="border-border hover:bg-muted/10">
                            <TableCell><code className="text-xs bg-muted/50 px-2 py-1 rounded-lg font-mono">{cmd.trigger}</code></TableCell>
                            <TableCell className="text-xs text-muted-foreground">{cmd.description}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
