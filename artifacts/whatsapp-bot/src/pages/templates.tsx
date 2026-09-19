import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, Copy, FileText, Loader2, Search, Zap } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type Template = {
  id: number; userId: string; name: string; content: string;
  category: string; useCount: number; createdAt: string; updatedAt: string;
};

const CATEGORIES = [
  { value: "general", label: "عام", emoji: "📋", color: "bg-slate-400/10 text-slate-400 border-slate-400/20" },
  { value: "greeting", label: "تحية", emoji: "👋", color: "bg-blue-400/10 text-blue-400 border-blue-400/20" },
  { value: "support", label: "دعم", emoji: "🛟", color: "bg-emerald-400/10 text-emerald-400 border-emerald-400/20" },
  { value: "marketing", label: "تسويق", emoji: "📢", color: "bg-purple-400/10 text-purple-400 border-purple-400/20" },
  { value: "followup", label: "متابعة", emoji: "🔄", color: "bg-amber-400/10 text-amber-400 border-amber-400/20" },
  { value: "reminder", label: "تذكير", emoji: "⏰", color: "bg-rose-400/10 text-rose-400 border-rose-400/20" },
];

function getCat(cat: string) {
  return CATEGORIES.find(c => c.value === cat) ?? CATEGORIES[0];
}

export default function Templates() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [filterCat, setFilterCat] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading } = useQuery<{ templates: Template[] }>({
    queryKey: ["templates"],
    queryFn: () => fetch(`${BASE}/api/templates`).then(r => r.json()),
  });
  const templates = data?.templates ?? [];

  const createMut = useMutation({
    mutationFn: (body: object) => fetch(`${BASE}/api/templates`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["templates"] }); setIsAddOpen(false); resetForm(); toast({ title: "✅ تم إنشاء القالب" }); },
  });
  const updateMut = useMutation({
    mutationFn: ({ id, body }: { id: number; body: object }) => fetch(`${BASE}/api/templates/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["templates"] }); setEditingTemplate(null); toast({ title: "✅ تم تحديث القالب" }); },
  });
  const deleteMut = useMutation({
    mutationFn: (id: number) => fetch(`${BASE}/api/templates/${id}`, { method: "DELETE" }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["templates"] }); toast({ title: "تم حذف القالب" }); },
  });

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [form, setForm] = useState({ name: "", content: "", category: "general" });

  const resetForm = () => setForm({ name: "", content: "", category: "general" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.content.trim()) {
      toast({ title: "اكمل الحقول المطلوبة", variant: "destructive" }); return;
    }
    if (editingTemplate) updateMut.mutate({ id: editingTemplate.id, body: form });
    else createMut.mutate(form);
  };

  const openEdit = (t: Template) => { setEditingTemplate(t); setForm({ name: t.name, content: t.content, category: t.category }); };
  const closeEdit = () => { setEditingTemplate(null); resetForm(); };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "✅ تم نسخ القالب!" });
  };

  const filtered = templates.filter(t => {
    const matchesCat = filterCat === "all" || t.category === filterCat;
    const matchesSearch = !searchQuery || t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.content.includes(searchQuery);
    return matchesCat && matchesSearch;
  });

  const TemplateForm = ({ onClose }: { onClose: () => void }) => (
    <form onSubmit={handleSubmit} className="space-y-4" dir="rtl">
      <div className="space-y-1.5">
        <Label className="font-semibold">اسم القالب *</Label>
        <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="مثال: رسالة الترحيب" className="bg-background" />
      </div>
      <div className="space-y-1.5">
        <Label className="font-semibold">التصنيف</Label>
        <Select value={form.category} onValueChange={v => setForm(p => ({ ...p, category: v }))}>
          <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
          <SelectContent>
            {CATEGORIES.map(c => (
              <SelectItem key={c.value} value={c.value}>
                <span className="flex items-center gap-2">{c.emoji} {c.label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="font-semibold">نص القالب *</Label>
        <Textarea
          value={form.content}
          onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
          placeholder="اكتب نص رسالتك هنا... يمكنك استخدام أي تنسيق واتساب"
          rows={5}
          className="bg-background resize-none"
          dir="rtl"
        />
        <p className="text-xs text-muted-foreground text-left">{form.content.length} حرف</p>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>إلغاء</Button>
        <Button type="submit" disabled={createMut.isPending || updateMut.isPending} className="font-bold">
          {(createMut.isPending || updateMut.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {editingTemplate ? "تحديث القالب" : "إنشاء القالب"}
        </Button>
      </DialogFooter>
    </form>
  );

  return (
    <AppLayout>
      <div className="space-y-7 max-w-5xl" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight">قوالب الرسائل</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {templates.length} قالب جاهز للاستخدام
            </p>
          </div>
          <Dialog open={isAddOpen} onOpenChange={open => { setIsAddOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gap-2 font-bold shadow-lg shadow-primary/20">
                <Plus className="h-4 w-4" />
                قالب جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle className="text-xl font-black">قالب رسالة جديد</DialogTitle></DialogHeader>
              <TemplateForm onClose={() => { setIsAddOpen(false); resetForm(); }} />
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="بحث في القوالب..."
              className="pr-9 bg-background"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFilterCat("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                filterCat === "all"
                  ? "bg-primary/15 text-primary border-primary/30"
                  : "bg-card text-muted-foreground border-border hover:border-primary/20"
              }`}
            >
              الكل ({templates.length})
            </button>
            {CATEGORIES.map(c => {
              const count = templates.filter(t => t.category === c.value).length;
              if (count === 0) return null;
              return (
                <button
                  key={c.value}
                  onClick={() => setFilterCat(filterCat === c.value ? "all" : c.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                    filterCat === c.value
                      ? `${c.color} border-current`
                      : "bg-card text-muted-foreground border-border hover:border-primary/20"
                  }`}
                >
                  {c.emoji} {c.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Templates Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-5">
                <FileText className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <h3 className="font-black text-xl mb-2">
                {templates.length === 0 ? "لا توجد قوالب بعد" : "لا توجد نتائج"}
              </h3>
              <p className="text-muted-foreground text-sm mb-6">
                {templates.length === 0
                  ? "أنشئ قالبك الأول لتوفير الوقت عند إرسال الرسائل"
                  : "جرب تغيير مرشح البحث"}
              </p>
              {templates.length === 0 && (
                <Button className="gap-2 font-bold" onClick={() => setIsAddOpen(true)}>
                  <Plus className="h-4 w-4" />
                  أنشئ قالبك الأول
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {filtered.map(t => {
              const cat = getCat(t.category);
              return (
                <Card key={t.id} className="group border-border hover:border-primary/25 hover:shadow-lg transition-all duration-300 overflow-hidden">
                  <div className={`h-1 ${
                    t.category === "greeting" ? "bg-blue-400" :
                    t.category === "support" ? "bg-emerald-400" :
                    t.category === "marketing" ? "bg-purple-400" :
                    t.category === "followup" ? "bg-amber-400" :
                    t.category === "reminder" ? "bg-rose-400" :
                    "bg-slate-400"
                  }`} />
                  <CardHeader className="pb-2 pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${cat.color}`}>
                            {cat.emoji} {cat.label}
                          </span>
                          {t.useCount > 0 && (
                            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                              <Zap className="w-2.5 h-2.5 text-amber-400" />
                              {t.useCount}×
                            </span>
                          )}
                        </div>
                        <CardTitle className="text-base font-bold truncate">{t.name}</CardTitle>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <Button
                          variant="ghost" size="icon"
                          className="h-7 w-7 hover:bg-primary/10 hover:text-primary"
                          onClick={() => copyToClipboard(t.content)}
                          title="نسخ"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost" size="icon"
                          className="h-7 w-7 hover:bg-blue-400/10 hover:text-blue-400"
                          onClick={() => openEdit(t)}
                          title="تعديل"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost" size="icon"
                          className="h-7 w-7 hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => deleteMut.mutate(t.id)}
                          title="حذف"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="p-3 rounded-xl bg-muted/40 border border-border/50">
                      <p className="text-sm text-muted-foreground line-clamp-3 whitespace-pre-wrap leading-relaxed">{t.content}</p>
                    </div>
                    <div className="flex justify-end mt-3">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary/10 hover:text-primary"
                        onClick={() => copyToClipboard(t.content)}
                      >
                        <Copy className="h-3 w-3" />
                        نسخ القالب
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={!!editingTemplate} onOpenChange={open => { if (!open) closeEdit(); }}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle className="text-xl font-black">تعديل القالب</DialogTitle></DialogHeader>
            <TemplateForm onClose={closeEdit} />
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}
