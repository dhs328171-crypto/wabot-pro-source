import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Bell, BellOff, MessageSquare, Users, Shield, Zap, Globe,
  CheckCircle2, AlertTriangle, Info, Trash2, Settings2, Volume2,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type NotifEntry = {
  id: number; type: "message" | "system" | "security" | "bot";
  title: string; body: string; time: string; read: boolean;
};

const INITIAL_NOTIFS: NotifEntry[] = [
  { id: 1, type: "message", title: "رسالة جديدة", body: "وردت رسالة من +966501234567: أهلاً بك", time: "منذ دقيقتين", read: false },
  { id: 2, type: "system", title: "تحديث النظام", body: "تم تحديث WaBot Pro إلى الإصدار 2.0.0 بنجاح", time: "منذ 15 دقيقة", read: false },
  { id: 3, type: "security", title: "تسجيل دخول جديد", body: "تم تسجيل الدخول من جهاز جديد — IP: 192.168.1.1", time: "منذ ساعة", read: false },
  { id: 4, type: "bot", title: "البوت متصل", body: "تم الاتصال بواتساب بنجاح — الرقم: +966XXXXXXXXX", time: "منذ 2 ساعة", read: true },
  { id: 5, type: "message", title: "broadcast مكتمل", body: "تم إرسال الحملة الترويجية إلى 234 جهة اتصال", time: "منذ 3 ساعات", read: true },
  { id: 6, type: "system", title: "النسخة الاحتياطية", body: "تم حفظ النسخة الاحتياطية للبيانات بنجاح", time: "منذ 5 ساعات", read: true },
  { id: 7, type: "security", title: "محاولة دخول فاشلة", body: "محاولة دخول فاشلة من IP: 1.2.3.4 — تم الحظر", time: "منذ 6 ساعات", read: true },
  { id: 8, type: "bot", title: "انقطاع مؤقت", body: "انقطع الاتصال بواتساب لمدة 30 ثانية ثم استؤنف تلقائياً", time: "أمس", read: true },
];

const TYPE_CONFIG = {
  message: { icon: MessageSquare, color: "text-blue-400 bg-blue-400/10", label: "رسالة" },
  system: { icon: Settings2, color: "text-amber-400 bg-amber-400/10", label: "نظام" },
  security: { icon: Shield, color: "text-red-400 bg-red-400/10", label: "أمان" },
  bot: { icon: Zap, color: "text-emerald-400 bg-emerald-400/10", label: "البوت" },
};

type PrefKey = "newMessages" | "botStatus" | "security" | "system" | "broadcast" | "commands" | "contacts" | "billing";
type Prefs = Record<PrefKey, boolean>;

const DEFAULT_PREFS: Prefs = {
  newMessages: true, botStatus: true, security: true,
  system: false, broadcast: true, commands: false, contacts: false, billing: true,
};

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState<NotifEntry[]>(INITIAL_NOTIFS);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [tab, setTab] = useState<"inbox" | "settings">("inbox");
  const { toast } = useToast();

  const unread = notifs.filter(n => !n.read).length;

  function markAll() { setNotifs(n => n.map(x => ({ ...x, read: true }))); }
  function deleteAll() { setNotifs([]); toast({ title: "تم مسح كل الإشعارات" }); }
  function markOne(id: number) { setNotifs(n => n.map(x => x.id === id ? { ...x, read: true } : x)); }
  function deleteOne(id: number) { setNotifs(n => n.filter(x => x.id !== id)); }

  const PREF_ITEMS: { key: PrefKey; label: string; desc: string; icon: React.ElementType }[] = [
    { key: "newMessages", label: "الرسائل الجديدة", desc: "إشعار عند وصول رسائل واتساب جديدة", icon: MessageSquare },
    { key: "botStatus", label: "حالة البوت", desc: "إشعار عند اتصال/انقطاع البوت", icon: Zap },
    { key: "security", label: "الأمان وتسجيل الدخول", desc: "تنبيهات محاولات الدخول المشبوهة", icon: Shield },
    { key: "system", label: "تحديثات النظام", desc: "إشعارات التحديثات والصيانة", icon: Settings2 },
    { key: "broadcast", label: "البث الجماعي", desc: "إشعار عند اكتمال حملات البث", icon: Globe },
    { key: "commands", label: "الأوامر", desc: "إحصائيات الأوامر اليومية", icon: Zap },
    { key: "contacts", label: "جهات الاتصال", desc: "إشعار عند إضافة جهات اتصال جديدة", icon: Users },
    { key: "billing", label: "الفوترة والاشتراك", desc: "تذكير قبل انتهاء الاشتراك", icon: AlertTriangle },
  ];

  return (
    <AppLayout>
      <div className="space-y-7" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <Bell className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h1 className="text-2xl font-black flex items-center gap-2">
                الإشعارات
                {unread > 0 && <Badge className="bg-primary text-primary-foreground">{unread}</Badge>}
              </h1>
              <p className="text-sm text-muted-foreground">{unread} غير مقروءة من {notifs.length}</p>
            </div>
          </div>
          {tab === "inbox" && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={markAll}>قراءة الكل</Button>
              <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={deleteAll}>
                <Trash2 className="w-3.5 h-3.5 ml-1" /> مسح الكل
              </Button>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-muted/50 rounded-xl p-1 w-fit">
          {([["inbox", "صندوق الإشعارات", Bell], ["settings", "إعدادات الإشعارات", Settings2]] as const).map(([id, label, Icon]) => (
            <button key={id} onClick={() => setTab(id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === id ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              <Icon className="w-4 h-4" />{label}
            </button>
          ))}
        </div>

        {tab === "inbox" && (
          <Card className="border-border">
            <CardContent className="p-0">
              {notifs.length === 0 ? (
                <div className="flex flex-col items-center py-16 gap-3">
                  <BellOff className="w-10 h-10 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">لا توجد إشعارات</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {notifs.map(n => {
                    const cfg = TYPE_CONFIG[n.type];
                    const Icon = cfg.icon;
                    return (
                      <div key={n.id} className={`flex items-start gap-3 p-4 transition-colors hover:bg-muted/20 ${!n.read ? "bg-primary/5" : ""}`}>
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${cfg.color}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <p className={`text-sm font-bold ${!n.read ? "text-foreground" : "text-muted-foreground"}`}>{n.title}</p>
                            {!n.read && <div className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                            <Badge variant="outline" className="text-[10px] mr-auto">{cfg.label}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{n.body}</p>
                          <p className="text-[10px] text-muted-foreground/60 mt-1">{n.time}</p>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          {!n.read && (
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => markOne(n.id)}>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => deleteOne(n.id)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {tab === "settings" && (
          <div className="space-y-4">
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-primary" /> تفضيلات الإشعارات
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {PREF_ITEMS.map(p => {
                  const Icon = p.icon;
                  return (
                    <div key={p.key} className="flex items-center justify-between gap-4 p-3 rounded-xl hover:bg-muted/30 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                          <Icon className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <Label className="text-sm font-semibold cursor-pointer">{p.label}</Label>
                          <p className="text-xs text-muted-foreground">{p.desc}</p>
                        </div>
                      </div>
                      <Switch
                        checked={prefs[p.key]}
                        onCheckedChange={v => setPrefs(prev => ({ ...prev, [p.key]: v }))}
                      />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
            <Button className="w-full" onClick={() => toast({ title: "تم حفظ إعدادات الإشعارات" })}>
              حفظ الإعدادات
            </Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
