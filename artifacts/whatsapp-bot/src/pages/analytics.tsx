import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3, TrendingUp, TrendingDown, MessageSquare, Users,
  Clock, Zap, Globe, ArrowUpRight, Filter, Download,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, Legend,
} from "recharts";
import { useState } from "react";

const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

const msgData = [
  { date: "1 مايو", in: 120, out: 85, cmd: 34 },
  { date: "2 مايو", in: 145, out: 110, cmd: 52 },
  { date: "3 مايو", in: 98, out: 76, cmd: 28 },
  { date: "4 مايو", in: 167, out: 134, cmd: 61 },
  { date: "5 مايو", in: 203, out: 178, cmd: 89 },
  { date: "6 مايو", in: 178, out: 145, cmd: 73 },
  { date: "7 مايو", in: 234, out: 201, cmd: 98 },
  { date: "8 مايو", in: 189, out: 156, cmd: 67 },
  { date: "9 مايو", in: 156, out: 128, cmd: 54 },
  { date: "10 مايو", in: 278, out: 234, cmd: 112 },
  { date: "11 مايو", in: 312, out: 267, cmd: 134 },
  { date: "12 مايو", in: 289, out: 245, cmd: 117 },
  { date: "13 مايو", in: 198, out: 167, cmd: 78 },
  { date: "14 مايو", in: 345, out: 298, cmd: 143 },
];

const cmdPie = [
  { name: "ترفيه", value: 234 },
  { name: "معلومات", value: 189 },
  { name: "قرآن", value: 156 },
  { name: "مجموعة", value: 134 },
  { name: "تحفيز", value: 98 },
  { name: "أخرى", value: 201 },
];

const hourlyData = Array.from({ length: 24 }, (_, i) => ({
  h: `${i}:00`,
  msgs: Math.floor(Math.random() * 80 + 10),
}));

const topCmds = [
  { cmd: "😈نكتة", count: 892, pct: 95 },
  { cmd: "😈قرآن", count: 743, pct: 79 },
  { cmd: "😈تحفيز", count: 698, pct: 74 },
  { cmd: "😈معلومة", count: 612, pct: 65 },
  { cmd: "😈سؤال", count: 534, pct: 57 },
  { cmd: "😈حظك", count: 487, pct: 52 },
  { cmd: "😈طقس", count: 445, pct: 47 },
  { cmd: "😈صوره", count: 398, pct: 42 },
];

const retentionData = [
  { period: "اليوم 1", rate: 100 },
  { period: "اليوم 3", rate: 74 },
  { period: "اليوم 7", rate: 58 },
  { period: "اليوم 14", rate: 43 },
  { period: "اليوم 30", rate: 31 },
];

export default function AnalyticsPage() {
  const [range, setRange] = useState<"7" | "14" | "30">("14");

  const KPI = [
    { label: "إجمالي الرسائل", value: "47,832", change: "+18%", up: true, icon: MessageSquare, color: "text-blue-400 bg-blue-400/10" },
    { label: "معدل الاستجابة", value: "98.7%", change: "+0.4%", up: true, icon: Zap, color: "text-emerald-400 bg-emerald-400/10" },
    { label: "متوسط وقت الرد", value: "1.2ث", change: "-0.3ث", up: true, icon: Clock, color: "text-amber-400 bg-amber-400/10" },
    { label: "المستخدمون النشطون", value: "156", change: "+23", up: true, icon: Users, color: "text-purple-400 bg-purple-400/10" },
    { label: "الأوامر المُنفَّذة", value: "12,847", change: "+34%", up: true, icon: BarChart3, color: "text-rose-400 bg-rose-400/10" },
    { label: "معدل التحويل", value: "6.8%", change: "-0.2%", up: false, icon: TrendingUp, color: "text-cyan-400 bg-cyan-400/10" },
  ];

  return (
    <AppLayout>
      <div className="space-y-7" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-black">التحليلات المتقدمة</h1>
            <p className="text-sm text-muted-foreground">إحصائيات مفصّلة ومؤشرات الأداء</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-muted/50 rounded-lg p-0.5">
              {(["7", "14", "30"] as const).map(r => (
                <button key={r} onClick={() => setRange(r)} className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${range === r ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}>
                  {r} يوم
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="w-3.5 h-3.5" /> تصدير
            </Button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {KPI.map(k => {
            const Icon = k.icon;
            return (
              <Card key={k.label} className="border-border">
                <CardContent className="p-4">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${k.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <p className="text-xs text-muted-foreground mb-0.5">{k.label}</p>
                  <p className="text-xl font-black leading-tight">{k.value}</p>
                  <div className={`flex items-center gap-1 mt-1 text-xs font-semibold ${k.up ? "text-emerald-400" : "text-destructive"}`}>
                    {k.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {k.change}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Messages Chart */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">حجم الرسائل اليومي</CardTitle>
            <CardDescription>الرسائل الواردة والصادرة والأوامر</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={msgData.slice(-Number(range))}>
                <defs>
                  <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gOut" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} />
                <Tooltip contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="in" stroke="#3b82f6" fill="url(#gIn)" strokeWidth={2} name="واردة" />
                <Area type="monotone" dataKey="out" stroke="#22c55e" fill="url(#gOut)" strokeWidth={2} name="صادرة" />
                <Area type="monotone" dataKey="cmd" stroke="#f59e0b" fill="none" strokeWidth={1.5} strokeDasharray="4 2" name="أوامر" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Command Distribution */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">توزيع الأوامر</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={cmdPie} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                    {cmdPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Hourly Activity */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">النشاط على مدار اليوم</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={hourlyData} barSize={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="h" tick={{ fontSize: 9, fill: "#9ca3af" }} interval={3} />
                  <YAxis tick={{ fontSize: 9, fill: "#9ca3af" }} />
                  <Tooltip contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="msgs" fill="#22c55e" radius={[3, 3, 0, 0]} name="رسائل" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Top Commands */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">أكثر الأوامر استخداماً</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topCmds.map((c, i) => (
                <div key={c.cmd} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-5 text-left">{i + 1}</span>
                  <span className="text-sm font-mono font-bold flex-1">{c.cmd}</span>
                  <div className="flex-1 bg-muted/30 rounded-full h-1.5 overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${c.pct}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground w-12 text-left">{c.count.toLocaleString("ar")}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Retention */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">معدل الاحتفاظ بالمستخدمين</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={retentionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="period" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                  <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} unit="%" />
                  <Tooltip contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 8, fontSize: 12 }} />
                  <Line type="monotone" dataKey="rate" stroke="#8b5cf6" strokeWidth={2.5} dot={{ fill: "#8b5cf6", r: 4 }} name="معدل الاحتفاظ" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
