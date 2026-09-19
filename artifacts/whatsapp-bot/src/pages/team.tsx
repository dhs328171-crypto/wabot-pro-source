import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Users, Plus, Trash2, Crown, Shield, Edit2, Mail, Send,
  Clock, CheckCircle2, XCircle, Search,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type Role = "admin" | "manager" | "agent" | "viewer";
type MemberStatus = "active" | "invited" | "suspended";
type Member = {
  id: string; name: string; email: string; role: Role;
  status: MemberStatus; joinedAt: string; lastActive: string; avatar: string;
};

const ROLE_CONFIG: Record<Role, { label: string; color: string; perms: string[] }> = {
  admin: { label: "مشرف", color: "bg-purple-500/10 text-purple-400 border-purple-500/20", perms: ["كل الصلاحيات"] },
  manager: { label: "مدير", color: "bg-blue-500/10 text-blue-400 border-blue-500/20", perms: ["إدارة البوت", "الرسائل", "جهات الاتصال", "التقارير"] },
  agent: { label: "وكيل", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", perms: ["الرسائل", "جهات الاتصال"] },
  viewer: { label: "مشاهد", color: "bg-muted text-muted-foreground", perms: ["قراءة فقط"] },
};

const INIT_MEMBERS: Member[] = [
  { id: "m1", name: "Zeru Admin", email: "zeru50549@gmail.com", role: "admin", status: "active", joinedAt: "2024-01-01", lastActive: "الآن", avatar: "Z" },
  { id: "m2", name: "أحمد خالد", email: "ahmed@example.com", role: "manager", status: "active", joinedAt: "2024-02-15", lastActive: "منذ ساعة", avatar: "أ" },
  { id: "m3", name: "سارة محمد", email: "sara@example.com", role: "agent", status: "active", joinedAt: "2024-03-10", lastActive: "منذ 3 ساعات", avatar: "س" },
  { id: "m4", name: "محمد علي", email: "ali@example.com", role: "viewer", status: "invited", joinedAt: "—", lastActive: "لم يسجّل دخول", avatar: "م" },
  { id: "m5", name: "نورة سعد", email: "noura@example.com", role: "agent", status: "suspended", joinedAt: "2024-01-20", lastActive: "منذ أسبوع", avatar: "ن" },
];

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>(INIT_MEMBERS);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [invite, setInvite] = useState({ name: "", email: "", role: "agent" as Role });
  const { toast } = useToast();

  const filtered = members.filter(m =>
    !search || m.name.includes(search) || m.email.toLowerCase().includes(search.toLowerCase())
  );

  function sendInvite() {
    if (!invite.name || !invite.email) { toast({ title: "أكمل البيانات", variant: "destructive" }); return; }
    setMembers(prev => [...prev, {
      id: Math.random().toString(36).slice(2), ...invite,
      status: "invited", joinedAt: "—", lastActive: "لم يسجّل دخول",
      avatar: invite.name[0] ?? "?",
    }]);
    setOpen(false);
    setInvite({ name: "", email: "", role: "agent" });
    toast({ title: `تم إرسال دعوة إلى ${invite.email}` });
  }

  function remove(id: string) {
    setMembers(prev => prev.filter(m => m.id !== id));
    toast({ title: "تمت إزالة العضو" });
  }

  function toggleSuspend(id: string) {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, status: m.status === "suspended" ? "active" : "suspended" } : m));
  }

  function changeRole(id: string, role: Role) {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, role } : m));
    toast({ title: "تم تغيير الدور" });
  }

  const byStatus = (s: MemberStatus) => members.filter(m => m.status === s).length;

  return (
    <AppLayout>
      <div className="space-y-7" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-2xl font-black">إدارة الفريق</h1>
              <p className="text-sm text-muted-foreground">التحكم في أعضاء الفريق وصلاحياتهم</p>
            </div>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="w-4 h-4" /> دعوة عضو</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md" dir="rtl">
              <DialogHeader><DialogTitle>دعوة عضو جديد</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <div>
                  <Label className="text-sm font-semibold mb-1.5 block">الاسم</Label>
                  <Input placeholder="اسم العضو" value={invite.name} onChange={e => setInvite(i => ({ ...i, name: e.target.value }))} className="text-right" />
                </div>
                <div>
                  <Label className="text-sm font-semibold mb-1.5 block">البريد الإلكتروني</Label>
                  <Input type="email" placeholder="email@example.com" value={invite.email} onChange={e => setInvite(i => ({ ...i, email: e.target.value }))} className="text-left" dir="ltr" />
                </div>
                <div>
                  <Label className="text-sm font-semibold mb-1.5 block">الدور</Label>
                  <Select value={invite.role} onValueChange={v => setInvite(i => ({ ...i, role: v as Role }))}>
                    <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(ROLE_CONFIG).filter(([k]) => k !== "admin").map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button className="w-full gap-2" onClick={sendInvite}><Send className="w-4 h-4" /> إرسال الدعوة</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "نشطون", value: byStatus("active"), icon: CheckCircle2, color: "text-emerald-400 bg-emerald-400/10" },
            { label: "دعوات معلّقة", value: byStatus("invited"), icon: Mail, color: "text-amber-400 bg-amber-400/10" },
            { label: "موقوفون", value: byStatus("suspended"), icon: XCircle, color: "text-destructive bg-destructive/10" },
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

        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="بحث..." value={search} onChange={e => setSearch(e.target.value)} className="pr-9 text-right" />
        </div>

        <Card className="border-border">
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {filtered.map(m => {
                const rc = ROLE_CONFIG[m.role];
                return (
                  <div key={m.id} className="flex items-center gap-3 p-4 hover:bg-muted/20 transition-colors">
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarFallback className="bg-gradient-to-br from-primary/20 to-emerald-400/20 text-primary font-bold">{m.avatar}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold">{m.name}</p>
                        <Badge className={`text-[10px] ${rc.color}`}>{rc.label}</Badge>
                        {m.status !== "active" && (
                          <Badge className={`text-[10px] ${m.status === "invited" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : "bg-destructive/10 text-destructive border-destructive/20"}`}>
                            {m.status === "invited" ? "دعوة معلّقة" : "موقوف"}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{m.email}</p>
                      <p className="text-[10px] text-muted-foreground/60 mt-0.5">آخر نشاط: {m.lastActive}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Select value={m.role} onValueChange={v => changeRole(m.id, v as Role)} disabled={m.role === "admin"}>
                        <SelectTrigger className="h-7 text-xs w-24"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {Object.entries(ROLE_CONFIG).map(([k, v]) => (
                            <SelectItem key={k} value={k} className="text-xs">{v.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {m.role !== "admin" && (
                        <>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-amber-400" onClick={() => toggleSuspend(m.id)} title={m.status === "suspended" ? "رفع الإيقاف" : "إيقاف"}>
                            {m.status === "suspended" ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => { if (confirm("حذف العضو؟")) remove(m.id); }}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
