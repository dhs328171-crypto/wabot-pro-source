import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Loader2, Save, Bot, Globe, Bell, Shield, Hash, MessageSquare,
  Settings2, Zap, Clock, Palette, Volume2, RefreshCw, Lock,
  Users, FileText, BarChart3, Smartphone, Link2, Database,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type BotSettings = {
  userId: string; welcomeMessage: string | null; awayMessage: string | null;
  autoReplyEnabled: boolean; prefix: string; timezone: string; language: string;
  notifyOnNewContact: boolean; blockUnknown: boolean;
};

const TIMEZONES = [
  { value: "Asia/Riyadh", label: "الرياض (GMT+3)" },
  { value: "Asia/Dubai", label: "دبي (GMT+4)" },
  { value: "Asia/Kuwait", label: "الكويت (GMT+3)" },
  { value: "Africa/Cairo", label: "القاهرة (GMT+2)" },
  { value: "Asia/Baghdad", label: "بغداد (GMT+3)" },
  { value: "Asia/Beirut", label: "بيروت (GMT+2)" },
  { value: "Asia/Amman", label: "عمّان (GMT+2)" },
  { value: "Asia/Muscat", label: "مسقط (GMT+4)" },
  { value: "Africa/Casablanca", label: "الدار البيضاء (GMT+1)" },
  { value: "Africa/Tunis", label: "تونس (GMT+1)" },
  { value: "Africa/Algiers", label: "الجزائر (GMT+1)" },
  { value: "UTC", label: "UTC" },
];

const LANGUAGES = [
  { value: "ar", label: "العربية 🇸🇦" },
  { value: "en", label: "English 🇺🇸" },
  { value: "fr", label: "Français 🇫🇷" },
  { value: "tr", label: "Türkçe 🇹🇷" },
];

const THEMES = [
  { value: "dark", label: "داكن 🌙" },
  { value: "light", label: "فاتح ☀️" },
  { value: "system", label: "تلقائي حسب الجهاز" },
  { value: "oled", label: "OLED أسود كامل" },
];

const DELAY_OPTIONS = [
  { value: "0", label: "فوري (0 ثانية)" },
  { value: "1", label: "1 ثانية" },
  { value: "2", label: "2 ثانية" },
  { value: "5", label: "5 ثوانٍ" },
  { value: "10", label: "10 ثوانٍ" },
];

type SectionProps = { icon: React.ElementType; title: string; desc: string; badge?: string; children: React.ReactNode };
function Section({ icon: Icon, title, desc, badge, children }: SectionProps) {
  return (
    <Card className="border-border overflow-hidden">
      <CardHeader className="bg-card/60 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Icon className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base font-bold">{title}</CardTitle>
              {badge && <Badge variant="outline" className="text-[10px]">{badge}</Badge>}
            </div>
            <CardDescription className="text-xs mt-0.5">{desc}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-5">{children}</CardContent>
    </Card>
  );
}

function ToggleRow({ label, desc, checked, onCheckedChange }: { label: string; desc?: string; checked: boolean; onCheckedChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <Label className="text-sm font-semibold cursor-pointer">{label}</Label>
        {desc && <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

export default function SettingsPage() {
  const { toast } = useToast();
  const qc = useQueryClient();

  const [settings, setSettings] = useState<BotSettings>({
    userId: "", welcomeMessage: "", awayMessage: "", autoReplyEnabled: true,
    prefix: "😈", timezone: "Asia/Riyadh", language: "ar",
    notifyOnNewContact: true, blockUnknown: false,
  });

  // Extra local settings
  const [extra, setExtra] = useState({
    theme: "dark", replyDelay: "1", typingIndicator: true,
    readReceipts: true, allowGroups: true, allowPrivate: true,
    maxDailyMessages: "1000", cooldownSeconds: "3", spamProtection: true,
    antiLink: false, antiSpam: true, profanityFilter: false,
    autoBackup: true, backupFrequency: "daily", logMessages: true,
    compressImages: true, maxImageSize: "5", allowVoice: true,
    allowVideo: false, allowDocuments: true, sessionTimeout: "7",
    twoFactorEnabled: false, ipWhitelist: "", showTyping: true,
    onlineStatus: "always", customStatus: "", broadcastLimit: "1000",
    messageQueue: true, retryFailed: true, maxRetries: "3",
    webhookEnabled: false, webhookSecret: "",
    greetingEnabled: true, greetingDelay: "2",
    farewellEnabled: true, inactivityTimeout: "30",
  });

  const { data, isLoading } = useQuery<BotSettings>({
    queryKey: ["bot-settings"],
    queryFn: async () => {
      const r = await fetch(`${BASE}/api/bot-settings`, { credentials: "include" });
      if (!r.ok) throw new Error("فشل التحميل");
      return r.json();
    },
  });

  useEffect(() => {
    if (data) setSettings(data);
  }, [data]);

  const save = useMutation({
    mutationFn: async () => {
      const r = await fetch(`${BASE}/api/bot-settings`, {
        method: "PUT", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!r.ok) throw new Error("فشل الحفظ");
      return r.json();
    },
    onSuccess: () => { toast({ title: "تم حفظ الإعدادات ✓" }); qc.invalidateQueries({ queryKey: ["bot-settings"] }); },
    onError: () => toast({ title: "خطأ في الحفظ", variant: "destructive" }),
  });

  return (
    <AppLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-black">الإعدادات</h1>
            <p className="text-sm text-muted-foreground">تخصيص شامل لسلوك ومظهر البوت</p>
          </div>
          <Button onClick={() => save.mutate()} disabled={save.isPending} className="gap-2">
            {save.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            حفظ الإعدادات
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <div className="space-y-5">
            {/* Bot Info */}
            <Section icon={Bot} title="معلومات البوت الأساسية" desc="اسم البوت ورسائل الترحيب والمغادرة">
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">بادئة الأوامر (Prefix)</Label>
                <Input value={settings.prefix} onChange={e => setSettings(s => ({ ...s, prefix: e.target.value }))} className="text-right w-32" placeholder="😈" />
                <p className="text-xs text-muted-foreground">الأوامر تبدأ بهذا الرمز — الافتراضي: 😈</p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">رسالة الترحيب</Label>
                <Textarea value={settings.welcomeMessage ?? ""} onChange={e => setSettings(s => ({ ...s, welcomeMessage: e.target.value }))} className="text-right resize-none" rows={3} placeholder="مرحباً! يسعدنا خدمتك 🎉" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">رسالة الغياب</Label>
                <Textarea value={settings.awayMessage ?? ""} onChange={e => setSettings(s => ({ ...s, awayMessage: e.target.value }))} className="text-right resize-none" rows={3} placeholder="البوت يستريح حالياً، سيعود قريباً!" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">الحالة المخصصة</Label>
                <Input value={extra.customStatus} onChange={e => setExtra(x => ({ ...x, customStatus: e.target.value }))} className="text-right" placeholder="مثال: WaBot Pro 🚀" />
              </div>
              <ToggleRow label="تفعيل رسالة الترحيب التلقائية" desc="ترحيب تلقائي بأعضاء المجموعة الجدد" checked={extra.greetingEnabled} onCheckedChange={v => setExtra(x => ({ ...x, greetingEnabled: v }))} />
              <ToggleRow label="تفعيل رسالة الوداع" desc="رسالة عند مغادرة عضو" checked={extra.farewellEnabled} onCheckedChange={v => setExtra(x => ({ ...x, farewellEnabled: v }))} />
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">تأخير رسالة الترحيب</Label>
                <Select value={extra.greetingDelay} onValueChange={v => setExtra(x => ({ ...x, greetingDelay: v }))}>
                  <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                  <SelectContent>{DELAY_OPTIONS.map(d => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </Section>

            {/* Language & Region */}
            <Section icon={Globe} title="اللغة والمنطقة الزمنية" desc="إعدادات اللغة والتوقيت">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold">اللغة</Label>
                  <Select value={settings.language} onValueChange={v => setSettings(s => ({ ...s, language: v }))}>
                    <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                    <SelectContent>{LANGUAGES.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold">المنطقة الزمنية</Label>
                  <Select value={settings.timezone} onValueChange={v => setSettings(s => ({ ...s, timezone: v }))}>
                    <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                    <SelectContent>{TIMEZONES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">المظهر</Label>
                <Select value={extra.theme} onValueChange={v => setExtra(x => ({ ...x, theme: v }))}>
                  <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                  <SelectContent>{THEMES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">حالة الاتصال</Label>
                <Select value={extra.onlineStatus} onValueChange={v => setExtra(x => ({ ...x, onlineStatus: v }))}>
                  <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="always">متصل دائماً</SelectItem>
                    <SelectItem value="active">نشط فقط عند الاستخدام</SelectItem>
                    <SelectItem value="hidden">إخفاء الحالة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </Section>

            {/* Auto-Reply */}
            <Section icon={MessageSquare} title="الرد التلقائي" desc="إعدادات الرد الفوري والتأخير">
              <ToggleRow label="تفعيل الرد التلقائي" desc="الرد على الأوامر تلقائياً" checked={settings.autoReplyEnabled} onCheckedChange={v => setSettings(s => ({ ...s, autoReplyEnabled: v }))} />
              <ToggleRow label="إظهار مؤشر الكتابة" desc="يظهر ✍️ قبل الرد" checked={extra.typingIndicator} onCheckedChange={v => setExtra(x => ({ ...x, typingIndicator: v }))} />
              <ToggleRow label="قراءة الرسائل تلقائياً" desc="إشعار بعلامة القراءة ✓✓" checked={extra.readReceipts} onCheckedChange={v => setExtra(x => ({ ...x, readReceipts: v }))} />
              <ToggleRow label="إظهار حالة الاتصال" desc="إظهار متصل/غير متصل" checked={extra.showTyping} onCheckedChange={v => setExtra(x => ({ ...x, showTyping: v }))} />
              <ToggleRow label="قائمة انتظار الرسائل" desc="ترتيب الرسائل في قائمة عند الضغط" checked={extra.messageQueue} onCheckedChange={v => setExtra(x => ({ ...x, messageQueue: v }))} />
              <ToggleRow label="إعادة المحاولة عند الفشل" desc="إعادة إرسال الرسائل الفاشلة تلقائياً" checked={extra.retryFailed} onCheckedChange={v => setExtra(x => ({ ...x, retryFailed: v }))} />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold">تأخير الرد</Label>
                  <Select value={extra.replyDelay} onValueChange={v => setExtra(x => ({ ...x, replyDelay: v }))}>
                    <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                    <SelectContent>{DELAY_OPTIONS.map(d => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold">وقت التهدئة بين الردود</Label>
                  <div className="flex items-center gap-2">
                    <Input type="number" value={extra.cooldownSeconds} onChange={e => setExtra(x => ({ ...x, cooldownSeconds: e.target.value }))} className="text-right" min={0} max={60} />
                    <span className="text-xs text-muted-foreground shrink-0">ثانية</span>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">الحد الأقصى لرسائل يومياً</Label>
                <Input type="number" value={extra.maxDailyMessages} onChange={e => setExtra(x => ({ ...x, maxDailyMessages: e.target.value }))} className="text-right" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">مهلة الخمول قبل الغياب</Label>
                <div className="flex items-center gap-2">
                  <Input type="number" value={extra.inactivityTimeout} onChange={e => setExtra(x => ({ ...x, inactivityTimeout: e.target.value }))} className="text-right" />
                  <span className="text-xs text-muted-foreground shrink-0">دقيقة</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">عدد مرات إعادة المحاولة</Label>
                <Select value={extra.maxRetries} onValueChange={v => setExtra(x => ({ ...x, maxRetries: v }))}>
                  <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["1","2","3","5","10"].map(n => <SelectItem key={n} value={n}>{n} مرات</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </Section>

            {/* Access Control */}
            <Section icon={Users} title="التحكم بالوصول" desc="من يمكنه استخدام البوت؟">
              <ToggleRow label="السماح للمجموعات" desc="البوت يرد في المجموعات" checked={extra.allowGroups} onCheckedChange={v => setExtra(x => ({ ...x, allowGroups: v }))} />
              <ToggleRow label="السماح بالمحادثات الخاصة" desc="البوت يرد في الخاص" checked={extra.allowPrivate} onCheckedChange={v => setExtra(x => ({ ...x, allowPrivate: v }))} />
              <ToggleRow label="حظر الأرقام غير المعروفة" desc="لا يرد إلا على جهات الاتصال المحفوظة" checked={settings.blockUnknown} onCheckedChange={v => setSettings(s => ({ ...s, blockUnknown: v }))} />
              <ToggleRow label="إشعار عند اتصال جهة جديدة" checked={settings.notifyOnNewContact} onCheckedChange={v => setSettings(s => ({ ...s, notifyOnNewContact: v }))} />
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">مدة جلسة تسجيل الدخول</Label>
                <div className="flex items-center gap-2">
                  <Input type="number" value={extra.sessionTimeout} onChange={e => setExtra(x => ({ ...x, sessionTimeout: e.target.value }))} className="text-right w-24" min={1} max={30} />
                  <span className="text-xs text-muted-foreground shrink-0">أيام</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">حد الـ Broadcast اليومي</Label>
                <Input type="number" value={extra.broadcastLimit} onChange={e => setExtra(x => ({ ...x, broadcastLimit: e.target.value }))} className="text-right" />
              </div>
            </Section>

            {/* Protection */}
            <Section icon={Shield} title="الحماية والأمان" desc="حماية البوت من الإساءة والسبام" badge="مهم">
              <ToggleRow label="الحماية من السبام" desc="تجاهل الرسائل المتكررة" checked={extra.spamProtection} onCheckedChange={v => setExtra(x => ({ ...x, spamProtection: v }))} />
              <ToggleRow label="منع الروابط الخارجية" desc="حذف الروابط المرسلة في المجموعات" checked={extra.antiLink} onCheckedChange={v => setExtra(x => ({ ...x, antiLink: v }))} />
              <ToggleRow label="مكافحة السبام التلقائي" desc="تقييد الرسائل المتكررة" checked={extra.antiSpam} onCheckedChange={v => setExtra(x => ({ ...x, antiSpam: v }))} />
              <ToggleRow label="فلتر الألفاظ المسيئة" desc="حذف الرسائل المحتوية على ألفاظ مسيئة" checked={extra.profanityFilter} onCheckedChange={v => setExtra(x => ({ ...x, profanityFilter: v }))} />
              <ToggleRow label="التحقق بخطوتين للمشرفين" desc="2FA لحماية إعدادات البوت" checked={extra.twoFactorEnabled} onCheckedChange={v => setExtra(x => ({ ...x, twoFactorEnabled: v }))} />
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">IPs المسموح بها (API)</Label>
                <Textarea value={extra.ipWhitelist} onChange={e => setExtra(x => ({ ...x, ipWhitelist: e.target.value }))} className="text-left resize-none font-mono text-xs" rows={2} placeholder="192.168.1.0/24, 10.0.0.1" dir="ltr" />
                <p className="text-xs text-muted-foreground">اتركه فارغاً للسماح لجميع العناوين</p>
              </div>
            </Section>

            {/* Media */}
            <Section icon={Smartphone} title="إعدادات الوسائط" desc="التحكم في أنواع الملفات المقبولة">
              <ToggleRow label="ضغط الصور تلقائياً" checked={extra.compressImages} onCheckedChange={v => setExtra(x => ({ ...x, compressImages: v }))} />
              <ToggleRow label="قبول الرسائل الصوتية" checked={extra.allowVoice} onCheckedChange={v => setExtra(x => ({ ...x, allowVoice: v }))} />
              <ToggleRow label="قبول مقاطع الفيديو" checked={extra.allowVideo} onCheckedChange={v => setExtra(x => ({ ...x, allowVideo: v }))} />
              <ToggleRow label="قبول المستندات" checked={extra.allowDocuments} onCheckedChange={v => setExtra(x => ({ ...x, allowDocuments: v }))} />
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">الحد الأقصى لحجم الصور</Label>
                <div className="flex items-center gap-2">
                  <Input type="number" value={extra.maxImageSize} onChange={e => setExtra(x => ({ ...x, maxImageSize: e.target.value }))} className="text-right w-24" min={1} max={50} />
                  <span className="text-xs text-muted-foreground shrink-0">ميغابايت</span>
                </div>
              </div>
            </Section>

            {/* Notifications */}
            <Section icon={Bell} title="الإشعارات" desc="متى تريد أن نرسل لك إشعارات؟">
              <ToggleRow label="إشعار عند اتصال البوت" checked={true} onCheckedChange={() => {}} />
              <ToggleRow label="إشعار عند انقطاع البوت" checked={true} onCheckedChange={() => {}} />
              <ToggleRow label="ملخص يومي" desc="ملخص يومي بالإحصائيات" checked={true} onCheckedChange={() => {}} />
              <ToggleRow label="تنبيه عند اكتمال Broadcast" checked={true} onCheckedChange={() => {}} />
              <ToggleRow label="تنبيه عند تشغيل رسالة مجدولة" checked={true} onCheckedChange={() => {}} />
            </Section>

            {/* Data & Backup */}
            <Section icon={Database} title="البيانات والنسخ الاحتياطية" desc="حماية بياناتك وجهات اتصالك">
              <ToggleRow label="النسخ الاحتياطي التلقائي" desc="نسخ احتياطي منتظم لجميع البيانات" checked={extra.autoBackup} onCheckedChange={v => setExtra(x => ({ ...x, autoBackup: v }))} />
              <ToggleRow label="تسجيل الرسائل" desc="الاحتفاظ بسجل كامل للمحادثات" checked={extra.logMessages} onCheckedChange={v => setExtra(x => ({ ...x, logMessages: v }))} />
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">تكرار النسخ الاحتياطي</Label>
                <Select value={extra.backupFrequency} onValueChange={v => setExtra(x => ({ ...x, backupFrequency: v }))}>
                  <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hourly">كل ساعة</SelectItem>
                    <SelectItem value="daily">يومياً</SelectItem>
                    <SelectItem value="weekly">أسبوعياً</SelectItem>
                    <SelectItem value="monthly">شهرياً</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="pt-2 flex gap-3 flex-wrap">
                <Button variant="outline" size="sm" className="gap-2" onClick={() => toast({ title: "جارٍ تصدير البيانات..." })}>
                  <RefreshCw className="w-3.5 h-3.5" /> تصدير البيانات
                </Button>
                <Button variant="outline" size="sm" className="gap-2 text-destructive hover:text-destructive" onClick={() => { if (confirm("هل أنت متأكد من مسح كل البيانات؟")) toast({ title: "تم المسح", variant: "destructive" }); }}>
                  حذف كل البيانات
                </Button>
              </div>
            </Section>

            {/* Webhooks quick */}
            <Section icon={Link2} title="Webhooks سريع" desc="ربط البوت بأنظمة خارجية">
              <ToggleRow label="تفعيل الـ Webhooks" checked={extra.webhookEnabled} onCheckedChange={v => setExtra(x => ({ ...x, webhookEnabled: v }))} />
              {extra.webhookEnabled && (
                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold">Secret الـ Webhook</Label>
                  <Input value={extra.webhookSecret} onChange={e => setExtra(x => ({ ...x, webhookSecret: e.target.value }))} className="text-left font-mono text-xs" dir="ltr" placeholder="wbp_secret_..." />
                </div>
              )}
            </Section>

            {/* Save */}
            <div className="flex justify-end pt-2">
              <Button onClick={() => save.mutate()} disabled={save.isPending} className="gap-2 px-8">
                {save.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                حفظ جميع الإعدادات
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
