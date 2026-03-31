import React from "react";
import { Link, useLocation } from "wouter";
import { removeToken } from "@/lib/auth";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Rocket, LayoutDashboard, Menu, X } from "lucide-react";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <div className="min-h-[100dvh] flex flex-col font-sans">
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-primary">
            <Rocket className="h-6 w-6" />
            <span className="font-bold text-xl tracking-tight">Kriya</span>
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
          <div className="flex items-center gap-2 text-primary opacity-50">
            <Rocket className="h-5 w-5" />
            <span className="font-bold text-lg">Kriya</span>
          </div>
          <p className="text-sm text-muted-foreground text-center md:text-left">
            © {new Date().getFullYear()} Kriya Marketplace. Powering India's creator economy.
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
    // Render nothing while redirecting
    setTimeout(() => setLocation("/login"), 0);
    return null;
  }

  const dashboardLink = user.role === "creator" ? "/dashboard/creator" : "/dashboard/brand";

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-card/80 backdrop-blur-md">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link href={dashboardLink} className="flex items-center gap-2 text-primary">
            <Rocket className="h-6 w-6" />
            <span className="font-bold text-xl tracking-tight hidden sm:inline-block">Kriya</span>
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
