import { ReactNode, useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { useGetCurrentUser, useGetBotStatus } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Loader2, Menu, WifiOff, ChevronRight, Bell, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useTheme } from "@/lib/theme";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export function AppLayout({ children }: { children: ReactNode }) {
  const { data: userData, isLoading } = useGetCurrentUser();
  const { data: botStatus } = useGetBotStatus();
  const [location, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (!isLoading && !userData?.user && location !== "/") {
      setLocation("/");
    }
  }, [isLoading, userData, location, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!userData?.user) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — fixed on mobile, static on desktop */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-200 lg:static lg:transform-none ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Top bar */}
        <div className="h-14 border-b border-border flex items-center gap-3 px-4 bg-card shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-4 w-4" />
          </Button>
          <div className="flex-1" />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            title={theme === "dark" ? "الوضع المشرق" : "الوضع الداكن"}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          {botStatus && !botStatus.connected && location !== "/connection" && (
            <Link href="/connection">
              <div className="flex items-center gap-1.5 text-xs text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1.5 rounded-lg hover:bg-amber-500/20 transition-colors cursor-pointer">
                <WifiOff className="w-3 h-3" />
                <span className="font-medium">البوت غير متصل</span>
                <ChevronRight className="w-3 h-3" />
              </div>
            </Link>
          )}
          <Link href="/notifications">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground relative">
              <Bell className="h-4 w-4" />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
            </Button>
          </Link>
        </div>

        <div className="flex-1 overflow-auto p-5 md:p-7">
          <div className="max-w-6xl mx-auto">{children}</div>
        </div>
      </main>
    </div>
  );
}
