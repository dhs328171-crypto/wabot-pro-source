import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Key, Plus, Trash2, Copy, Eye, EyeOff, Shield, Clock,
  CheckCircle2, AlertTriangle, Globe, Zap,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type ApiKey = {
  id: string; name: string; key: string; prefix: string; createdAt: string;
  lastUsed: string; expires: string | null; scopes: string[];
  requests: number; status: "active" | "expired" | "revoked";
};

const SCOPES = [
  "messages:read", "messages:write", "contacts:read", "contacts:write",
  "commands:read", "commands:write", "stats:read", "bot:control",
  "broadcast:send", "templates:read", "templates:write",
];

const INIT_KEYS: ApiKey[] = [
  {
    id: "k1", name: "تطبيق الموبايل", key: "wbp_live_a7b8c9d0e1f2g3h4i5j6k7l8m9n0",
    prefix: "wbp_live_a7b8", createdAt: "2024-01-15", lastUsed: "منذ دقيقة",
    expires: null, scopes: ["messages:read", "contacts:read", "stats:read"],
    requests: 14823, status: "active",
  },
  {
    id: "k2", name: "نظام CRM", key: "wbp_live_x1y2z3w4v5u6t7s8r9q0p1",
    prefix: "wbp_live_x1y2", createdAt: "2024-02-20", lastUsed: "منذ ساعتين",
    expires: "2025-02-20", scopes: ["messages:read", "messages:write", "contacts:read", "contacts:write"],
    requests: 8934, status: "active",
  },
  {
    id: "k3", name: "اختبار التطوير", key: "wbp_test_m1n2o3p4q5r6s7t8u9v0",
    prefix: "wbp_test_m1n2", createdAt: "2024-03-01", lastUsed: "منذ أسبوع",
    expires: "2024-06-01", scopes: ["messages:read", "stats:read"],
    requests: 234, status: "expired",
  },
];

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKey[]>(INIT_KEYS);
  const [revealed, setRevealed] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [newKey, setNewKey] = useState({ name: "", scopes: [] as string[], expires: "" });
  const [created, setCreated] = useState<string | null>(null);
  const { toast } = useToast();

  function generateKey() {
    if (!newKey.name || newKey.scopes.length === 0) {
      toast({ title: "أكمل البيانات المطلوبة", variant: "destructive" }); return;
    }
    const raw = "wbp_live_" + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    const k: ApiKey = {
      id: Math.random().toString(36).slice(2), name: newKey.name,
      key: raw, prefix: raw.slice(0, 16),
      createdAt: new Date().toISOString().slice(0, 10), lastUsed: "لم يُستخدم بعد",
      expires: newKey.expires || null, scopes: newKey.scopes, requests: 0, status: "active",
    };
    setKeys(prev => [k, ...prev]);
    setCreated(raw);
    setNewKey({ name: "", scopes: [], expires: "" });
  }

  function revoke(id: string) {
    if (!confirm("هل تريد إلغاء هذا المفتاح؟")) return;
    setKeys(prev => prev.map(k => k.id === id ? { ...k, status: "revoked" } : k));
    toast({ title: "تم إلغاء المفتاح" });
  }

  const active = keys.filter(k => k.status === "active");
  const totalReqs = keys.reduce((a, k) => a + k.requests, 0);

  return (
    <AppLayout>
      <div className="space-y-7" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center">
              <Key className="w-5 h-5 text-rose-400" />
            </div>
            <div>
              <h1 className="text-2xl font-black">مفاتيح API</h1>
              <p className="text-sm text-muted-foreground">إدارة مفاتيح الوصول البرمجي</p>
            </div>
          </div>
          <Dialog open={open} onOpenChange={v => { setOpen(v); if (!v) { setCreated(null); } }}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="w-4 h-4" /> مفتاح جديد</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg" dir="rtl">
              <DialogHeader><DialogTitle>{created ? "مفتاحك الجديد" : "إنشاء مفتاح API"}</DialogTitle></DialogHeader>
              {created ? (
                <div className="space-y-4 pt-2">
                  <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                    <p className="text-sm text-amber-400 font-semibold mb-2 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" /> احفظ هذا المفتاح الآن — لن يظهر مرة أخرى!
                    </p>
                    <code className="text-xs break-all block font-mono" dir="ltr">{created}</code>
                  </div>
                  <Button className="w-full" onClick={() => { navigator.clipboard.writeText(created); toast({ title: "تم نسخ المفتاح ✓" }); }}>
                    <Copy className="w-4 h-4 ml-2" /> نسخ المفتاح
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => setOpen(false)}>إغلاق</Button>
                </div>
              ) : (
                <div className="space-y-4 pt-2">
                  <div>
                    <Label className="text-sm font-semibold mb-1.5 block">اسم المفتاح</Label>
                    <Input placeholder="مثال: تطبيق الموبايل" value={newKey.name} onChange={e => setNewKey(h => ({ ...h, name: e.target.value }))} className="text-right" />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold mb-2 block">الصلاحيات (Scopes)</Label>
                    <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto">
                      {SCOPES.map(s => {
                        const sel = newKey.scopes.includes(s);
                        return (
                          <button key={s} onClick={() => setNewKey(h => ({ ...h, scopes: sel ? h.scopes.filter(x => x !== s) : [...h.scopes, s] }))}
                            className={`text-left px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors ${sel ? "border-primary/50 bg-primary/10 text-primary" : "border-border hover:bg-muted/50"}`} dir="ltr">
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold mb-1.5 block">تاريخ الانتهاء (اختياري)</Label>
                    <Input type="date" value={newKey.expires} onChange={e => setNewKey(h => ({ ...h, expires: e.target.value }))} />
                  </div>
                  <Button className="w-full" onClick={generateKey}>إنشاء المفتاح</Button>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "مفاتيح نشطة", value: active.length, icon: Key, color: "text-emerald-400 bg-emerald-400/10" },
            { label: "إجمالي الطلبات", value: totalReqs.toLocaleString("ar"), icon: Zap, color: "text-blue-400 bg-blue-400/10" },
            { label: "آخر استخدام", value: active[0]?.lastUsed ?? "—", icon: Clock, color: "text-amber-400 bg-amber-400/10" },
          ].map(s => {
            const Icon = s.icon;
            return (
              <Card key={s.label} className="border-border">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}><Icon className="w-4 h-4" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                    <p className="text-lg font-black">{s.value}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Keys list */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">مفاتيح الوصول</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {keys.map(k => (
                <div key={k.id} className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${k.status === "active" ? "bg-emerald-500/10" : "bg-muted"}`}>
                      <Key className={`w-4 h-4 ${k.status === "active" ? "text-emerald-400" : "text-muted-foreground"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold">{k.name}</p>
                        <Badge className={`text-[10px] ${k.status === "active" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : k.status === "expired" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : "bg-destructive/10 text-destructive border-destructive/20"}`}>
                          {k.status === "active" ? "نشط" : k.status === "expired" ? "منتهي" : "ملغى"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <code className="text-xs text-muted-foreground font-mono" dir="ltr">
                          {revealed === k.id ? k.key : `${k.prefix}${"•".repeat(20)}`}
                        </code>
                        <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => setRevealed(revealed === k.id ? null : k.id)}>
                          {revealed === k.id ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </Button>
                        {revealed === k.id && (
                          <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => { navigator.clipboard.writeText(k.key); toast({ title: "تم النسخ" }); }}>
                            <Copy className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                    {k.status === "active" && (
                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive shrink-0" onClick={() => revoke(k.id)}>
                        <Trash2 className="w-3.5 h-3.5 ml-1" /> إلغاء
                      </Button>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-[10px] text-muted-foreground pr-12">
                    <span>أُنشئ: {k.createdAt}</span>
                    <span>آخر استخدام: {k.lastUsed}</span>
                    {k.expires && <span>ينتهي: {k.expires}</span>}
                    <span>{k.requests.toLocaleString("ar")} طلب</span>
                  </div>
                  <div className="flex flex-wrap gap-1 pr-12">
                    {k.scopes.map(s => <Badge key={s} variant="outline" className="text-[9px] font-mono">{s}</Badge>)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
