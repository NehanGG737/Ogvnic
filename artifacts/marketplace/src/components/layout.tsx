import React from "react";
import { Link, useLocation } from "wouter";
import { removeToken } from "@/lib/auth";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Rocket, LayoutDashboard, Menu, X, Users, ShieldCheck, Megaphone, FileText, Banknote, BarChart3, Eye } from "lucide-react";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <div className="min-h-[100dvh] flex flex-col font-sans">
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img src="/ogvnic-logo.png" alt="OGVNIC" className="h-8 w-8 object-contain" />
            <span className="font-bold text-xl tracking-tight text-primary">OGVNIC</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Log in
            </Link>
            <Link href="/signup">
              <Button className="rounded-full font-bold px-6">Get Started</Button>
            </Link>
          </nav>
          
          <button 
            className="md:hidden p-2 -mr-2 text-foreground"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        
        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden border-b bg-background px-4 py-4 flex flex-col gap-4">
            <Link href="/login">
              <Button variant="outline" className="w-full justify-center">Log in</Button>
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
      
      <footer className="border-t bg-card py-12">
        <div className="container mx-auto px-4 md:px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 opacity-60">
            <img src="/ogvnic-logo.png" alt="OGVNIC" className="h-6 w-6 object-contain" />
            <span className="font-bold text-lg text-primary">OGVNIC</span>
          </div>
          <p className="text-sm text-muted-foreground text-center md:text-left">
            © {new Date().getFullYear()} OGVNIC. Powering India's creator economy.
          </p>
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
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold leading-none">{user.name}</span>
              <span className="text-xs text-muted-foreground capitalize">{user.role}</span>
            </div>
            
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20">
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
