import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, Eye, EyeOff, Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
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
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4" dir="rtl">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(0,200,100,0.1),transparent)] pointer-events-none" />
      <a href="/" onClick={(e) => { e.preventDefault(); setLocation("/"); }} className="flex items-center gap-2.5 mb-10 group">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-emerald-400 flex items-center justify-center text-black font-black text-lg shadow-lg shadow-primary/30 group-hover:shadow-primary/50 transition-shadow">W</div>
        <span className="font-black text-2xl tracking-tight">WaBot Pro</span>
      </a>
      <div className="w-full max-w-md bg-card border border-border/60 rounded-2xl p-8 shadow-2xl shadow-black/40 relative z-10">
        <div className="mb-7 text-center">
          <h1 className="text-2xl font-black mb-1.5">مرحباً بعودتك 👋</h1>
          <p className="text-muted-foreground text-sm">سجّل دخولك للوصول إلى لوحة التحكم</p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground/80">البريد الإلكتروني</label>
            <input type="email" autoComplete="email" placeholder="example@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full h-11 px-4 rounded-xl bg-background border border-border/70 text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground/80">كلمة المرور</label>
            <div className="relative">
              <input type={showPass ? "text" : "password"} autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full h-11 px-4 pe-11 rounded-xl bg-background border border-border/70 text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute inset-y-0 left-3 flex items-center text-muted-foreground hover:text-foreground transition-colors" tabIndex={-1}>{showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
            </div>
          </div>
          {error && <div className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-2.5 text-center">{error}</div>}
          <Button type="submit" disabled={loading} className="w-full h-11 text-base font-bold gap-2 shadow-lg shadow-primary/20 mt-1">{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>تسجيل الدخول<ArrowRight className="w-4 h-4" /></>}</Button>
        </form>
        <div className="flex items-center gap-3 my-5"><div className="flex-1 h-px bg-border/60" /><span className="text-muted-foreground text-xs">أو</span><div className="flex-1 h-px bg-border/60" /></div>
        <p className="text-center text-sm text-muted-foreground">ليس لديك حساب؟{" "}<button onClick={() => setLocation("/register")} className="text-primary font-bold hover:underline">سجّل الآن مجاناً</button></p>
      </div>
      <div className="mt-8 flex items-center gap-2 text-xs text-muted-foreground/70"><MessageCircle className="w-3.5 h-3.5 text-primary" /><span>أكثر من 300 أمر عربي مدمج — ابدأ مجاناً اليوم</span></div>
    </div>
  );
}
