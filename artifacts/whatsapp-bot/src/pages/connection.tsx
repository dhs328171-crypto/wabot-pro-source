import { AppLayout } from "@/components/layout/AppLayout";
import { useGetBotStatus, useConnectBot, useDisconnectBot, useGetBotQr } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QRCodeSVG } from "qrcode.react";
import {
  Smartphone, RefreshCw, Unplug, CheckCircle2, Loader2, AlertCircle,
  Wifi, WifiOff, Shield, Clock, Info, Phone,
} from "lucide-react";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetBotStatusQueryKey, getGetBotQrQueryKey } from "@workspace/api-client-react";

const STEPS = [
  { n: 1, text: "افتح واتساب على هاتفك" },
  { n: 2, text: 'اذهب إلى الإعدادات ← الأجهزة المرتبطة' },
  { n: 3, text: 'انقر على "ربط جهاز"' },
  { n: 4, text: "وجّه الكاميرا نحو رمز QR أدناه" },
];

export default function Connection() {
  const { data: status, isLoading } = useGetBotStatus();
  const { data: qrData } = useGetBotQr({ query: { enabled: status?.state === "qr_pending", queryKey: getGetBotQrQueryKey() } });
  const connectBot = useConnectBot();
  const disconnectBot = useDisconnectBot();
  const queryClient = useQueryClient();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (status?.state === "qr_pending" || status?.state === "connecting") {
      interval = setInterval(() => {
        queryClient.invalidateQueries({ queryKey: getGetBotStatusQueryKey() });
        if (status?.state === "qr_pending") {
          queryClient.invalidateQueries({ queryKey: getGetBotQrQueryKey() });
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [status?.state, queryClient]);

  const handleConnect = () => {
    connectBot.mutate(undefined, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetBotStatusQueryKey() }) });
  };

  const handleDisconnect = () => {
    disconnectBot.mutate(undefined, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetBotStatusQueryKey() }) });
  };

  return (
    <AppLayout>
      <div className="flex flex-col gap-8 max-w-4xl mx-auto" dir="rtl">
        <div>
          <h1 className="text-3xl font-black tracking-tight">الاتصال بواتساب</h1>
          <p className="text-muted-foreground mt-2">اربط رقم واتساب الخاص بك بمنصة WaBot Pro لتفعيل الأتمتة.</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Main Connection Card */}
          <Card className="lg:col-span-3 border-border shadow-xl overflow-hidden">
            <div className={`h-1.5 w-full ${status?.connected ? "bg-gradient-to-l from-primary to-emerald-400" : "bg-muted"}`} />
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-black">حالة الاتصال</CardTitle>
                  <CardDescription className="mt-1">إدارة ربط جهازك بالمنصة</CardDescription>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold ${
                  status?.connected ? "bg-primary/10 text-primary border-primary/25" :
                  status?.state === "connecting" ? "bg-blue-400/10 text-blue-400 border-blue-400/25" :
                  status?.state === "qr_pending" ? "bg-amber-400/10 text-amber-400 border-amber-400/25" :
                  "bg-muted text-muted-foreground border-border"
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    status?.connected ? "bg-primary animate-pulse" :
                    status?.state === "connecting" || status?.state === "qr_pending" ? "bg-amber-400 animate-pulse" :
                    "bg-muted-foreground/50"
                  }`} />
                  {status?.connected ? "متصل" : status?.state === "connecting" ? "يتصل..." : status?.state === "qr_pending" ? "في انتظار المسح" : "غير متصل"}
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col items-center justify-center py-10 min-h-[320px]">
              {isLoading ? (
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="w-10 h-10 animate-spin text-primary" />
                  <p className="text-muted-foreground text-sm">جاري التحقق من الحالة...</p>
                </div>
              ) : status?.connected ? (
                <div className="flex flex-col items-center text-center space-y-5">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-emerald-400/20 flex items-center justify-center">
                      <CheckCircle2 className="w-12 h-12 text-primary" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center border-2 border-background">
                      <Wifi className="w-3.5 h-3.5 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-foreground">الجهاز متصل!</h3>
                    <p className="text-muted-foreground mt-1 text-sm">البوت يعمل ويعالج الرسائل الآن.</p>
                  </div>
                  {status.phoneNumber && (
                    <div className="flex items-center gap-2 px-5 py-3 bg-card border border-border rounded-xl">
                      <Phone className="w-4 h-4 text-primary" />
                      <span className="font-bold font-mono">{status.phoneNumber}</span>
                    </div>
                  )}
                </div>
              ) : status?.state === "qr_pending" ? (
                <div className="flex flex-col items-center text-center space-y-6">
                  <div>
                    <h3 className="text-xl font-black text-foreground">امسح رمز QR</h3>
                    <p className="text-muted-foreground mt-1 max-w-xs text-sm">
                      افتح واتساب، اذهب للأجهزة المرتبطة، وامسح هذا الرمز.
                    </p>
                  </div>
                  <div className="relative">
                    <div className="p-4 bg-white rounded-2xl shadow-2xl shadow-black/20">
                      {(qrData?.qr || status.qr) ? (
                        <QRCodeSVG value={qrData?.qr || status.qr || ""} size={220} level="M" />
                      ) : (
                        <div className="w-[220px] h-[220px] flex items-center justify-center bg-gray-50">
                          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center animate-pulse">
                      <Clock className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">ينتهي الرمز خلال 60 ثانية — يتجدد تلقائياً</p>
                </div>
              ) : status?.state === "connecting" ? (
                <div className="flex flex-col items-center text-center space-y-5">
                  <div className="w-24 h-24 rounded-full bg-blue-400/10 flex items-center justify-center">
                    <RefreshCw className="w-12 h-12 text-blue-400 animate-spin" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-foreground">جارٍ الاتصال...</h3>
                    <p className="text-muted-foreground mt-1 text-sm">نُنشئ اتصالاً آمناً مع واتساب.</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center space-y-5">
                  <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center">
                    <WifiOff className="w-12 h-12 text-muted-foreground/60" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-foreground">غير متصل</h3>
                    <p className="text-muted-foreground mt-1 text-sm">ابدأ عملية الاتصال لربط جهازك.</p>
                  </div>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex justify-between items-center bg-muted/30 border-t border-border px-6 py-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>ابقِ هاتفك متصلاً بالإنترنت</span>
              </div>
              {status?.connected ? (
                <Button variant="destructive" size="sm" onClick={handleDisconnect} disabled={disconnectBot.isPending}>
                  {disconnectBot.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Unplug className="w-4 h-4 mr-2" />}
                  قطع الاتصال
                </Button>
              ) : status?.state === "disconnected" ? (
                <Button size="sm" onClick={handleConnect} disabled={connectBot.isPending}>
                  {connectBot.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Smartphone className="w-4 h-4 mr-2" />}
                  ربط الجهاز
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={handleDisconnect} disabled={disconnectBot.isPending}>
                  إلغاء
                </Button>
              )}
            </CardFooter>
          </Card>

          {/* Side Info */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            {/* Steps Card */}
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Info className="w-4 h-4 text-primary" />
                  خطوات الاتصال
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {STEPS.map((step) => (
                  <div key={step.n} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-black shrink-0">
                      {step.n}
                    </div>
                    <p className="text-sm text-muted-foreground leading-snug">{step.text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Security Card */}
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="pt-5">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                    <Shield className="w-4.5 h-4.5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm mb-1">اتصالك آمن 100%</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      نستخدم بروتوكول واتساب الرسمي عبر مكتبة Baileys.
                      بياناتك محفوظة ومشفرة ولا يتم مشاركتها مع أي طرف ثالث.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
