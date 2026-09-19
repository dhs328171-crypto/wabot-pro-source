import { Button } from "@/components/ui/button";
import {
  ArrowRight, Bot, Shield, Zap,
  Sparkles, CheckCircle2,
  Megaphone, CalendarClock, BarChart3, Sun, Moon,
} from "lucide-react";
import { useGetCurrentUser } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { useTheme } from "@/lib/theme";

export default function Landing() {
  const { data: userData } = useGetCurrentUser();
  const [, setLocation] = useLocation();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (userData?.user) setLocation("/dashboard");
  }, [userData, setLocation]);

  const features = [
    { icon: Bot, title: "300+ أمر عربي مدمج", desc: "ابدأ فوراً بأكثر من 300 أمر جاهز — نكت، تحفيز، أدعية، معلومات، ألعاب، وأكثر.", color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { icon: Zap, title: "ردود تلقائية فورية", desc: "حدد كلمات مفتاحية ودع البوت يرد في أقل من ثانية على مدار الساعة.", color: "text-blue-400", bg: "bg-blue-400/10" },
    { icon: Megaphone, title: "بث جماعي ذكي", desc: "أرسل رسائل لقوائم كاملة من جهات الاتصال بنقرة واحدة بدون حظر.", color: "text-purple-400", bg: "bg-purple-400/10" },
    { icon: CalendarClock, title: "جدولة الرسائل", desc: "حدد وقت إرسال رسائلك مسبقاً وسيتكفل البوت بالباقي.", color: "text-amber-400", bg: "bg-amber-400/10" },
    { icon: BarChart3, title: "تحليلات متقدمة", desc: "تابع مستوى التفاعل، أعداد الرسائل، ونمو جهات الاتصال بمخططات تفاعلية.", color: "text-cyan-400", bg: "bg-cyan-400/10" },
    { icon: Shield, title: "آمن ومتعدد المستخدمين", desc: "كل حساب معزول تماماً — بيانات خاصة، جلسة منفصلة، وتشفير كامل.", color: "text-rose-400", bg: "bg-rose-400/10" },
  ];

  const steps = [
    { n: "01", title: "أنشئ حسابك", desc: "سجّل بالبريد الإلكتروني وكلمة مرور في ثوانٍ — مجاناً تماماً." },
    { n: "02", title: "امسح رمز QR", desc: "افتح واتساب على هاتفك وامسح الرمز لربط الجهاز." },
    { n: "03", title: "خصّص البوت", desc: "أضف أوامر مخصصة، قوالب، وجدولة الرسائل." },
    { n: "04", title: "ابدأ التشغيل", desc: "البوت يعمل على مدار الساعة ويرد نيابةً عنك." },
  ];

  const commands = [
    { emoji: "😂", cmd: "😈نكتة", label: "نكتة عربية" },
    { emoji: "💪", cmd: "😈تحفيز", label: "رسالة تحفيزية" },
    { emoji: "🕌", cmd: "😈دعاء", label: "دعاء إسلامي" },
    { emoji: "🌟", cmd: "😈مثل", label: "مثل عربي" },
    { emoji: "🎮", cmd: "😈نرد", label: "رمي نرد" },
    { emoji: "🌍", cmd: "😈ip", label: "معلومات IP" },
    { emoji: "🔐", cmd: "😈باسورد", label: "كلمة سر قوية" },
    { emoji: "📅", cmd: "😈تاريخ", label: "التاريخ الحالي" },
  ];

  const plans = [
    { name: "مجاني", price: "$0", period: "/للأبد", desc: "للبدء والتجربة", features: ["5 أوامر مخصصة", "100 رسالة/يوم", "جهات اتصال غير محدودة"], cta: "ابدأ مجاناً", highlight: false },
    { name: "Pro", price: "$29", period: "/شهر", desc: "للمحترفين والأعمال", features: ["أوامر غير محدودة", "رسائل غير محدودة", "بث جماعي", "جدولة الرسائل", "قوالب متقدمة", "دعم أولوية"], cta: "ابدأ تجربة 7 أيام", highlight: true },
    { name: "Enterprise", price: "تواصل", period: "معنا", desc: "للشركات والفرق", features: ["كل مزايا Pro", "أرقام متعددة", "API مخصصة", "مدير حساب"], cta: "تواصل مع المبيعات", highlight: false },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col" dir="rtl">
      <header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border/50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-emerald-400 flex items-center justify-center text-black font-black text-base shadow-lg shadow-primary/30">W</div>
            <span className="font-black text-xl tracking-tight">WaBot Pro</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">المزايا</a>
            <a href="#how" className="hover:text-foreground transition-colors">كيف يعمل</a>
            <a href="#commands" className="hover:text-foreground transition-colors">الأوامر</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">الأسعار</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              title={theme === "dark" ? "الوضع المشرق" : "الوضع الداكن"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setLocation("/login")}>تسجيل الدخول</Button>
            <Button size="sm" className="gap-1.5 shadow-lg shadow-primary/20" onClick={() => setLocation("/register")}>ابدأ مجاناً <ArrowRight className="w-3.5 h-3.5" /></Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden py-24 md:py-40">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-10%,rgba(0,200,100,0.12),transparent)] pointer-events-none" />
          <div className="container mx-auto px-6 flex flex-col items-center text-center relative">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-xs font-bold mb-8 border border-primary/25 tracking-wide">
              <Sparkles className="w-3.5 h-3.5" /> منصة تشغيل بوت واتساب الأقوى عربياً
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight max-w-4xl mb-6 leading-[1.1]">
              أتمتة واتساب <span className="text-transparent bg-clip-text bg-gradient-to-l from-primary via-emerald-300 to-cyan-400">بدقة احترافية</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
              أكثر من <strong className="text-foreground">300 أمر عربي مدمج</strong>، ردود تلقائية، بث جماعي، جدولة رسائل، وتحليلات متقدمة — كل ما تحتاجه في منصة واحدة.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3 mb-16">
              <Button size="lg" className="text-base h-13 px-10 gap-2 shadow-xl shadow-primary/25 font-bold" onClick={() => setLocation("/register")}>ابدأ مجاناً الآن <ArrowRight className="w-4 h-4" /></Button>
              <Button size="lg" variant="outline" className="text-base h-13 px-8 border-border/60" onClick={() => setLocation("/login")}>تسجيل الدخول</Button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10 w-full max-w-2xl">
              {[
                { value: "+300", label: "أمر مدمج" },
                { value: "24/7", label: "أتمتة مستمرة" },
                { value: "99.9%", label: "وقت التشغيل" },
                { value: "<1ث", label: "زمن الاستجابة" },
              ].map((s) => (
                <div key={s.value} className="text-center">
                  <div className="text-2xl md:text-3xl font-black text-primary mb-1">{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="py-20 bg-card/30">
          <div className="container mx-auto px-6">
            <div className="text-center mb-14">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold mb-4 border border-primary/20">
                <Sparkles className="w-3 h-3" /> المزايا
              </div>
              <h2 className="text-3xl md:text-4xl font-black mb-3">كل ما تحتاجه في مكان واحد</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">منصة متكاملة لإدارة بوت واتساب بكل احترافية</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {features.map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.title} className="bg-card border border-border/60 rounded-2xl p-6 hover:border-primary/30 transition-all hover:shadow-lg hover:shadow-primary/5">
                    <div className={`w-11 h-11 rounded-xl ${f.bg} flex items-center justify-center mb-4`}>
                      <Icon className={`w-5 h-5 ${f.color}`} />
                    </div>
                    <h3 className="font-bold text-base mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="how" className="py-20">
          <div className="container mx-auto px-6">
            <div className="text-center mb-14">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold mb-4 border border-primary/20">
                <Sparkles className="w-3 h-3" /> كيف يعمل
              </div>
              <h2 className="text-3xl md:text-4xl font-black mb-3">ابدأ في 4 خطوات بسيطة</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">من التسجيل إلى البوت الحي في أقل من 5 دقائق</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 relative">
              {steps.map((s, i) => (
                <div key={s.n} className="relative bg-card border border-border/60 rounded-2xl p-6 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4">
                    <span className="text-primary font-black text-sm">{s.n}</span>
                  </div>
                  <h3 className="font-bold text-base mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                  {i < steps.length - 1 && <div className="hidden lg:block absolute top-1/2 -left-2.5 text-border text-xl font-black">‹</div>}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="commands" className="py-20 bg-card/30">
          <div className="container mx-auto px-6">
            <div className="text-center mb-14">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold mb-4 border border-primary/20">
                <Sparkles className="w-3 h-3" /> الأوامر
              </div>
              <h2 className="text-3xl md:text-4xl font-black mb-3">300+ أمر مدمج جاهز للاستخدام</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">أوامر تفاعلية بادئها 😈 تشمل كل شيء من الترفيه إلى المعلومات</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
              {commands.map((c) => (
                <div key={c.cmd} className="bg-card border border-border/60 rounded-xl p-4 text-center hover:border-primary/40 transition-all hover:bg-primary/5 group">
                  <div className="text-3xl mb-2">{c.emoji}</div>
                  <code className="text-xs font-mono text-primary/80 bg-primary/10 px-2 py-0.5 rounded-md block mb-1.5 group-hover:bg-primary/15 transition-colors">{c.cmd}</code>
                  <span className="text-xs text-muted-foreground">{c.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="py-20">
          <div className="container mx-auto px-6">
            <div className="text-center mb-14">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold mb-4 border border-primary/20">
                <Sparkles className="w-3 h-3" /> الأسعار
              </div>
              <h2 className="text-3xl md:text-4xl font-black mb-3">اختر الباقة المناسبة</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">ابدأ مجاناً، وطوّر عندما تحتاج</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {plans.map((p) => (
                <div key={p.name} className={`relative rounded-2xl p-7 border flex flex-col ${p.highlight ? "bg-gradient-to-b from-primary/10 to-primary/5 border-primary/40 shadow-2xl shadow-primary/10" : "bg-card border-border/60"}`}>
                  {p.highlight && <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-primary text-primary-foreground text-xs font-black">الأكثر شعبية</div>}
                  <div className="mb-5">
                    <h3 className="font-black text-xl mb-1">{p.name}</h3>
                    <p className="text-muted-foreground text-sm">{p.desc}</p>
                  </div>
                  <div className="mb-6"><span className="text-4xl font-black">{p.price}</span><span className="text-muted-foreground text-sm ms-1">{p.period}</span></div>
                  <ul className="flex flex-col gap-2.5 mb-7 flex-1">
                    {p.features.map((f) => <li key={f} className="flex items-center gap-2.5 text-sm"><CheckCircle2 className="w-4 h-4 text-primary shrink-0" /><span>{f}</span></li>)}
                  </ul>
                  <Button variant={p.highlight ? "default" : "outline"} className={`w-full ${p.highlight ? "shadow-lg shadow-primary/20" : ""}`} onClick={() => setLocation("/register")}>{p.cta}</Button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-card/30">
          <div className="container mx-auto px-6 text-center">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-5xl font-black mb-5 leading-tight">جاهز تبدأ الآن؟ <br /><span className="text-transparent bg-clip-text bg-gradient-to-l from-primary via-emerald-300 to-cyan-400">انضم مجاناً</span></h2>
              <p className="text-muted-foreground mb-8 text-lg">لا يلزم بطاقة بنكية، لا إعدادات معقدة — فقط سجّل وابدأ.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button size="lg" className="text-base h-13 px-10 gap-2 shadow-xl shadow-primary/25 font-bold" onClick={() => setLocation("/register")}>أنشئ حسابك مجاناً <ArrowRight className="w-4 h-4" /></Button>
                <Button size="lg" variant="outline" className="text-base h-13 px-8 border-border/60" onClick={() => setLocation("/login")}>تسجيل الدخول</Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/40 py-8">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-emerald-400 flex items-center justify-center text-black font-black text-xs">W</div>
            <span className="font-bold text-foreground/80">WaBot Pro</span>
          </div>
          <p className="text-xs text-muted-foreground/60">© {new Date().getFullYear()} WaBot Pro. جميع الحقوق محفوظة لـ <span className="font-bold text-primary">Zero</span>.</p>
        </div>
      </footer>
    </div>
  );
}
