import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Webhook, Plus, Trash2, RefreshCw, CheckCircle2, XCircle, Clock,
  Copy, ExternalLink, Zap, Globe, Activity, ChevronDown,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type WHook = {
  id: string; url: string; name: string; active: boolean;
  events: string[]; secret: string; lastPing: string; status: "success" | "failed" | "pending";
};

const EVENTS = [
  "message.incoming", "message.outgoing", "message.read",
  "bot.connected", "bot.disconnected", "command.executed",
  "contact.added", "contact.blocked", "broadcast.sent",
  "scheduler.triggered", "auth.login", "auth.logout",
];

const INIT_HOOKS: WHook[] = [
  {
    id: "wh1", name: "نظام CRM", url: "https://crm.example.com/webhook/wabot",
    active: true, events: ["message.incoming", "contact.added"], secret: "sk_live_xxx",
    lastPing: "منذ 5 دقائق", status: "success",
  },
  {
    id: "wh2", name: "Slack إشعارات", url: "https://hooks.slack.com/services/T00/B00/xxx",
    active: true, events: ["bot.connected", "bot.disconnected", "auth.login"], secret: "sk_live_yyy",
    lastPing: "منذ ساعة", status: "success",
  },
  {
    id: "wh3", name: "تحليلات مخصصة", url: "https://analytics.example.com/events",
    active: false, events: ["command.executed", "message.incoming", "broadcast.sent"], secret: "sk_live_zzz",
    lastPing: "منذ يومين", status: "failed",
  },
];

export default function WebhooksPage() {
  const [hooks, setHooks] = useState<WHook[]>(INIT_HOOKS);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [newHook, setNewHook] = useState({ name: "", url: "", events: [] as string[] });
  const { toast } = useToast();

  function toggleEvent(ev: string) {
    setNewHook(h => ({
      ...h,
      events: h.events.includes(ev) ? h.events.filter(e => e !== ev) : [...h.events, ev],
    }));
  }

  function addHook() {
    if (!newHook.url || !newHook.name) { toast({ title: "اكمل البيانات", variant: "destructive" }); return; }
    setHooks(h => [...h, {
      id: Math.random().toString(36).slice(2), ...newHook,
      active: true, secret: "sk_" + Math.random().toString(36).slice(2, 14),
      lastPing: "لم يُختبر بعد", status: "pending",
    }]);
    setOpen(false);
    setNewHook({ name: "", url: "", events: [] });
    toast({ title: "تم إضافة الـ Webhook" });
  }

  function ping(id: string) {
    setHooks(h => h.map(wh => wh.id === id ? { ...wh, lastPing: "الآن", status: "success" } : wh));
    toast({ title: "تم إرسال اختبار ping ✓" });
  }

  return (
    <AppLayout>
      <div className="space-y-7" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
              <Webhook className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-2xl font-black">Webhooks</h1>
              <p className="text-sm text-muted-foreground">ادمج مع أي نظام خارجي في الوقت الفعلي</p>
            </div>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="w-4 h-4" /> إضافة Webhook</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg" dir="rtl">
              <DialogHeader>
                <DialogTitle>إضافة Webhook جديد</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div>
                  <Label className="text-sm font-semibold mb-1.5 block">اسم الـ Webhook</Label>
                  <Input placeholder="مثال: نظام CRM" value={newHook.name} onChange={e => setNewHook(h => ({ ...h, name: e.target.value }))} className="text-right" />
                </div>
                <div>
                  <Label className="text-sm font-semibold mb-1.5 block">URL الوجهة</Label>
                  <Input placeholder="https://example.com/webhook" value={newHook.url} onChange={e => setNewHook(h => ({ ...h, url: e.target.value }))} className="text-left" dir="ltr" />
                </div>
                <div>
                  <Label className="text-sm font-semibold mb-2 block">الأحداث</Label>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                    {EVENTS.map(ev => (
                      <label key={ev} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors text-xs ${newHook.events.includes(ev) ? "border-primary/50 bg-primary/10 text-primary" : "border-border hover:bg-muted/50"}`}>
                        <input type="checkbox" checked={newHook.events.includes(ev)} onChange={() => toggleEvent(ev)} className="hidden" />
                        <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${newHook.events.includes(ev) ? "bg-primary border-primary" : "border-muted-foreground/40"}`}>
                          {newHook.events.includes(ev) && <CheckCircle2 className="w-2.5 h-2.5 text-primary-foreground" />}
                        </div>
                        <code>{ev}</code>
                      </label>
                    ))}
                  </div>
                </div>
                <Button className="w-full" onClick={addHook}>إضافة</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "إجمالي الـ Webhooks", value: hooks.length, icon: Webhook, color: "text-cyan-400 bg-cyan-400/10" },
            { label: "نشطة", value: hooks.filter(h => h.active).length, icon: Activity, color: "text-emerald-400 bg-emerald-400/10" },
            { label: "أحداث مُعرَّفة", value: hooks.reduce((a, h) => a + h.events.length, 0), icon: Zap, color: "text-amber-400 bg-amber-400/10" },
          ].map(s => {
            const Icon = s.icon;
            return (
              <Card key={s.label} className="border-border">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}><Icon className="w-4 h-4" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                    <p className="text-xl font-black">{s.value}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Webhooks List */}
        <div className="space-y-3">
          {hooks.map(wh => (
            <Card key={wh.id} className="border-border overflow-hidden">
              <div
                className="flex items-center gap-3 p-4 cursor-pointer hover:bg-muted/20 transition-colors"
                onClick={() => setExpanded(expanded === wh.id ? null : wh.id)}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${wh.status === "success" ? "bg-emerald-500/10" : wh.status === "failed" ? "bg-destructive/10" : "bg-muted"}`}>
                  {wh.status === "success" ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : wh.status === "failed" ? <XCircle className="w-4 h-4 text-destructive" /> : <Clock className="w-4 h-4 text-muted-foreground" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold">{wh.name}</p>
                    <Badge className={`text-[10px] ${wh.active ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-muted text-muted-foreground"}`}>
                      {wh.active ? "نشط" : "معطّل"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground font-mono truncate" dir="ltr">{wh.url}</p>
                  <p className="text-[10px] text-muted-foreground/60 mt-0.5">آخر ping: {wh.lastPing} · {wh.events.length} أحداث</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Switch checked={wh.active} onCheckedChange={v => setHooks(h => h.map(x => x.id === wh.id ? { ...x, active: v } : x))} onClick={e => e.stopPropagation()} />
                  <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${expanded === wh.id ? "rotate-180" : ""}`} />
                </div>
              </div>
              {expanded === wh.id && (
                <div className="border-t border-border p-4 bg-muted/10 space-y-4">
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1.5 block">Secret Key</Label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-xs bg-muted/50 rounded-lg px-3 py-2 font-mono" dir="ltr">{wh.secret}</code>
                      <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => { navigator.clipboard.writeText(wh.secret); toast({ title: "تم النسخ" }); }}>
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground mb-2 block">الأحداث المُفعَّلة</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {wh.events.map(ev => <Badge key={ev} variant="outline" className="text-[10px] font-mono">{ev}</Badge>)}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-1.5" onClick={() => ping(wh.id)}>
                      <RefreshCw className="w-3.5 h-3.5" /> اختبار ping
                    </Button>
                    <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive" onClick={() => { setHooks(h => h.filter(x => x.id !== wh.id)); toast({ title: "تم الحذف" }); }}>
                      <Trash2 className="w-3.5 h-3.5" /> حذف
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
