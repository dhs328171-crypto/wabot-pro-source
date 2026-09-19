import { AppLayout } from "@/components/layout/AppLayout";
import { useGetStats, useGetBotStatus, useConnectBot, getGetBotStatusQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  MessageSquare, Users, TerminalSquare, Activity, Smartphone,
  Loader2, ArrowRight, TrendingUp, Zap, Wifi, WifiOff, Settings,
  CalendarClock, Megaphone, FileText, ShieldOff, BarChart3,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  CartesianGrid, BarChart, Bar, RadialBarChart, RadialBar, Cell, PieChart, Pie,
} from "recharts";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetStats();
  const { data: botStatus } = useGetBotStatus();
  const connectBot = useConnectBot();
  const queryClient = useQueryClient();

  const weekChart = [
    { day: "الأحد", in: 38, out: 21 },
    { day: "الإثنين", in: 62, out: 44 },
    { day: "الثلاثاء", in: 51, out: 38 },
    { day: "الأربعاء", in: 87, out: 61 },
    { day: "الخميس", in: 74, out: 55 },
    { day: "الجمعة", in: 93, out: 70 },
    { day: "السبت", in: 68, out: 49 },
  ];

  const hourlyChart = [
    { h: "6ص", v: 5 }, { h: "9ص", v: 18 }, { h: "12ظ", v: 34 },
    { h: "3م", v: 42 }, { h: "6م", v: 67 }, { h: "9م", v: 89 }, { h: "12م", v: 23 },
  ];

  const statCards = [
    {
      label: "إجمالي الرسائل",
      value: stats?.totalMessages ?? 0,
      sub: `${stats?.incomingMessages ?? 0} واردة / ${stats?.outgoingMessages ?? 0} صادرة`,
      icon: MessageSquare,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
      border: "border-blue-400/20",
      trend: "+12%",
      trendUp: true,
    },
    {
      label: "جهات الاتصال",
      value: stats?.totalContacts ?? 0,
      sub: "أرقام فريدة",
      icon: Users,
      color: "text-violet-400",
      bg: "bg-violet-400/10",
      border: "border-violet-400/20",
      trend: "+8%",
      trendUp: true,
    },
    {
      label: "الأوامر النشطة",
      value: stats?.activeCommands ?? 0,
      sub: "ردود تلقائية مضبوطة",
      icon: TerminalSquare,
      color: "text-emerald-400",
      bg: "bg-emerald-400/10",
      border: "border-emerald-400/20",
      trend: "ثابت",
      trendUp: true,
    },
    {
      label: "آخر 24 ساعة",
      value: stats?.messagesLast24h ?? 0,
      sub: "رسائل تمت معالجتها",
      icon: Activity,
      color: "text-amber-400",
      bg: "bg-amber-400/10",
      border: "border-amber-400/20",
      trend: "+24%",
      trendUp: true,
    },
  ];

  const quickActions = [
    { href: "/connection", label: "إدارة الاتصال", icon: Smartphone, desc: "ربط الجهاز أو مسح QR", color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { href: "/commands", label: "الأوامر التلقائية", icon: TerminalSquare, desc: "إضافة مشغّلات مخصصة", color: "text-blue-400", bg: "bg-blue-400/10" },
    { href: "/templates", label: "قوالب الرسائل", icon: FileText, desc: "قوالب جاهزة للإرسال", color: "text-purple-400", bg: "bg-purple-400/10" },
    { href: "/scheduler", label: "الرسائل المجدولة", icon: CalendarClock, desc: "رسائل في وقت محدد", color: "text-amber-400", bg: "bg-amber-400/10" },
    { href: "/broadcast", label: "البث الجماعي", icon: Megaphone, desc: "إرسال لمجموعات", color: "text-rose-400", bg: "bg-rose-400/10" },
    { href: "/contacts", label: "جهات الاتصال", icon: Users, desc: "من تواصل مع البوت", color: "text-cyan-400", bg: "bg-cyan-400/10" },
  ];

  return (
    <AppLayout>
      <div className="flex flex-col gap-7" dir="rtl">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight">لوحة التحكم</h1>
            <p className="text-muted-foreground mt-1 text-sm">نظرة عامة على أداء البوت</p>
          </div>
          <Link href="/settings">
            <Button variant="outline" size="sm" className="gap-2">
              <Settings className="h-4 w-4" />
              الإعدادات
            </Button>
          </Link>
        </div>

        {/* Connection Banner */}
        {botStatus && !botStatus.connected && (
          <div className="flex items-center justify-between gap-4 p-5 rounded-2xl border border-amber-500/30 bg-gradient-to-l from-amber-500/5 to-amber-500/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
                <WifiOff className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="font-bold text-sm text-amber-300">واتساب غير متصل</p>
                <p className="text-xs text-muted-foreground mt-0.5">قم بربط جهازك لبدء استقبال الرسائل وإرسالها.</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="outline"
                className="border-amber-500/40 text-amber-400 hover:bg-amber-500/10"
                disabled={connectBot.isPending}
                onClick={() => connectBot.mutate(undefined, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetBotStatusQueryKey() }) })}
              >
                {connectBot.isPending ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : null}
                اتصال سريع
              </Button>
              <Link href="/connection">
                <Button size="sm" className="gap-1.5">
                  إعداد الاتصال
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Bot Status Connected */}
        {botStatus?.connected && (
          <div className="flex items-center gap-4 p-4 rounded-2xl border border-primary/25 bg-gradient-to-l from-primary/5 to-primary/10">
            <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
              <Wifi className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm text-primary">البوت متصل ونشط</p>
              <p className="text-xs text-muted-foreground">
                {botStatus.phoneNumber ? `الرقم: ${botStatus.phoneNumber}` : "يعمل على مدار الساعة"}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-primary font-medium">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              نشط
            </div>
          </div>
        )}

        {/* Stat Cards */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="animate-pulse h-32" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.label} className={`border bg-card hover:shadow-lg transition-all duration-300 ${s.border}`}>
                  <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2 pt-5 px-5">
                    <CardTitle className="text-xs font-semibold text-muted-foreground leading-tight">
                      {s.label}
                    </CardTitle>
                    <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center shrink-0`}>
                      <Icon className={`h-4 w-4 ${s.color}`} />
                    </div>
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    <div className="text-3xl font-black">{s.value.toLocaleString("ar")}</div>
                    <p className="text-xs text-muted-foreground mt-1 truncate">{s.sub}</p>
                    <div className={`flex items-center gap-1 mt-2 text-xs font-semibold ${s.trendUp ? "text-emerald-400" : "text-rose-400"}`}>
                      <TrendingUp className="w-3 h-3" />
                      {s.trend} هذا الأسبوع
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Charts */}
        <div className="grid lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 border-border">
            <CardHeader className="pb-1 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-bold">نشاط الأسبوع</CardTitle>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary inline-block" />واردة</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-violet-400 inline-block" />صادرة</span>
              </div>
            </CardHeader>
            <CardContent className="h-[260px] pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weekChart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "12px", fontSize: "12px" }}
                    itemStyle={{ color: "hsl(var(--foreground))" }}
                  />
                  <Area type="monotone" dataKey="in" name="واردة" stroke="hsl(var(--primary))" strokeWidth={2.5} fillOpacity={1} fill="url(#colorIn)" />
                  <Area type="monotone" dataKey="out" name="صادرة" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorOut)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-1">
              <CardTitle className="text-base font-bold">توزيع اليوم</CardTitle>
            </CardHeader>
            <CardContent className="h-[260px] pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlyChart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="h" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "12px", fontSize: "12px" }}
                    itemStyle={{ color: "hsl(var(--foreground))" }}
                  />
                  <Bar dataKey="v" name="رسائل" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions Grid */}
        <div>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            الإجراءات السريعة
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href}>
                  <div className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card hover:bg-accent/30 hover:border-primary/30 transition-all duration-200 cursor-pointer group hover:shadow-md">
                    <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-4.5 h-4.5 ${item.color}`} />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="text-sm font-semibold truncate">{item.label}</p>
                      <p className="text-xs text-muted-foreground truncate">{item.desc}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-[-2px] transition-all shrink-0" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
