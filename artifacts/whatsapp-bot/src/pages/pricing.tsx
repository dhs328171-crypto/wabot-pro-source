import { AppLayout } from "@/components/layout/AppLayout";
import { useGetSubscription, useCreateTrialSubscription } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2, Loader2, Sparkles, CreditCard, Clock,
  Zap, Shield, Users, Megaphone, CalendarClock, BarChart3, Star,
  Crown,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetSubscriptionQueryKey } from "@workspace/api-client-react";

const PLANS = [
  {
    name: "مجاني",
    nameEn: "Free",
    price: "$0",
    period: "للأبد",
    desc: "للبدء والاستكشاف",
    icon: Zap,
    color: "text-blue-400",
    bg: "bg-blue-400/10",
    border: "border-border",
    highlight: false,
    features: [
      "5 أوامر مخصصة",
      "100 رسالة يومياً",
      "جهات اتصال غير محدودة",
      "أوامر مدمجة عربية",
    ],
    missing: ["بث جماعي", "جدولة رسائل", "قوالب متقدمة"],
    cta: "ابدأ مجاناً",
    ctaVariant: "outline" as const,
  },
  {
    name: "Pro",
    nameEn: "pro",
    price: "$29",
    period: "شهرياً",
    desc: "للمحترفين والأعمال",
    icon: Crown,
    color: "text-primary",
    bg: "bg-primary/10",
    border: "border-primary",
    highlight: true,
    features: [
      "أوامر مخصصة غير محدودة",
      "رسائل غير محدودة",
      "بث جماعي ذكي",
      "جدولة رسائل متقدمة",
      "قوالب رسائل",
      "تحليلات متقدمة",
      "حظر جهات الاتصال",
      "دعم أولوية 24/7",
    ],
    missing: [],
    cta: "ابدأ تجربة 7 أيام",
    ctaVariant: "default" as const,
  },
  {
    name: "Enterprise",
    nameEn: "enterprise",
    price: "تواصل",
    period: "معنا",
    desc: "للفرق والشركات الكبيرة",
    icon: Shield,
    color: "text-purple-400",
    bg: "bg-purple-400/10",
    border: "border-purple-400/30",
    highlight: false,
    features: [
      "كل مزايا Pro",
      "أرقام واتساب متعددة",
      "API مخصصة",
      "مدير حساب مخصص",
      "SLA مضمون",
    ],
    missing: [],
    cta: "تواصل مع المبيعات",
    ctaVariant: "outline" as const,
  },
];

const FEATURE_HIGHLIGHTS = [
  { icon: Zap, label: "ردود تلقائية", desc: "أضف كلمات مشغِّلة وردود فورية" },
  { icon: Megaphone, label: "بث جماعي", desc: "أرسل لقوائم كاملة بنقرة" },
  { icon: CalendarClock, label: "جدولة رسائل", desc: "رسائل في الوقت الصحيح" },
  { icon: BarChart3, label: "تحليلات", desc: "تتبع أداء البوت بدقة" },
];

export default function Pricing() {
  const { data: sub, isLoading } = useGetSubscription();
  const createTrial = useCreateTrialSubscription();
  const queryClient = useQueryClient();

  const handleStartTrial = () => {
    createTrial.mutate(undefined, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetSubscriptionQueryKey() }); }
    });
  };

  const isCurrentPlan = (planName: string) =>
    sub?.isActive && sub?.plan === planName;

  return (
    <AppLayout>
      <div className="flex flex-col gap-10 max-w-5xl mx-auto" dir="rtl">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 text-amber-400 text-xs font-bold mb-4 border border-amber-400/20">
            <Star className="w-3 h-3" />
            الاشتراك والخطط
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-3">اختر الخطة المناسبة</h1>
          <p className="text-muted-foreground max-w-md mx-auto">ابدأ مجاناً وقم بالترقية عندما تحتاج للمزيد.</p>
        </div>

        {/* Current Status Banner */}
        {!isLoading && sub && (
          <div className={`flex items-center gap-4 p-4 rounded-2xl border ${
            sub.isActive
              ? "bg-primary/5 border-primary/25"
              : "bg-muted/30 border-border"
          }`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${sub.isActive ? "bg-primary/15" : "bg-muted"}`}>
              {sub.isActive ? <CheckCircle2 className="w-5 h-5 text-primary" /> : <CreditCard className="w-5 h-5 text-muted-foreground" />}
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm">
                {sub.isActive ? `أنت على خطة ${sub.plan === "pro" ? "Pro" : sub.plan === "trial" ? "تجريبية" : "المجانية"}` : "لا يوجد اشتراك نشط"}
              </p>
              {sub.status === "trial" && sub.daysLeft !== undefined && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                  <Clock className="w-3 h-3" />
                  <span>تبقّى {sub.daysLeft} أيام في التجربة المجانية</span>
                </div>
              )}
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold ${sub.isActive ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
              {sub.isActive ? "نشط" : "غير نشط"}
            </div>
          </div>
        )}

        {/* Plans */}
        {isLoading ? (
          <div className="flex justify-center p-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              const isCurrent = isCurrentPlan(plan.nameEn);
              return (
                <div
                  key={plan.name}
                  className={`relative flex flex-col rounded-2xl border p-7 transition-all duration-300 ${
                    plan.highlight
                      ? "border-primary bg-gradient-to-b from-primary/5 to-transparent shadow-2xl shadow-primary/10 scale-[1.02]"
                      : `${plan.border} bg-card hover:border-primary/30`
                  }`}
                >
                  {plan.highlight && (
                    <div className="absolute -top-3.5 right-1/2 translate-x-1/2 px-4 py-1 rounded-full bg-primary text-primary-foreground text-xs font-black shadow-lg shadow-primary/30">
                      ⭐ الأكثر شيوعاً
                    </div>
                  )}

                  <div className={`w-11 h-11 rounded-xl ${plan.bg} flex items-center justify-center mb-5`}>
                    <Icon className={`w-5 h-5 ${plan.color}`} />
                  </div>

                  <h3 className="text-xl font-black mb-1">{plan.name}</h3>
                  <p className="text-xs text-muted-foreground mb-5">{plan.desc}</p>

                  <div className="flex items-baseline gap-2 mb-6">
                    <span className="text-4xl font-black">{plan.price}</span>
                    <span className="text-muted-foreground text-sm">{plan.period}</span>
                  </div>

                  <ul className="space-y-2.5 flex-1 mb-6">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                    {plan.missing.map((f, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-sm opacity-40">
                        <div className="w-4 h-4 shrink-0 flex items-center justify-center">
                          <div className="w-3 h-px bg-muted-foreground rounded" />
                        </div>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  {isCurrent ? (
                    <Button className="w-full font-bold" disabled variant="outline">
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      خطتك الحالية
                    </Button>
                  ) : plan.nameEn === "pro" && !sub?.hasSubscription ? (
                    <Button
                      className="w-full font-bold shadow-lg shadow-primary/20"
                      variant={plan.ctaVariant}
                      onClick={handleStartTrial}
                      disabled={createTrial.isPending}
                    >
                      {createTrial.isPending ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Sparkles className="mr-2 h-4 w-4" />
                      )}
                      {plan.cta}
                    </Button>
                  ) : (
                    <Button className="w-full font-bold" variant={plan.ctaVariant}>
                      {plan.ctaVariant === "default" && <Sparkles className="mr-2 h-4 w-4" />}
                      {plan.cta}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Feature Highlights */}
        <div>
          <h2 className="text-xl font-black text-center mb-6">ما الذي ستحصل عليه؟</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURE_HIGHLIGHTS.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.label} className="flex flex-col items-center text-center p-5 rounded-xl border border-border bg-card hover:border-primary/20 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="font-bold text-sm mb-1">{f.label}</p>
                  <p className="text-xs text-muted-foreground">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
