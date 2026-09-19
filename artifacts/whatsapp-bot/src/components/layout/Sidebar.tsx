import { Link, useLocation } from "wouter";
import { useGetCurrentUser, useGetBotStatus } from "@workspace/api-client-react";
import {
  LayoutDashboard, MessageSquare, TerminalSquare, Users, CreditCard,
  LogOut, Smartphone, X, FileText, CalendarClock, Megaphone, Settings,
  ShieldOff, Wifi, WifiOff, ChevronRight, BarChart3, Bell, Webhook,
  Key, UsersRound, Shield, Zap,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SidebarProps {
  onClose?: () => void;
}

const NAV_SECTIONS = [
  {
    label: "الرئيسية",
    links: [
      { href: "/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
      { href: "/analytics", label: "التحليلات", icon: BarChart3 },
      { href: "/connection", label: "الاتصال", icon: Smartphone },
    ],
  },
  {
    label: "الرسائل",
    links: [
      { href: "/messages", label: "المحادثات", icon: MessageSquare },
      { href: "/templates", label: "القوالب", icon: FileText },
      { href: "/scheduler", label: "الجدولة", icon: CalendarClock },
      { href: "/broadcast", label: "البث الجماعي", icon: Megaphone },
    ],
  },
  {
    label: "البوت",
    links: [
      { href: "/commands", label: "الأوامر", icon: TerminalSquare },
      { href: "/contacts", label: "جهات الاتصال", icon: Users },
      { href: "/blocked", label: "المحظورون", icon: ShieldOff },
    ],
  },
  {
    label: "المطوّر",
    links: [
      { href: "/webhooks", label: "Webhooks", icon: Webhook },
      { href: "/api-keys", label: "مفاتيح API", icon: Key },
      { href: "/team", label: "الفريق", icon: UsersRound },
    ],
  },
  {
    label: "الحساب",
    links: [
      { href: "/notifications", label: "الإشعارات", icon: Bell },
      { href: "/settings", label: "الإعدادات", icon: Settings },
      { href: "/billing", label: "الفوترة", icon: CreditCard },
    ],
  },
];

export function Sidebar({ onClose }: SidebarProps) {
  const [location] = useLocation();
  const { data: userData } = useGetCurrentUser();
  const { data: botStatus } = useGetBotStatus();
  const user = userData?.user;

  return (
    <div className="flex flex-col h-full w-64 bg-sidebar border-l border-sidebar-border text-sidebar-foreground">
      {/* Logo */}
      <div className="p-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-emerald-400 flex items-center justify-center text-black font-black text-sm shadow-lg shadow-primary/30">
            W
          </div>
          <div>
            <span className="font-black text-base tracking-tight block leading-tight">WaBot Pro</span>
            <span className="text-[10px] text-muted-foreground">منصة أتمتة واتساب</span>
          </div>
        </div>
        {onClose && (
          <Button variant="ghost" size="icon" className="h-7 w-7 lg:hidden" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Bot Status */}
      <div className="px-4 pb-3">
        <div
          className={`flex items-center gap-2.5 text-xs font-semibold px-3 py-2.5 rounded-xl border transition-all ${
            botStatus?.connected
              ? "bg-primary/10 text-primary border-primary/25 shadow-sm shadow-primary/10"
              : "bg-muted/50 text-muted-foreground border-border/50"
          }`}
        >
          {botStatus?.connected
            ? <Wifi className="w-3.5 h-3.5 shrink-0" />
            : <WifiOff className="w-3.5 h-3.5 shrink-0" />
          }
          <div className="flex-1 overflow-hidden">
            <div className="truncate">
              {botStatus?.connected
                ? `متصل${botStatus.phoneNumber ? ` — ${botStatus.phoneNumber}` : ""}`
                : "غير متصل بواتساب"}
            </div>
          </div>
          <div className={`w-2 h-2 rounded-full shrink-0 ${botStatus?.connected ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 overflow-y-auto space-y-5 pb-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.links.map((link) => {
                const Icon = link.icon;
                const isActive = location === link.href || location.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                      isActive
                        ? "bg-gradient-to-l from-primary/15 to-primary/10 text-primary border border-primary/20 shadow-sm"
                        : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? "text-primary" : "group-hover:text-foreground"}`} />
                    <span className="flex-1">{link.label}</span>
                    {isActive && <ChevronRight className="w-3 h-3 text-primary/60" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {/* Admin Section — only shown to admins */}
        {user?.isAdmin && (
          <div>
            <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-purple-400/70">
              الإدارة
            </p>
            <div className="space-y-0.5">
              {[{ href: "/admin", label: "لوحة الأدمن", icon: Shield }].map(link => {
                const Icon = link.icon;
                const isActive = location === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                      isActive
                        ? "bg-gradient-to-l from-purple-500/15 to-purple-500/10 text-purple-400 border border-purple-500/20 shadow-sm"
                        : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-purple-400" : "group-hover:text-foreground"}`} />
                    <span className="flex-1">{link.label}</span>
                    <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-[9px] px-1.5 py-0">
                      أدمن
                    </Badge>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-sidebar-border">
        {user ? (
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-sidebar-accent/50 transition-colors group">
            <Avatar className="h-9 w-9 shrink-0 border-2 border-primary/20">
              <AvatarImage src={(user as { profileImageUrl?: string }).profileImageUrl ?? ""} />
              <AvatarFallback className="text-xs bg-gradient-to-br from-primary/20 to-emerald-400/20 text-primary font-bold">
                {(user as { firstName?: string }).firstName?.[0] ?? "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 overflow-hidden">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold truncate leading-tight">
                  {(user as { firstName?: string }).firstName} {(user as { lastName?: string }).lastName}
                </p>
                {user.isAdmin && <Zap className="w-3 h-3 text-purple-400 shrink-0" />}
              </div>
              <p className="text-xs text-muted-foreground truncate">{(user as { email?: string }).email}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 transition-all"
              onClick={() => (window.location.href = "/api/logout")}
              title="تسجيل الخروج"
            >
              <LogOut className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
