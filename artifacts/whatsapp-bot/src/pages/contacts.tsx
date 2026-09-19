import { AppLayout } from "@/components/layout/AppLayout";
import { useGetContacts } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, Loader2, Users, ArrowRight, MessageSquare, TrendingUp, Phone } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const LEVEL_COLORS = [
  { min: 0, max: 10, label: "مبتدئ", color: "bg-blue-400/20 text-blue-400" },
  { min: 10, max: 50, label: "عضو", color: "bg-emerald-400/20 text-emerald-400" },
  { min: 50, max: 100, label: "متقدم", color: "bg-amber-400/20 text-amber-400" },
  { min: 100, max: 500, label: "نشط", color: "bg-purple-400/20 text-purple-400" },
  { min: 500, max: Infinity, label: "أسطورة", color: "bg-rose-400/20 text-rose-400" },
];

function getLevel(count: number) {
  return LEVEL_COLORS.find(l => count >= l.min && count < l.max) ?? LEVEL_COLORS[0];
}

const avatarColors = [
  "from-blue-400/20 to-blue-600/20 text-blue-400",
  "from-violet-400/20 to-violet-600/20 text-violet-400",
  "from-emerald-400/20 to-emerald-600/20 text-emerald-400",
  "from-amber-400/20 to-amber-600/20 text-amber-400",
  "from-rose-400/20 to-rose-600/20 text-rose-400",
  "from-cyan-400/20 to-cyan-600/20 text-cyan-400",
];

export default function Contacts() {
  const { data, isLoading } = useGetContacts();
  const [searchQuery, setSearchQuery] = useState("");

  const contacts = data?.contacts || [];
  const filteredContacts = contacts
    .filter(c => c.phoneNumber.includes(searchQuery) || (c.name && c.name.toLowerCase().includes(searchQuery.toLowerCase())))
    .sort((a, b) => b.messageCount - a.messageCount);

  const totalMessages = contacts.reduce((s, c) => s + c.messageCount, 0);
  const topContact = contacts[0];

  return (
    <AppLayout>
      <div className="flex flex-col gap-7" dir="rtl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight">جهات الاتصال</h1>
            <p className="text-muted-foreground mt-1 text-sm">الأشخاص الذين تفاعلوا مع بوتك</p>
          </div>
        </div>

        {/* Summary Cards */}
        {!isLoading && contacts.length > 0 && (
          <div className="grid grid-cols-3 gap-4">
            <Card className="p-4 border-blue-400/20 bg-blue-400/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-400/15 flex items-center justify-center">
                  <Users className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-black">{contacts.length.toLocaleString("ar")}</p>
                  <p className="text-xs text-muted-foreground">إجمالي جهات الاتصال</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-emerald-400/20 bg-emerald-400/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-400/15 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-2xl font-black">{totalMessages.toLocaleString("ar")}</p>
                  <p className="text-xs text-muted-foreground">إجمالي الرسائل</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-purple-400/20 bg-purple-400/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-400/15 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm font-bold truncate">{topContact?.name || topContact?.phoneNumber || "—"}</p>
                  <p className="text-xs text-muted-foreground">الأكثر تفاعلاً</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        <Card className="border-border flex flex-col">
          {/* Search */}
          <div className="p-4 border-b border-border">
            <div className="relative max-w-md">
              <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="ابحث بالاسم أو الرقم..."
                className="pr-9 bg-background"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            {isLoading ? (
              <div className="flex justify-center p-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-16 text-center">
                <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-5">
                  <Users className="h-10 w-10 text-muted-foreground/40" />
                </div>
                <h3 className="text-xl font-black">لا توجد جهات اتصال</h3>
                <p className="text-muted-foreground mt-2 max-w-md text-sm">
                  {searchQuery ? "لا توجد نتائج مطابقة لبحثك." : "عندما يراسل أحدهم بوتك، سيظهر هنا تلقائياً."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {filteredContacts.map((contact, idx) => {
                  const level = getLevel(contact.messageCount);
                  const colorClass = avatarColors[idx % avatarColors.length];
                  const initials = contact.name
                    ? contact.name.substring(0, 2).toUpperCase()
                    : contact.phoneNumber.slice(-2);
                  const maxMessages = filteredContacts[0]?.messageCount || 1;
                  const progress = Math.round((contact.messageCount / maxMessages) * 100);

                  return (
                    <div key={contact.id} className="flex items-center gap-4 p-4 hover:bg-accent/30 transition-colors group">
                      {/* Rank */}
                      <div className="w-6 text-center text-xs font-bold text-muted-foreground/50 shrink-0">
                        {idx + 1}
                      </div>

                      {/* Avatar */}
                      <Avatar className="h-10 w-10 border border-border shrink-0">
                        <AvatarFallback className={`bg-gradient-to-br ${colorClass} font-bold text-sm`}>
                          {initials}
                        </AvatarFallback>
                      </Avatar>

                      {/* Info */}
                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm truncate">{contact.name || "جهة اتصال غير معروفة"}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${level.color}`}>
                            {level.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-3 h-3 text-muted-foreground shrink-0" />
                          <span className="text-xs text-muted-foreground font-mono">{contact.phoneNumber}</span>
                        </div>
                        {/* Progress bar */}
                        <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-l from-primary to-emerald-400 rounded-full transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Messages Count */}
                      <div className="text-center shrink-0 hidden sm:block">
                        <div className="text-lg font-black text-primary">{contact.messageCount.toLocaleString("ar")}</div>
                        <div className="text-[10px] text-muted-foreground">رسالة</div>
                      </div>

                      {/* Last Seen */}
                      <div className="text-center shrink-0 hidden md:block">
                        <div className="text-xs text-muted-foreground">
                          {contact.lastSeen ? format(new Date(contact.lastSeen), "d MMM", { locale: ar }) : "—"}
                        </div>
                        <div className="text-[10px] text-muted-foreground/60">آخر ظهور</div>
                      </div>

                      {/* Action */}
                      <Link href="/messages">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          راسله
                        </Button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
