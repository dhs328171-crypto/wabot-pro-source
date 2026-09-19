import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useGetCurrentUser } from "@workspace/api-client-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import {
  Shield, Users, Activity, Server, Database, Cpu, HardDrive,
  MemoryStick, Clock, TrendingUp, AlertTriangle, CheckCircle2,
  XCircle, Eye, Trash2, Crown, UserX, Search, RefreshCw,
  MessageSquare, TerminalSquare, Megaphone, CalendarClock,
  BarChart3, Globe, Zap, Lock, FileText,
} from "lucide-react";
import { useState } from "react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type AdminUser = {
  id: string; email: string | null; firstName: string | null;
  lastName: string | null; isAdmin: boolean; createdAt: string;
};
type AdminStats = {
  totalUsers: number; adminCount: number; recentUsers: AdminUser[];
  systemHealth: { db: string; api: string; bot: string; uptime: number };
  platformStats: {
    totalMessages: number; totalCommands: number; totalBroadcasts: number;
    totalScheduled: number; dailyActiveUsers: number; monthlyActiveUsers: number;
  };
};
type AuditEntry = { id: number; action: string; user: string; ip: string; time: string; status: string };
type SystemHealth = {
  services: { name: string; status: string; uptime: string; responseTime: string; requests24h?: number; connections?: number; sessions?: number; activeSessions?: number }[];
  memory: { used: number; total: number; unit: string };
  cpu: { usage: number; cores: number };
  disk: { used: number; total: number; unit: string };
  version: string; nodeVersion: string; startedAt: string;
};

function StatCard({ icon: Icon, label, value, sub, color }: { icon: React.ElementType; label: string; value: string | number; sub?: string; color: string }) {
  return (
    <Card className="border-border">
      <CardContent className="p-5">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground truncate">{label}</p>
            <p className="text-2xl font-black leading-tight">{value}</p>
            {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminPanel() {
  const { data: userData } = useGetCurrentUser();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"overview" | "users" | "audit" | "system">("overview");

  const user = userData?.user;

  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ["admin-stats"],
    queryFn: async () => { const r = await fetch(`${BASE}/api/admin/stats`, { credentials: "include" }); if (!r.ok) throw new Error("forbidden"); return r.json(); },
    enabled: !!user?.isAdmin,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery<{ users: AdminUser[] }>({
    queryKey: ["admin-users"],
    queryFn: async () => { const r = await fetch(`${BASE}/api/admin/users`, { credentials: "include" }); if (!r.ok) throw new Error("forbidden"); return r.json(); },
    enabled: !!user?.isAdmin && tab === "users",
  });

  const { data: auditData } = useQuery<{ log: AuditEntry[] }>({
    queryKey: ["admin-audit"],
    queryFn: async () => { const r = await fetch(`${BASE}/api/admin/audit-log`, { credentials: "include" }); if (!r.ok) throw new Error("forbidden"); return r.json(); },
    enabled: !!user?.isAdmin && tab === "audit",
  });

  const { data: sysHealth } = useQuery<SystemHealth>({
    queryKey: ["admin-system"],
    queryFn: async () => { const r = await fetch(`${BASE}/api/admin/system-health`, { credentials: "include" }); if (!r.ok) throw new Error("forbidden"); return r.json(); },
    enabled: !!user?.isAdmin && tab === "system",
  });

  const toggleAdmin = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`${BASE}/api/admin/users/${id}/toggle-admin`, { method: "PATCH", credentials: "include" });
      if (!r.ok) throw new Error("فشل");
      return r.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-users"] }); toast({ title: "تم التحديث" }); },
    onError: () => toast({ title: "خطأ", variant: "destructive" }),
  });

  const deleteUser = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`${BASE}/api/admin/users/${id}`, { method: "DELETE", credentials: "include" });
      if (!r.ok) throw new Error("فشل");
      return r.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-users"] }); toast({ title: "تم الحذف" }); },
    onError: () => toast({ title: "خطأ", variant: "destructive" }),
  });

  if (!user?.isAdmin) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
          <div className="w-20 h-20 rounded-2xl bg-destructive/10 flex items-center justify-center">
            <Lock className="w-10 h-10 text-destructive" />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-black mb-2">وصول مرفوض</h2>
            <p className="text-muted-foreground">هذه الصفحة مخصصة للمشرفين فقط</p>
          </div>
          <Button onClick={() => setLocation("/dashboard")}>العودة للوحة التحكم</Button>
        </div>
      </AppLayout>
    );
  }

  const TABS = [
    { id: "overview", label: "نظرة عامة", icon: BarChart3 },
    { id: "users", label: "المستخدمون", icon: Users },
    { id: "audit", label: "سجل الأحداث", icon: FileText },
    { id: "system", label: "صحة النظام", icon: Server },
  ] as const;

  const filteredUsers = (usersData?.users ?? []).filter(u =>
    !search || u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.firstName?.toLowerCase().includes(search.toLowerCase())
  );

  const ps = stats?.platformStats;
  const sh = stats?.systemHealth;

  return (
    <AppLayout>
      <div className="space-y-7" dir="rtl">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black">لوحة الأدمن</h1>
            <p className="text-sm text-muted-foreground">إدارة شاملة للمنصة والمستخدمين</p>
          </div>
          <Badge className="mr-auto bg-purple-500/10 text-purple-400 border-purple-500/20 font-bold">
            <Crown className="w-3 h-3 ml-1" /> مشرف
          </Badge>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-muted/50 rounded-xl p-1 w-fit">
          {TABS.map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  tab === t.id ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <StatCard icon={Users} label="إجمالي المستخدمين" value={statsLoading ? "…" : (stats?.totalUsers ?? 0)} color="bg-blue-500/10 text-blue-400" />
              <StatCard icon={Crown} label="المشرفون" value={statsLoading ? "…" : (stats?.adminCount ?? 0)} color="bg-purple-500/10 text-purple-400" />
              <StatCard icon={MessageSquare} label="إجمالي الرسائل" value={statsLoading ? "…" : (ps?.totalMessages ?? 0).toLocaleString("ar")} color="bg-emerald-500/10 text-emerald-400" />
              <StatCard icon={TerminalSquare} label="الأوامر المُنفَّذة" value={statsLoading ? "…" : (ps?.totalCommands ?? 0)} color="bg-amber-500/10 text-amber-400" />
              <StatCard icon={Megaphone} label="حملات البث" value={statsLoading ? "…" : (ps?.totalBroadcasts ?? 0)} color="bg-rose-500/10 text-rose-400" />
              <StatCard icon={CalendarClock} label="رسائل مجدولة" value={statsLoading ? "…" : (ps?.totalScheduled ?? 0)} color="bg-cyan-500/10 text-cyan-400" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <StatCard icon={Activity} label="المستخدمون النشطون يومياً" value={statsLoading ? "…" : (ps?.dailyActiveUsers ?? 0)} sub="آخر 24 ساعة" color="bg-green-500/10 text-green-400" />
              <StatCard icon={TrendingUp} label="المستخدمون النشطون شهرياً" value={statsLoading ? "…" : (ps?.monthlyActiveUsers ?? 0)} sub="آخر 30 يوم" color="bg-indigo-500/10 text-indigo-400" />
            </div>

            {/* System Status Summary */}
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Zap className="w-4 h-4 text-primary" /> حالة الخدمات
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { name: "قاعدة البيانات", status: sh?.db ?? "online", icon: Database },
                  { name: "خادم API", status: sh?.api ?? "online", icon: Server },
                  { name: "بوت واتساب", status: sh?.bot ?? "standby", icon: Globe },
                  { name: "المصادقة", status: "online", icon: Lock },
                ].map(s => {
                  const Icon = s.icon;
                  return (
                    <div key={s.name} className={`flex items-center gap-3 p-3 rounded-xl border ${s.status === "online" ? "bg-emerald-500/5 border-emerald-500/20" : s.status === "standby" ? "bg-amber-500/5 border-amber-500/20" : "bg-destructive/5 border-destructive/20"}`}>
                      <Icon className={`w-4 h-4 shrink-0 ${s.status === "online" ? "text-emerald-400" : s.status === "standby" ? "text-amber-400" : "text-destructive"}`} />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{s.name}</p>
                        <p className={`text-[10px] ${s.status === "online" ? "text-emerald-400" : s.status === "standby" ? "text-amber-400" : "text-destructive"}`}>
                          {s.status === "online" ? "يعمل" : s.status === "standby" ? "استعداد" : "خطأ"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Recent Users */}
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" /> أحدث المستخدمين
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {statsLoading ? (
                  <div className="text-center py-6 text-muted-foreground text-sm">جارٍ التحميل...</div>
                ) : (stats?.recentUsers ?? []).slice(0, 6).map(u => (
                  <div key={u.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-emerald-400/20 flex items-center justify-center text-xs font-bold text-primary">
                      {(u.firstName ?? u.email ?? "?")[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{u.firstName ?? "—"}</p>
                      <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                    </div>
                    {u.isAdmin && <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 text-[10px]">أدمن</Badge>}
                    <p className="text-[10px] text-muted-foreground shrink-0">{new Date(u.createdAt).toLocaleDateString("ar")}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* USERS TAB */}
        {tab === "users" && (
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="بحث بالاسم أو البريد..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="pr-9 text-right"
                />
              </div>
              <Button variant="outline" size="icon" onClick={() => qc.invalidateQueries({ queryKey: ["admin-users"] })}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
            <Card className="border-border">
              <CardContent className="p-0">
                {usersLoading ? (
                  <div className="text-center py-10 text-muted-foreground">جارٍ التحميل...</div>
                ) : filteredUsers.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">لا يوجد مستخدمون</div>
                ) : (
                  <div className="divide-y divide-border">
                    {filteredUsers.map(u => (
                      <div key={u.id} className="flex items-center gap-3 p-4 hover:bg-muted/30 transition-colors">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-emerald-400/20 flex items-center justify-center text-sm font-bold text-primary shrink-0">
                          {(u.firstName ?? u.email ?? "?")[0].toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold truncate">{u.firstName ?? "—"} {u.lastName ?? ""}</p>
                            {u.isAdmin && <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 text-[10px] shrink-0">مشرف</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                          <p className="text-[10px] text-muted-foreground/60">{new Date(u.createdAt).toLocaleString("ar")}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-purple-400"
                            title={u.isAdmin ? "إزالة صلاحيات الأدمن" : "منح صلاحيات الأدمن"}
                            onClick={() => toggleAdmin.mutate(u.id)}
                          >
                            <Crown className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            title="حذف المستخدم"
                            onClick={() => { if (confirm("هل تريد حذف هذا المستخدم؟")) deleteUser.mutate(u.id); }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* AUDIT TAB */}
        {tab === "audit" && (
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Eye className="w-4 h-4 text-primary" /> سجل الأحداث الأمنية
              </CardTitle>
              <CardDescription>تتبع كل العمليات على المنصة</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {(auditData?.log ?? []).map(entry => (
                  <div key={entry.id} className="flex items-center gap-3 p-4 hover:bg-muted/20 transition-colors">
                    {entry.status === "success"
                      ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      : <XCircle className="w-4 h-4 text-destructive shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold">{entry.action}</p>
                      <p className="text-xs text-muted-foreground">{entry.user} — IP: {entry.ip}</p>
                    </div>
                    <div className="text-left shrink-0">
                      <Badge variant={entry.status === "success" ? "outline" : "destructive"} className="text-[10px]">
                        {entry.status === "success" ? "نجاح" : "فشل"}
                      </Badge>
                      <p className="text-[10px] text-muted-foreground mt-1">{new Date(entry.time).toLocaleString("ar")}</p>
                    </div>
                  </div>
                ))}
                {!auditData && <div className="text-center py-10 text-muted-foreground text-sm">جارٍ التحميل...</div>}
              </div>
            </CardContent>
          </Card>
        )}

        {/* SYSTEM TAB */}
        {tab === "system" && (
          <div className="space-y-5">
            {/* Services */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(sysHealth?.services ?? []).map(s => (
                <Card key={s.name} className="border-border">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.status === "online" ? "bg-emerald-500/10" : "bg-amber-500/10"}`}>
                      <Server className={`w-5 h-5 ${s.status === "online" ? "text-emerald-400" : "text-amber-400"}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold">{s.name}</p>
                        <div className={`w-2 h-2 rounded-full ${s.status === "online" ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
                      </div>
                      <p className="text-xs text-muted-foreground">Uptime: {s.uptime} · {s.responseTime}</p>
                    </div>
                    <Badge className={`text-[10px] ${s.status === "online" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20"}`}>
                      {s.status === "online" ? "يعمل" : "استعداد"}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
            {/* Resources */}
            <div className="grid grid-cols-3 gap-4">
              {sysHealth && (
                <>
                  <Card className="border-border">
                    <CardContent className="p-4 text-center">
                      <MemoryStick className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-1">الذاكرة</p>
                      <p className="text-lg font-black">{sysHealth.memory.used}/{sysHealth.memory.total}</p>
                      <p className="text-[10px] text-muted-foreground">{sysHealth.memory.unit}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-border">
                    <CardContent className="p-4 text-center">
                      <Cpu className="w-6 h-6 text-amber-400 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-1">المعالج</p>
                      <p className="text-lg font-black">{sysHealth.cpu.usage}%</p>
                      <p className="text-[10px] text-muted-foreground">{sysHealth.cpu.cores} أنوية</p>
                    </CardContent>
                  </Card>
                  <Card className="border-border">
                    <CardContent className="p-4 text-center">
                      <HardDrive className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground mb-1">التخزين</p>
                      <p className="text-lg font-black">{sysHealth.disk.used}/{sysHealth.disk.total}</p>
                      <p className="text-[10px] text-muted-foreground">{sysHealth.disk.unit}</p>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
            {/* Info */}
            {sysHealth && (
              <Card className="border-border">
                <CardContent className="p-4 grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground">الإصدار: </span><span className="font-bold">v{sysHealth.version}</span></div>
                  <div><span className="text-muted-foreground">Node.js: </span><span className="font-bold">{sysHealth.nodeVersion}</span></div>
                  <div><span className="text-muted-foreground">Uptime: </span><span className="font-bold">{Math.floor(stats?.systemHealth.uptime ?? 0 / 60)} دقيقة</span></div>
                  <div><span className="text-muted-foreground">بداية التشغيل: </span><span className="font-bold">{new Date(sysHealth.startedAt).toLocaleString("ar")}</span></div>
                </CardContent>
              </Card>
            )}
            {!sysHealth && <div className="text-center py-10 text-muted-foreground">جارٍ التحميل...</div>}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
