import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, ShieldOff, Shield, Search, Loader2, Phone } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type Blocked = {
  id: number; userId: string; phoneNumber: string;
  name: string | null; reason: string | null; createdAt: string;
};

export default function BlockedPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ phoneNumber: "", name: "", reason: "" });
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading } = useQuery<{ blocked: Blocked[] }>({
    queryKey: ["blocked"],
    queryFn: () => fetch(`${BASE}/api/blocked`).then(r => r.json()),
  });
  const blocked = data?.blocked ?? [];

  const createMut = useMutation({
    mutationFn: (body: object) =>
      fetch(`${BASE}/api/blocked`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json()),
    onSuccess: (data) => {
      if (data.error) { toast({ title: data.error, variant: "destructive" }); return; }
      qc.invalidateQueries({ queryKey: ["blocked"] });
      setIsOpen(false);
      setForm({ phoneNumber: "", name: "", reason: "" });
      toast({ title: "✅ تم حظر جهة الاتصال" });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => fetch(`${BASE}/api/blocked/${id}`, { method: "DELETE" }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["blocked"] }); toast({ title: "تم رفع الحظر" }); },
  });

  const filtered = blocked.filter(b =>
    b.phoneNumber.includes(searchQuery) ||
    (b.name && b.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.phoneNumber.trim()) { toast({ title: "أدخل رقم الهاتف", variant: "destructive" }); return; }
    createMut.mutate({ phoneNumber: form.phoneNumber.trim(), name: form.name.trim() || undefined, reason: form.reason.trim() || undefined });
  };

  return (
    <AppLayout>
      <div className="space-y-7 max-w-3xl" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight">المحظورون</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {blocked.length} جهة اتصال محظورة — البوت يتجاهل رسائلها
            </p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 font-bold shadow-lg shadow-primary/20" variant="destructive">
                <Plus className="h-4 w-4" />
                حظر رقم
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-xl font-black flex items-center gap-2">
                  <ShieldOff className="h-5 w-5 text-destructive" />
                  حظر جهة اتصال
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4" dir="rtl">
                <div className="space-y-1.5">
                  <Label className="font-semibold">رقم الهاتف *</Label>
                  <Input
                    value={form.phoneNumber}
                    onChange={e => setForm(p => ({ ...p, phoneNumber: e.target.value }))}
                    placeholder="966xxxxxxxxx"
                    className="bg-background font-mono"
                    dir="ltr"
                  />
                  <p className="text-xs text-muted-foreground">أدخل الرقم بصيغة دولية بدون + مثل: 966501234567</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="font-semibold">الاسم <span className="text-muted-foreground font-normal">(اختياري)</span></Label>
                  <Input
                    value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="اسم جهة الاتصال"
                    className="bg-background"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="font-semibold">سبب الحظر <span className="text-muted-foreground font-normal">(اختياري)</span></Label>
                  <Input
                    value={form.reason}
                    onChange={e => setForm(p => ({ ...p, reason: e.target.value }))}
                    placeholder="مثال: رسائل مزعجة"
                    className="bg-background"
                  />
                </div>
                <div className="p-3 rounded-xl border border-destructive/20 bg-destructive/5 text-xs text-destructive">
                  ⚠️ البوت سيتجاهل جميع الرسائل القادمة من هذا الرقم
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>إلغاء</Button>
                  <Button type="submit" disabled={createMut.isPending} variant="destructive" className="font-bold">
                    {createMut.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    حظر الرقم
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Warning Card */}
        <div className="flex items-center gap-3 p-4 rounded-xl border border-amber-500/25 bg-amber-500/5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
            <Shield className="w-4.5 h-4.5 text-amber-400" />
          </div>
          <div>
            <p className="font-semibold text-sm text-amber-400">حماية نشطة</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              الأرقام المحظورة لن تتلقى أي رد من البوت، ولن تُسجَّل رسائلها.
            </p>
          </div>
        </div>

        {/* Search */}
        {blocked.length > 0 && (
          <div className="relative max-w-sm">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="بحث في المحظورين..."
              className="pr-9 bg-background"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        )}

        {/* List */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-5">
                <ShieldOff className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <h3 className="font-black text-xl mb-2">
                {blocked.length === 0 ? "لا يوجد أرقام محظورة" : "لا توجد نتائج"}
              </h3>
              <p className="text-muted-foreground text-sm">
                {blocked.length === 0
                  ? "قائمتك نظيفة — يمكنك حظر أي رقم مزعج في أي وقت"
                  : "جرب بحثاً مختلفاً"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-border overflow-hidden">
            <div className="h-1 bg-gradient-to-l from-destructive/60 to-rose-600/60" />
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <ShieldOff className="h-4 w-4 text-destructive" />
                الأرقام المحظورة
                <span className="text-xs font-bold text-destructive bg-destructive/10 px-2 py-0.5 rounded-full">
                  {filtered.length}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {filtered.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-border hover:bg-accent/30 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border border-destructive/20">
                      <AvatarFallback className="bg-destructive/10 text-destructive text-xs font-bold">
                        {(b.name || b.phoneNumber).substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-sm">{b.name || b.phoneNumber}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {b.name && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                            <Phone className="w-3 h-3" />
                            {b.phoneNumber}
                          </div>
                        )}
                        {b.reason && (
                          <span className="text-xs text-muted-foreground">• {b.reason}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground hidden sm:block">
                      {format(new Date(b.createdAt), "d MMM yyyy", { locale: ar })}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 gap-1.5 text-xs opacity-0 group-hover:opacity-100 transition-opacity hover:bg-emerald-400/10 hover:text-emerald-400"
                      onClick={() => deleteMut.mutate(b.id)}
                    >
                      <Shield className="h-3.5 w-3.5" />
                      رفع الحظر
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
