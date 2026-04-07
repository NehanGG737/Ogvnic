import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { removeToken } from "@/lib/auth";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { customFetch } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { LogOut, Rocket, Menu, X, Users, ShieldCheck, Megaphone, FileText, Banknote, BarChart3, Eye, Bell, UserCog } from "lucide-react";

type Notification = {
  id: number;
  type: string;
  title: string | null;
  message: string;
  read: boolean;
  createdAt: string;
};

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["notifications"],
    queryFn: () => customFetch("/api/notifications"),
    refetchInterval: 30_000,
    staleTime: 15_000,
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const { mutate: markOne } = useMutation({
    mutationFn: (id: number) => customFetch(`/api/notifications/${id}/read`, { method: "PATCH" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const { mutate: markAll } = useMutation({
    mutationFn: () => customFetch("/api/notifications/read-all", { method: "PATCH" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="relative h-9 w-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        aria-label="Notifications"
      >
        <Bell className="h-4.5 w-4.5" style={{ width: "18px", height: "18px" }} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-4.5 min-w-[18px] rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center px-1 leading-none" style={{ height: "18px" }}>
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-80 rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <span className="font-bold text-sm">Notifications</span>
            {unreadCount > 0 && (
              <button
                onClick={() => markAll()}
                className="text-[11px] font-medium text-primary hover:text-primary/80 transition-colors"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-border/50">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                No notifications yet
              </div>
            ) : (
              notifications.map(n => (
                <div
                  key={n.id}
                  className={`px-4 py-3 flex items-start gap-3 hover:bg-accent/50 transition-colors ${!n.read ? "bg-primary/5" : ""}`}
                >
                  <div className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${!n.read ? "bg-primary" : "bg-transparent"}`} />
                  <div className="flex-1 min-w-0">
                    {n.title && (
                      <p className="text-xs font-semibold leading-snug">{n.title}</p>
                    )}
                    <p className={`text-[11px] leading-snug mt-0.5 ${n.title ? "text-muted-foreground" : "text-foreground text-xs"}`}>{n.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{formatRelativeTime(n.createdAt)}</p>
                  </div>
                  {!n.read && (
                    <button
                      onClick={(e) => { e.stopPropagation(); markOne(n.id); }}
                      className="text-[10px] text-primary hover:text-primary/80 shrink-0 mt-0.5"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function PublicLayout({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <div className="min-h-[100dvh] flex flex-col font-sans" style={dark ? { background: "#0a0613" } : undefined}>
      <header
        className={`sticky top-0 z-50 w-full backdrop-blur-md ${dark ? "" : "border-b bg-background/80"}`}
        style={dark ? { background: "rgba(10,6,19,0.85)", borderBottom: "1px solid rgba(255,255,255,0.07)" } : undefined}
      >
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img src="/ogvnic-logo.png" alt="OGVNIC" className="h-8 w-8 object-contain" />
            <span className={`font-bold text-xl tracking-tight ${dark ? "text-white" : "text-primary"}`}>OGVNIC</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/login" className={`text-sm font-medium transition-colors ${dark ? "text-white/50 hover:text-white" : "text-muted-foreground hover:text-foreground"}`}>
              Log in
            </Link>
            <Link href="/signup">
              {dark ? (
                <button className="neumorphic-button relative overflow-hidden rounded-full border border-white/10 bg-gradient-to-b from-white/10 to-white/5 px-5 py-2 text-sm font-semibold text-white transition-all duration-300 hover:border-[#9b87f5]/40 hover:shadow-[0_0_16px_rgba(155,135,245,0.3)]">
                  Get Started
                </button>
              ) : (
                <Button className="rounded-full font-bold px-6">Get Started</Button>
              )}
            </Link>
          </nav>
          
          <button 
            className={`md:hidden p-2 -mr-2 ${dark ? "text-white/70" : "text-foreground"}`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        
        {/* Mobile menu */}
        {isMenuOpen && (
          <div
            className="md:hidden px-4 py-4 flex flex-col gap-4"
            style={dark
              ? { background: "#0d0a1f", borderTop: "1px solid rgba(255,255,255,0.07)" }
              : { borderBottom: "1px solid var(--border)", background: "var(--background)" }}
          >
            <Link href="/login">
              <Button variant={dark ? "ghost" : "outline"} className={`w-full justify-center ${dark ? "text-white/70 hover:text-white hover:bg-white/8" : ""}`}>Log in</Button>
            </Link>
            <Link href="/signup">
              <Button className="w-full justify-center">Get Started</Button>
            </Link>
          </div>
        )}
      </header>
      
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      
      <footer
        className="py-10"
        style={dark
          ? { background: "#0a0613", borderTop: "1px solid rgba(255,255,255,0.07)" }
          : { borderTop: "1px solid var(--border)", background: "var(--card)" }}
      >
        <div className="container mx-auto px-4 md:px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className={`flex items-center gap-2 ${dark ? "opacity-50" : "opacity-60"}`}>
            <img src="/ogvnic-logo.png" alt="OGVNIC" className="h-6 w-6 object-contain" />
            <span className={`font-bold text-lg ${dark ? "text-white" : "text-primary"}`}>OGVNIC</span>
          </div>
          <div className="flex flex-col items-center md:items-end gap-1">
            <p className={`text-sm text-center md:text-right ${dark ? "text-white/30" : "text-muted-foreground"}`}>
              © {new Date().getFullYear()} OGVNIC. Powering India's creator economy.
            </p>
            <a
              href="mailto:support@ogvnic.com"
              className={`text-sm font-medium hover:underline ${dark ? "text-[#9b87f5]" : "text-primary"}`}
            >
              support@ogvnic.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useGetMe({ 
    query: { 
      queryKey: getGetMeQueryKey(),
      retry: false
    } 
  });

  const handleLogout = () => {
    removeToken();
    queryClient.clear();
    setLocation("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex flex-col">
        <header className="h-16 border-b flex items-center px-6">
          <Skeleton className="h-8 w-32" />
          <div className="ml-auto flex items-center gap-4">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-10 w-10 rounded-full" />
          </div>
        </header>
        <div className="flex-1 p-6 md:p-10">
          <div className="max-w-6xl mx-auto space-y-6">
            <Skeleton className="h-10 w-64" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Skeleton className="h-32 rounded-xl" />
              <Skeleton className="h-32 rounded-xl" />
              <Skeleton className="h-32 rounded-xl" />
            </div>
            <Skeleton className="h-96 rounded-xl mt-8" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    setTimeout(() => setLocation("/login"), 0);
    return null;
  }

  const userData = user as typeof user & { brandOnboardingCompleted?: boolean };
  if (userData.role === "brand" && userData.brandOnboardingCompleted === false) {
    setTimeout(() => setLocation("/onboarding/brand"), 0);
    return null;
  }

  const dashboardLink = user.role === "creator" ? "/dashboard/creator" : "/dashboard/brand";

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-card/80 backdrop-blur-md">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link href={dashboardLink} className="flex items-center gap-2">
            <img src="/ogvnic-logo.png" alt="OGVNIC" className="h-8 w-8 object-contain" />
            <span className="font-bold text-xl tracking-tight hidden sm:inline-block text-primary">OGVNIC</span>
          </Link>
          
          <div className="flex items-center gap-2">
            <NotificationBell />

            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold leading-none">{user.name}</span>
              <span className="text-xs text-muted-foreground capitalize">{user.role}</span>
            </div>
            
            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20 text-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            
            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-muted-foreground hover:text-destructive">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>
      
      <main className="flex-1 container mx-auto px-4 md:px-6 py-8 pb-20">
        {children}
      </main>
    </div>
  );
}

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/views", label: "View Management", icon: Eye },
  { href: "/admin/creators", label: "Creator Status", icon: UserCog },
  { href: "/admin/creator-verification", label: "Creator Verify", icon: ShieldCheck },
  { href: "/admin/brand-verification", label: "Brand Verify", icon: Rocket },
  { href: "/admin/campaign-approval", label: "Campaign Approval", icon: Megaphone },
  { href: "/admin/applications", label: "Applications", icon: FileText },
  { href: "/admin/payouts", label: "Payout Control", icon: Banknote },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useGetMe({
    query: { queryKey: getGetMeQueryKey(), retry: false },
  });

  const handleLogout = () => {
    removeToken();
    queryClient.clear();
    setLocation("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex">
        <div className="w-64 border-r bg-card hidden md:flex flex-col gap-2 p-4">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-10 rounded-lg" />)}
        </div>
        <div className="flex-1 p-8 space-y-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid grid-cols-3 gap-4">
            {[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    setTimeout(() => setLocation("/admin-secure"), 0);
    return null;
  }

  if (user.role !== "admin") {
    setTimeout(() => setLocation("/dashboard/creator"), 0);
    return null;
  }

  return (
    <div className="min-h-[100dvh] flex bg-background">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-card border-r flex flex-col transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
        <div className="h-16 flex items-center gap-2 px-5 border-b shrink-0">
          <img src="/ogvnic-logo.png" alt="OGVNIC" className="h-7 w-7 object-contain" />
          <span className="font-bold text-xl text-primary tracking-tight">OGVNIC</span>
          <span className="ml-auto text-xs font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">Admin</span>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
            const active = location === href || (href !== "/admin" && location.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20 shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground">Administrator</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="w-full gap-2 text-muted-foreground hover:text-destructive" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b bg-card/80 backdrop-blur-md flex items-center gap-4 px-4 md:px-6 md:hidden sticky top-0 z-20">
          <button className="p-2 -ml-2" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <img src="/ogvnic-logo.png" alt="OGVNIC" className="h-6 w-6 object-contain" />
          <span className="font-bold text-primary">OGVNIC Admin</span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-20">
          {children}
        </main>
      </div>
    </div>
  );
}
