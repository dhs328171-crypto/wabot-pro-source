import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Send, Users, UserPlus, Megaphone, Loader2, Radio, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type BroadcastList = { id: number; userId: string; name: string; description: string | null; memberCount: number; createdAt: string; };
type BroadcastMember = { id: number; listId: number; phoneNumber: string; name: string | null; createdAt: string; };

const listColors = [
  "from-blue-500 to-blue-700",
  "from-violet-500 to-violet-700",
  "from-emerald-500 to-emerald-700",
  "from-amber-500 to-amber-700",
  "from-rose-500 to-rose-700",
  "from-cyan-500 to-cyan-700",
];

export default function Broadcast() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [selectedList, setSelectedList] = useState<BroadcastList | null>(null);
  const [isCreateListOpen, setIsCreateListOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isSendOpen, setIsSendOpen] = useState(false);
  const [listForm, setListForm] = useState({ name: "", description: "" });
  const [memberForm, setMemberForm] = useState({ phoneNumber: "", name: "" });
  const [message, setMessage] = useState("");

  const { data: listsData, isLoading } = useQuery<{ lists: BroadcastList[] }>({
    queryKey: ["broadcast-lists"],
    queryFn: () => fetch(`${BASE}/api/broadcast/lists`).then(r => r.json()),
  });
  const lists = listsData?.lists ?? [];

  const { data: membersData } = useQuery<{ members: BroadcastMember[] }>({
    queryKey: ["broadcast-members", selectedList?.id],
    queryFn: () => fetch(`${BASE}/api/broadcast/lists/${selectedList!.id}/members`).then(r => r.json()),
    enabled: !!selectedList,
  });
  const members = membersData?.members ?? [];

  const createListMut = useMutation({
    mutationFn: (body: object) => fetch(`${BASE}/api/broadcast/lists`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["broadcast-lists"] }); setIsCreateListOpen(false); setListForm({ name: "", description: "" }); toast({ title: "✅ تم إنشاء القائمة" }); },
  });
  const deleteListMut = useMutation({
    mutationFn: (id: number) => fetch(`${BASE}/api/broadcast/lists/${id}`, { method: "DELETE" }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["broadcast-lists"] }); setSelectedList(null); toast({ title: "تم حذف القائمة" }); },
  });
  const addMemberMut = useMutation({
    mutationFn: (body: object) => fetch(`${BASE}/api/broadcast/lists/${selectedList!.id}/members`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["broadcast-members", selectedList?.id] }); qc.invalidateQueries({ queryKey: ["broadcast-lists"] }); setIsAddMemberOpen(false); setMemberForm({ phoneNumber: "", name: "" }); toast({ title: "✅ تم إضافة العضو" }); },
  });
  const removeMemberMut = useMutation({
    mutationFn: ({ listId, memberId }: { listId: number; memberId: number }) => fetch(`${BASE}/api/broadcast/lists/${listId}/members/${memberId}`, { method: "DELETE" }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["broadcast-members", selectedList?.id] }); qc.invalidateQueries({ queryKey: ["broadcast-lists"] }); toast({ title: "تم إزالة العضو" }); },
  });
  const sendMut = useMutation({
    mutationFn: (body: object) => fetch(`${BASE}/api/broadcast/lists/${selectedList!.id}/send`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json()),
    onSuccess: (data) => { setIsSendOpen(false); setMessage(""); toast({ title: `📢 تم الإرسال: ${data.sent ?? 0} نجحت، ${data.failed ?? 0} فشلت` }); },
  });

  return (
    <AppLayout>
      <div className="space-y-7 max-w-5xl" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight">البث الجماعي</h1>
            <p className="text-muted-foreground text-sm mt-1">أرسل رسائل لمجموعات من جهات الاتصال دفعة واحدة</p>
          </div>
          <Dialog open={isCreateListOpen} onOpenChange={setIsCreateListOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 font-bold shadow-lg shadow-primary/20">
                <Plus className="h-4 w-4" />
                قائمة بث جديدة
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="text-xl font-black">قائمة بث جديدة</DialogTitle></DialogHeader>
              <form onSubmit={e => { e.preventDefault(); createListMut.mutate(listForm); }} className="space-y-4" dir="rtl">
                <div className="space-y-1.5">
                  <Label className="font-semibold">اسم القائمة *</Label>
                  <Input value={listForm.name} onChange={e => setListForm(p => ({ ...p, name: e.target.value }))} placeholder="مثال: العملاء المميزون" className="bg-background" />
                </div>
                <div className="space-y-1.5">
                  <Label className="font-semibold">الوصف <span className="text-muted-foreground font-normal">(اختياري)</span></Label>
                  <Input value={listForm.description} onChange={e => setListForm(p => ({ ...p, description: e.target.value }))} placeholder="وصف مختصر للقائمة..." className="bg-background" />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsCreateListOpen(false)}>إلغاء</Button>
                  <Button type="submit" disabled={createListMut.isPending} className="font-bold">
                    {createListMut.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    إنشاء القائمة
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Lists Panel */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                القوائم ({lists.length})
              </h2>
            </div>
            {isLoading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : lists.length === 0 ? (
              <Card className="border-dashed border-2">
                <CardContent className="py-12 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                    <Megaphone className="h-7 w-7 text-muted-foreground/40" />
                  </div>
                  <p className="font-bold mb-1">لا توجد قوائم بعد</p>
                  <p className="text-xs text-muted-foreground mb-4">أنشئ أول قائمة بث لإرسال رسائل جماعية</p>
                  <Button size="sm" className="gap-2" onClick={() => setIsCreateListOpen(true)}>
                    <Plus className="h-3.5 w-3.5" />
                    إنشاء قائمة
                  </Button>
                </CardContent>
              </Card>
            ) : (
              lists.map((l, i) => {
                const isSelected = selectedList?.id === l.id;
                const colorGrad = listColors[i % listColors.length];
                return (
                  <div
                    key={l.id}
                    className={`rounded-xl border cursor-pointer transition-all duration-200 overflow-hidden hover:shadow-md group ${
                      isSelected ? "border-primary shadow-lg shadow-primary/10" : "border-border hover:border-primary/30"
                    }`}
                    onClick={() => setSelectedList(l)}
                  >
                    <div className={`h-1 bg-gradient-to-l ${colorGrad}`} />
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${colorGrad} flex items-center justify-center shrink-0`}>
                            <Radio className="h-4 w-4 text-white" />
                          </div>
                          <div className="overflow-hidden">
                            <p className={`font-bold text-sm truncate ${isSelected ? "text-primary" : ""}`}>{l.name}</p>
                            {l.description && <p className="text-xs text-muted-foreground truncate">{l.description}</p>}
                          </div>
                        </div>
                        <Button
                          variant="ghost" size="icon"
                          className="h-7 w-7 text-destructive opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                          onClick={e => { e.stopPropagation(); deleteListMut.mutate(l.id); }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Users className="h-3 w-3" />
                          <span>{l.memberCount} عضو</span>
                        </div>
                        {isSelected && <ChevronRight className="h-3.5 w-3.5 text-primary" />}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Members Panel */}
          <div className="lg:col-span-3">
            {!selectedList ? (
              <Card className="h-full flex items-center justify-center min-h-[300px] border-dashed border-2">
                <CardContent className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                    <Users className="h-8 w-8 text-muted-foreground/40" />
                  </div>
                  <h3 className="font-bold mb-1">اختر قائمة</h3>
                  <p className="text-sm text-muted-foreground">اختر قائمة من اليسار لعرض وإدارة أعضائها</p>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-border overflow-hidden">
                <div className="h-1 bg-gradient-to-l from-primary to-emerald-400" />
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-bold flex items-center gap-2">
                        <Megaphone className="h-4 w-4 text-primary" />
                        {selectedList.name}
                        <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                          {members.length} عضو
                        </span>
                      </CardTitle>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline" size="sm"
                        className="gap-1.5 h-8 text-xs"
                        onClick={() => setIsAddMemberOpen(true)}
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        إضافة
                      </Button>
                      <Button
                        size="sm"
                        className="gap-1.5 h-8 text-xs font-bold shadow-md shadow-primary/20"
                        onClick={() => setIsSendOpen(true)}
                        disabled={members.length === 0}
                      >
                        <Send className="h-3.5 w-3.5" />
                        إرسال للكل
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {members.length === 0 ? (
                    <div className="text-center py-10 border border-dashed border-border rounded-xl">
                      <p className="text-muted-foreground text-sm mb-3">لا يوجد أعضاء في هذه القائمة</p>
                      <Button size="sm" variant="outline" className="gap-2" onClick={() => setIsAddMemberOpen(true)}>
                        <UserPlus className="h-3.5 w-3.5" />
                        أضف أول عضو
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {members.map(m => (
                        <div key={m.id} className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-accent/30 transition-colors group">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                                {(m.name || m.phoneNumber).substring(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-semibold">{m.name || m.phoneNumber}</p>
                              {m.name && <p className="text-xs text-muted-foreground font-mono">{m.phoneNumber}</p>}
                            </div>
                          </div>
                          <Button
                            variant="ghost" size="icon"
                            className="h-7 w-7 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => removeMemberMut.mutate({ listId: selectedList.id, memberId: m.id })}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Add Member Dialog */}
        <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle className="text-xl font-black">إضافة عضو</DialogTitle></DialogHeader>
            <form onSubmit={e => { e.preventDefault(); addMemberMut.mutate(memberForm); }} className="space-y-4" dir="rtl">
              <div className="space-y-1.5">
                <Label className="font-semibold">رقم الهاتف *</Label>
                <Input value={memberForm.phoneNumber} onChange={e => setMemberForm(p => ({ ...p, phoneNumber: e.target.value }))} placeholder="966xxxxxxxxx" className="bg-background font-mono" dir="ltr" />
              </div>
              <div className="space-y-1.5">
                <Label className="font-semibold">الاسم <span className="text-muted-foreground font-normal">(اختياري)</span></Label>
                <Input value={memberForm.name} onChange={e => setMemberForm(p => ({ ...p, name: e.target.value }))} placeholder="اسم جهة الاتصال" className="bg-background" />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsAddMemberOpen(false)}>إلغاء</Button>
                <Button type="submit" disabled={addMemberMut.isPending} className="font-bold">
                  {addMemberMut.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  إضافة العضو
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Send Dialog */}
        <Dialog open={isSendOpen} onOpenChange={setIsSendOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-xl font-black">
                إرسال بث إلى "{selectedList?.name}"
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4" dir="rtl">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
                <Users className="h-4 w-4 text-primary shrink-0" />
                <p className="text-sm">سيتم الإرسال لـ <strong className="text-primary">{members.length}</strong> جهة اتصال</p>
              </div>
              <div className="space-y-1.5">
                <Label className="font-semibold">نص الرسالة *</Label>
                <Textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="اكتب رسالتك هنا..."
                  rows={5}
                  className="bg-background resize-none"
                  dir="rtl"
                />
                <p className="text-xs text-muted-foreground text-left">{message.length} حرف</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsSendOpen(false)}>إلغاء</Button>
              <Button
                onClick={() => sendMut.mutate({ message })}
                disabled={!message.trim() || sendMut.isPending}
                className="gap-2 font-bold"
              >
                {sendMut.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                إرسال للجميع
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}
