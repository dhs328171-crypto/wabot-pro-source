import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Clock, CheckCircle2, XCircle, Loader2, CalendarClock, Send } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type Scheduled = {
  id: number; userId: string; phoneNumber: string; contactName: string | null;
  message: string; scheduledAt: string; sentAt: string | null;
  status: "pending" | "sent" | "failed" | "cancelled"; createdAt: string;
};

function StatusBadge({ status }: { status: string }) {
  if (status === "pending") return (
    <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full border border-amber-400/20">
      <Clock className="h-3 w-3" />قيد الانتظار
    </div>
  );
  if (status === "sent") return (
    <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-full border border-emerald-400/20">
      <CheckCircle2 className="h-3 w-3" />أُرسلت
    </div>
  );
  if (status === "failed") return (
    <div className="inline-flex items-center gap-1 text-xs font-bold text-rose-400 bg-rose-400/10 px-2.5 py-1 rounded-full border border-rose-400/20">
      <XCircle className="h-3 w-3" />فشلت
    </div>
  );
  return <div className="inline-flex items-center text-xs font-bold text-muted-foreground bg-muted px-2.5 py-1 rounded-full">{status}</div>;
}

export default function Scheduler() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ phoneNumber: "", contactName: "", message: "", scheduledAt: "" });

  const { data, isLoading } = useQuery<{ scheduled: Scheduled[] }>({
    queryKey: ["scheduler"],
    queryFn: () => fetch(`${BASE}/api/scheduler`).then(r => r.json()),
    refetchInterval: 30000,
  });
  const scheduled = data?.scheduled ?? [];

  const createMut = useMutation({
    mutationFn: (body: object) => fetch(`${BASE}/api/scheduler`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json()),
    onSuccess: (data) => {
      if (data.error) { toast({ title: data.error, variant: "destructive" }); return; }
      qc.invalidateQueries({ queryKey: ["scheduler"] }); setIsOpen(false);
      setForm({ phoneNumber: "", contactName: "", message: "", scheduledAt: "" });
      toast({ title: "✅ تم جدولة الرسالة!" });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => fetch(`${BASE}/api/scheduler/${id}`, { method: "DELETE" }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["scheduler"] }); toast({ title: "تم حذف الرسالة المجدولة" }); },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.phoneNumber.trim() || !form.message.trim() || !form.scheduledAt) {
      toast({ title: "اكمل الحقول المطلوبة", variant: "destructive" }); return;
    }
    createMut.mutate({
      phoneNumber: form.phoneNumber.trim(),
      contactName: form.contactName.trim() || undefined,
      message: form.message.trim(),
      scheduledAt: new Date(form.scheduledAt).toISOString(),
    });
  };

  const pending = scheduled.filter(s => s.status === "pending");
  const history = scheduled.filter(s => s.status !== "pending");

  return (
    <AppLayout>
      <div className="space-y-7 max-w-4xl" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight">جدولة الرسائل</h1>
            <p className="text-muted-foreground text-sm mt-1">جدوِل رسائلك لترسل تلقائياً في الوقت المحدد</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 font-bold shadow-lg shadow-primary/20">
                <Plus className="h-4 w-4" />
                رسالة مجدولة
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-xl font-black">جدولة رسالة جديدة</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4" dir="rtl">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="font-semibold">رقم الهاتف *</Label>
                    <Input value={form.phoneNumber} onChange={e => setForm(p => ({ ...p, phoneNumber: e.target.value }))} placeholder="966xxxxxxxxx" className="bg-background font-mono" dir="ltr" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-semibold">الاسم <span className="text-muted-foreground font-normal">(اختياري)</span></Label>
                    <Input value={form.contactName} onChange={e => setForm(p => ({ ...p, contactName: e.target.value }))} placeholder="اسم جهة الاتصال" className="bg-background" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="font-semibold">وقت الإرسال *</Label>
                  <Input
                    type="datetime-local"
                    value={form.scheduledAt}
                    onChange={e => setForm(p => ({ ...p, scheduledAt: e.target.value }))}
                    min={new Date().toISOString().slice(0, 16)}
                    className="bg-background"
                    dir="ltr"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="font-semibold">نص الرسالة *</Label>
                  <Textarea
                    value={form.message}
                    onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                    placeholder="اكتب رسالتك هنا..."
                    rows={4}
                    className="bg-background resize-none"
                    dir="rtl"
                  />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>إلغاء</Button>
                  <Button type="submit" disabled={createMut.isPending} className="font-bold gap-2">
                    {createMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarClock className="h-4 w-4" />}
                    جدولة الرسالة
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        {!isLoading && scheduled.length > 0 && (
          <div className="grid grid-cols-3 gap-4">
            <Card className="p-4 border-amber-400/20 bg-amber-400/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-400/15 flex items-center justify-center">
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <p className="text-2xl font-black">{pending.length}</p>
                  <p className="text-xs text-muted-foreground">قيد الانتظار</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-emerald-400/20 bg-emerald-400/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-400/15 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-2xl font-black">{history.filter(h => h.status === "sent").length}</p>
                  <p className="text-xs text-muted-foreground">تم إرسالها</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-rose-400/20 bg-rose-400/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-400/15 flex items-center justify-center">
                  <XCircle className="w-4 h-4 text-rose-400" />
                </div>
                <div>
                  <p className="text-2xl font-black">{history.filter(h => h.status === "failed").length}</p>
                  <p className="text-xs text-muted-foreground">فشلت</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : scheduled.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-5">
                <CalendarClock className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <h3 className="font-black text-xl mb-2">لا توجد رسائل مجدولة</h3>
              <p className="text-muted-foreground text-sm mb-6">جدوِل رسالتك الأولى وستُرسل تلقائياً في الوقت المحدد</p>
              <Button className="gap-2 font-bold" onClick={() => setIsOpen(true)}>
                <Plus className="h-4 w-4" />
                جدول رسالتك الأولى
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-7">
            {/* Pending */}
            {pending.length > 0 && (
              <div>
                <h2 className="font-bold mb-4 flex items-center gap-2 text-amber-400">
                  <Clock className="h-4 w-4" />
                  قيد الانتظار ({pending.length})
                </h2>
                <div className="space-y-3">
                  {pending.map(s => (
                    <Card key={s.id} className="border-amber-400/20 hover:shadow-md transition-all">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-amber-400/10 flex items-center justify-center shrink-0 mt-0.5">
                              <Send className="w-4 h-4 text-amber-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className="font-bold text-sm">{s.contactName || s.phoneNumber}</span>
                                {s.contactName && <span className="text-xs text-muted-foreground font-mono">{s.phoneNumber}</span>}
                                <StatusBadge status={s.status} />
                              </div>
                              <p className="text-sm text-muted-foreground line-clamp-2">{s.message}</p>
                              <p className="text-xs text-amber-400 mt-2 font-semibold flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {format(new Date(s.scheduledAt), "EEEE، d MMMM yyyy — h:mm a", { locale: ar })}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost" size="icon"
                            className="h-8 w-8 text-destructive hover:bg-destructive/10 shrink-0"
                            onClick={() => deleteMut.mutate(s.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* History */}
            {history.length > 0 && (
              <div>
                <h2 className="font-bold mb-4 text-muted-foreground flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  السجل ({history.length})
                </h2>
                <div className="space-y-2">
                  {history.slice(0, 20).map(s => (
                    <div key={s.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-border/50 bg-card/30 opacity-70 hover:opacity-100 transition-opacity">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold">{s.contactName || s.phoneNumber}</span>
                            <StatusBadge status={s.status} />
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{s.message}</p>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {format(new Date(s.scheduledAt), "d MMM، h:mm a", { locale: ar })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
