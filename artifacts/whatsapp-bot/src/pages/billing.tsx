import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CreditCard, CheckCircle2, Star, Zap, Crown, AlertTriangle,
  Download, Receipt, TrendingUp, Calendar, Clock,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const PLANS = [
  {
    id: "free", name: "مجاني", price: 0, period: "شهر",
    color: "border-border", badge: "",
    features: [
      "بوت واتساب واحد", "100 رسالة يومياً", "10 أوامر مخصصة",
      "50 جهة اتصال", "القوالب الأساسية (5)", "دعم فني عبر البريد",
    ],
    limits: ["لا broadcast", "لا جدولة", "لا تحليلات متقدمة"],
  },
  {
    id: "pro", name: "احترافي", price: 99, period: "شهر",
    color: "border-primary/50 shadow-lg shadow-primary/10", badge: "الأكثر شعبية",
    features: [
      "3 بوتات واتساب", "رسائل غير محدودة", "500 أمر مخصص",
      "جهات اتصال غير محدودة", "القوالب الكاملة (100)", "جدولة الرسائل",
      "Broadcast حتى 10,000 مستلم", "تحليلات متقدمة", "Webhooks",
      "مفاتيح API", "دعم فني 24/7 عبر واتساب",
    ],
    limits: [],
  },
  {
    id: "enterprise", name: "مؤسسي", price: 299, period: "شهر",
    color: "border-purple-500/30", badge: "للشركات",
    features: [
      "بوتات غير محدودة", "رسائل غير محدودة", "أوامر غير محدودة",
      "جهات اتصال غير محدودة", "قوالب غير محدودة", "كل مزايا الخطة الاحترافية",
      "فريق متعدد الأعضاء (حتى 20)", "IP Whitelist للـ API",
      "SLA 99.9% Uptime", "مدير حساب مخصص", "تدريب وإعداد مجاني",
      "تقارير مخصصة", "تكاملات مخصصة",
    ],
    limits: [],
  },
];

const INVOICES = [
  { id: "INV-001", date: "2025-04-01", amount: 99, plan: "احترافي", status: "paid" },
  { id: "INV-002", date: "2025-03-01", amount: 99, plan: "احترافي", status: "paid" },
  { id: "INV-003", date: "2025-02-01", amount: 99, plan: "احترافي", status: "paid" },
  { id: "INV-004", date: "2025-01-01", amount: 99, plan: "احترافي", status: "paid" },
];

export default function BillingPage() {
  const [current] = useState("pro");
  const { toast } = useToast();

  return (
    <AppLayout>
      <div className="space-y-8" dir="rtl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black">الفوترة والاشتراك</h1>
            <p className="text-sm text-muted-foreground">إدارة خطتك وسجل الفواتير</p>
          </div>
        </div>

        {/* Current Plan Banner */}
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-5">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">خطتك الحالية</p>
                <div className="flex items-center gap-2">
                  <p className="text-xl font-black">الخطة الاحترافية</p>
                  <Badge className="bg-primary/20 text-primary border-primary/30">نشطة</Badge>
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                  <Calendar className="w-3 h-3" /> تجديد تلقائي في 1 يونيو 2025
                </p>
              </div>
              <div className="text-left">
                <p className="text-3xl font-black text-primary">99 ر.س</p>
                <p className="text-xs text-muted-foreground">/ شهر</p>
              </div>
              <Button variant="outline" onClick={() => toast({ title: "تم إلغاء الاشتراك التلقائي" })}>إلغاء التجديد</Button>
            </div>
          </CardContent>
        </Card>

        {/* Usage */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> استخدامك هذا الشهر
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "الرسائل", used: 12847, total: "∞", pct: 60 },
              { label: "الأوامر المخصصة", used: 47, total: 500, pct: 9 },
              { label: "جهات الاتصال", used: 1234, total: "∞", pct: 40 },
              { label: "حملات Broadcast", used: 8, total: 100, pct: 8 },
            ].map(u => (
              <div key={u.label} className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">{u.label}</span>
                  <span className="font-bold">{u.used.toLocaleString("ar")} / {typeof u.total === "number" ? u.total.toLocaleString("ar") : u.total}</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${u.pct > 80 ? "bg-destructive" : "bg-primary"}`} style={{ width: `${Math.min(u.pct, 100)}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Plans */}
        <div>
          <h2 className="text-lg font-black mb-4">الخطط المتاحة</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {PLANS.map(plan => (
              <Card key={plan.id} className={`border relative overflow-hidden ${plan.color} ${plan.id === current ? "ring-2 ring-primary" : ""}`}>
                {plan.badge && (
                  <div className="absolute top-0 right-0 left-0 bg-primary text-primary-foreground text-center text-[10px] font-black py-1">
                    {plan.badge}
                  </div>
                )}
                {plan.id === current && (
                  <div className="absolute top-2 left-3">
                    <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px]">خطتك الحالية</Badge>
                  </div>
                )}
                <CardContent className={`p-5 ${plan.badge ? "pt-7" : "pt-5"}`}>
                  <div className="mb-4">
                    <p className="text-base font-black">{plan.name}</p>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-3xl font-black">{plan.price === 0 ? "مجاني" : plan.price}</span>
                      {plan.price > 0 && <span className="text-sm text-muted-foreground">ر.س / {plan.period}</span>}
                    </div>
                  </div>
                  <div className="space-y-2 mb-5">
                    {plan.features.map(f => (
                      <div key={f} className="flex items-start gap-2 text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </div>
                    ))}
                    {plan.limits.map(f => (
                      <div key={f} className="flex items-start gap-2 text-xs text-muted-foreground/50 line-through">
                        <span className="w-3.5 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                  <Button
                    className="w-full"
                    variant={plan.id === current ? "outline" : "default"}
                    disabled={plan.id === current}
                    onClick={() => toast({ title: `تم الترقية إلى ${plan.name}` })}
                  >
                    {plan.id === current ? "خطتك الحالية" : plan.id === "free" ? "الرجوع للمجاني" : `الترقية إلى ${plan.name}`}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Invoices */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Receipt className="w-4 h-4 text-primary" /> سجل الفواتير
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {INVOICES.map(inv => (
                <div key={inv.id} className="flex items-center gap-3 p-4">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <Receipt className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold">{inv.id}</p>
                    <p className="text-xs text-muted-foreground">{inv.date} · الخطة {inv.plan}</p>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">مدفوع</Badge>
                  <p className="text-sm font-black">{inv.amount} ر.س</p>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toast({ title: `جارٍ تنزيل ${inv.id}` })}>
                    <Download className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
