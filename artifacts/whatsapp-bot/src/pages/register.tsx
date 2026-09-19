import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, Eye, EyeOff, Loader2, CheckCircle2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function Register() {
  const [, setLocation] = useLocation();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const label = ["", "ضعيفة", "متوسطة", "قوية"][strength];
  const color = ["", "bg-red-500", "bg-amber-400", "bg-emerald-500"][strength];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) return setError("كلمتا المرور غير متطابقتين");
    if (password.length < 8) return setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ displayName, email, password }),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) setError(data.error ?? "حدث خطأ، حاول مجدداً");
      else setLocation("/dashboard");
    } catch {
      setError("تعذّر الاتصال بالخادم، حاول مجدداً");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 py-10" dir="rtl">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(0,200,100,0.1),transparent)] pointer-events-none" />
      <a href="/" onClick={(e) => { e.preventDefault(); setLocation("/"); }} className="flex items-center gap-2.5 mb-8 group">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-emerald-400 flex items-center justify-center text-black font-black text-lg shadow-lg shadow-primary/30 group-hover:shadow-primary/50 transition-shadow">W</div>
        <span className="font-black text-2xl tracking-tight">WaBot Pro</span>
      </a>
      <div className="w-full max-w-md bg-card border border-border/60 rounded-2xl p-8 shadow-2xl shadow-black/40 relative z-10">
        <div className="mb-7 text-center">
          <h1 className="text-2xl font-black mb-1.5">إنشاء حساب جديد 🚀</h1>
          <p className="text-muted-foreground text-sm">ابدأ مجاناً — لا يلزم بطاقة بنكية</p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5"><label className="text-sm font-semibold text-foreground/80">الاسم الكامل</label><input type="text" autoComplete="name" placeholder="محمد أحمد" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required className="w-full h-11 px-4 rounded-xl bg-background border border-border/70 text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm" /></div>
          <div className="flex flex-col gap-1.5"><label className="text-sm font-semibold text-foreground/80">البريد الإلكتروني</label><input type="email" autoComplete="email" placeholder="example@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full h-11 px-4 rounded-xl bg-background border border-border/70 text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm" /></div>
          <div className="flex flex-col gap-1.5"><label className="text-sm font-semibold text-foreground/80">كلمة المرور</label><div className="relative"><input type={showPass ? "text" : "password"} autoComplete="new-password" placeholder="8 أحرف على الأقل" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full h-11 px-4 pe-11 rounded-xl bg-background border border-border/70 text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm" /><button type="button" onClick={() => setShowPass(!showPass)} className="absolute inset-y-0 left-3 flex items-center text-muted-foreground hover:text-foreground transition-colors" tabIndex={-1}>{showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div>{password.length > 0 && <div className="flex items-center gap-2 mt-0.5"><div className="flex gap-1 flex-1">{[1, 2, 3].map((i) => <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? color : "bg-border"}`} />)}</div><span className={`text-xs font-medium ${["", "text-red-400", "text-amber-400", "text-emerald-400"][strength]}`}>{label}</span></div>}</div>
          <div className="flex flex-col gap-1.5"><label className="text-sm font-semibold text-foreground/80">تأكيد كلمة المرور</label><div className="relative"><input type={showPass ? "text" : "password"} autoComplete="new-password" placeholder="••••••••" value={confirm} onChange={(e) => setConfirm(e.target.value)} required className="w-full h-11 px-4 pe-11 rounded-xl bg-background border border-border/70 text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm" />{confirm.length > 0 && <div className="absolute inset-y-0 left-3 flex items-center"><CheckCircle2 className={`w-4 h-4 ${confirm === password ? "text-emerald-500" : "text-red-400"}`} /></div>}</div></div>
          {error && <div className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-2.5 text-center">{error}</div>}
          <Button type="submit" disabled={loading} className="w-full h-11 text-base font-bold gap-2 shadow-lg shadow-primary/20 mt-1">{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>إنشاء الحساب مجاناً<ArrowRight className="w-4 h-4" /></>}</Button>
          <p className="text-center text-xs text-muted-foreground/60 leading-relaxed">بالتسجيل، أنت توافق على <span className="text-primary/80 hover:text-primary cursor-pointer">شروط الخدمة</span> و <span className="text-primary/80 hover:text-primary cursor-pointer">سياسة الخصوصية</span></p>
        </form>
        <div className="flex items-center gap-3 my-5"><div className="flex-1 h-px bg-border/60" /><span className="text-muted-foreground text-xs">أو</span><div className="flex-1 h-px bg-border/60" /></div>
        <p className="text-center text-sm text-muted-foreground">لديك حساب بالفعل؟{" "}<button onClick={() => setLocation("/login")} className="text-primary font-bold hover:underline">سجّل الدخول</button></p>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground/70"><div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-primary" /> مجاني للأبد</div><div className="flex items-center gap-1.5"><MessageCircle className="w-3.5 h-3.5 text-primary" /> 300+ أمر مدمج</div><div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-primary" /> بدون بطاقة بنكية</div></div>
    </div>
  );
}
