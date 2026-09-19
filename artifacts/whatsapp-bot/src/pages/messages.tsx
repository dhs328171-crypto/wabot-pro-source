import { AppLayout } from "@/components/layout/AppLayout";
import { useGetMessages, useSendMessage, getGetMessagesQueryKey } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Send, Search, Loader2, MessageSquare, Phone, MoreVertical, Check, CheckCheck } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const avatarGradients = [
  "from-blue-500 to-blue-700",
  "from-violet-500 to-violet-700",
  "from-emerald-500 to-emerald-700",
  "from-amber-500 to-amber-700",
  "from-rose-500 to-rose-700",
  "from-cyan-500 to-cyan-700",
];

function hashIndex(str: string, max: number) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % max;
  return h;
}

export default function Messages() {
  const { data, isLoading } = useGetMessages();
  const sendMessage = useSendMessage();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages = data?.messages || [];

  const conversations = messages.reduce((acc, msg) => {
    if (!acc[msg.phoneNumber]) {
      acc[msg.phoneNumber] = {
        phoneNumber: msg.phoneNumber,
        contactName: msg.contactName || msg.phoneNumber,
        messages: [] as typeof messages,
        lastMessage: msg,
        unread: 0,
      };
    }
    acc[msg.phoneNumber].messages.push(msg);
    if (new Date(msg.timestamp) > new Date(acc[msg.phoneNumber].lastMessage.timestamp)) {
      acc[msg.phoneNumber].lastMessage = msg;
    }
    return acc;
  }, {} as Record<string, { phoneNumber: string; contactName: string; messages: typeof messages; lastMessage: (typeof messages)[0]; unread: number }>);

  const conversationList = Object.values(conversations)
    .sort((a, b) => new Date(b.lastMessage.timestamp).getTime() - new Date(a.lastMessage.timestamp).getTime())
    .filter(c => c.contactName.toLowerCase().includes(searchQuery.toLowerCase()) || c.phoneNumber.includes(searchQuery));

  const activeConversation = selectedContact ? conversations[selectedContact] : null;
  const activeMessages = activeConversation?.messages.slice().sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()) || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedContact) return;
    sendMessage.mutate(
      { data: { phoneNumber: selectedContact, message: messageInput } },
      {
        onSuccess: () => { setMessageInput(""); queryClient.invalidateQueries({ queryKey: getGetMessagesQueryKey() }); },
        onError: () => { toast({ title: "خطأ", description: "فشل في إرسال الرسالة", variant: "destructive" }); },
      }
    );
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-5rem)]" dir="rtl">
        <div className="mb-5 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-3xl font-black tracking-tight">المحادثات</h1>
            <p className="text-muted-foreground mt-1 text-sm">إدارة محادثات واتساب</p>
          </div>
          {conversationList.length > 0 && (
            <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20">
              {conversationList.length} محادثة
            </div>
          )}
        </div>

        <Card className="flex-1 flex overflow-hidden border-border min-h-0 shadow-lg">
          {/* Contact List */}
          <div className="w-72 border-l border-border flex flex-col bg-card/50 shrink-0">
            <div className="p-3 border-b border-border">
              <div className="relative">
                <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="بحث..."
                  className="pr-9 bg-background h-9 text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <ScrollArea className="flex-1">
              {isLoading ? (
                <div className="flex justify-center p-10">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : conversationList.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm">
                  {searchQuery ? "لا توجد نتائج" : "لا توجد محادثات بعد"}
                </div>
              ) : (
                <div className="divide-y divide-border/50">
                  {conversationList.map((conv) => {
                    const isActive = selectedContact === conv.phoneNumber;
                    const gradIdx = hashIndex(conv.phoneNumber, avatarGradients.length);
                    const grad = avatarGradients[gradIdx];
                    return (
                      <button
                        key={conv.phoneNumber}
                        onClick={() => setSelectedContact(conv.phoneNumber)}
                        className={`w-full p-3.5 flex items-start gap-3 hover:bg-accent/40 transition-all text-right ${
                          isActive ? "bg-primary/8 border-r-2 border-primary" : ""
                        }`}
                      >
                        <Avatar className="h-10 w-10 shrink-0">
                          <AvatarFallback className={`bg-gradient-to-br ${grad} text-white text-xs font-bold`}>
                            {conv.contactName.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 overflow-hidden text-right">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <h4 className={`font-semibold text-sm truncate pr-2 ${isActive ? "text-primary" : "text-foreground"}`}>
                              {conv.contactName}
                            </h4>
                            <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                              {format(new Date(conv.lastMessage.timestamp), "d MMM", { locale: ar })}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground truncate">
                            {conv.lastMessage.direction === "outgoing" ? "أنت: " : ""}
                            {conv.lastMessage.content}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col relative min-w-0">
            {selectedContact && activeConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-border bg-card flex items-center gap-3 shrink-0">
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarFallback className={`bg-gradient-to-br ${avatarGradients[hashIndex(selectedContact, avatarGradients.length)]} text-white text-xs font-bold`}>
                      {activeConversation.contactName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-bold text-sm">{activeConversation.contactName}</h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Phone className="w-3 h-3" />
                      <span className="font-mono">{activeConversation.phoneNumber}</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>

                {/* Messages */}
                <ScrollArea className="flex-1 p-4 bg-background/40">
                  <div className="space-y-2">
                    {activeMessages.map((msg, i) => {
                      const isOut = msg.direction === "outgoing";
                      const prevMsg = activeMessages[i - 1];
                      const showDate = !prevMsg ||
                        format(new Date(msg.timestamp), "yyyy-MM-dd") !== format(new Date(prevMsg.timestamp), "yyyy-MM-dd");
                      return (
                        <div key={msg.id}>
                          {showDate && (
                            <div className="flex justify-center my-4">
                              <span className="px-3 py-1 rounded-full bg-muted text-xs text-muted-foreground font-medium">
                                {format(new Date(msg.timestamp), "EEEE، d MMMM", { locale: ar })}
                              </span>
                            </div>
                          )}
                          <div className={`flex ${isOut ? "justify-start" : "justify-end"}`}>
                            <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm ${
                              isOut
                                ? "bg-primary text-primary-foreground rounded-tl-sm"
                                : "bg-card border border-border rounded-tr-sm"
                            }`}>
                              <p className="text-sm leading-relaxed">{msg.content}</p>
                              <div className={`flex items-center justify-end gap-1 mt-1 ${isOut ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                                <span className="text-[10px]">{format(new Date(msg.timestamp), "h:mm a", { locale: ar })}</span>
                                {isOut && <CheckCheck className="w-3 h-3" />}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                {/* Message Input */}
                <div className="p-3 border-t border-border bg-card shrink-0">
                  <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <Input
                      placeholder="اكتب رسالتك هنا..."
                      className="flex-1 bg-background text-right"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      disabled={sendMessage.isPending}
                      dir="rtl"
                    />
                    <Button
                      type="submit"
                      size="icon"
                      className="h-10 w-10 shrink-0 shadow-lg shadow-primary/20"
                      disabled={!messageInput.trim() || sendMessage.isPending}
                    >
                      {sendMessage.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 rotate-180" />}
                    </Button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-5">
                  <MessageSquare className="h-10 w-10 opacity-30" />
                </div>
                <h3 className="font-bold text-lg mb-2">اختر محادثة</h3>
                <p className="text-sm text-muted-foreground max-w-xs">
                  اختر محادثة من القائمة على اليمين لعرضها وإرسال رسائل
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
