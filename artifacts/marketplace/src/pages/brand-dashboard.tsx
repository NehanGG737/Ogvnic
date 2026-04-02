import { useRef, useState } from "react";
import { useGetBrandDashboard, getGetBrandDashboardQueryKey } from "@workspace/api-client-react";
import { customFetch } from "@workspace/api-client-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Eye, 
  IndianRupee, 
  Users, 
  Megaphone, 
  ArrowUpRight,
  PlusCircle,
  Activity,
  LayoutList,
  Camera,
  BadgeCheck,
  Pencil,
  Check,
  X,
  FileText,
} from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

function BrandIdentityCard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");

  const { data: profile } = useQuery<{ companyName?: string; logoUrl?: string | null; isVerified?: boolean }>({
    queryKey: ["brand", "profile"],
    queryFn: () => customFetch("/api/brand/profile"),
  });

  const { mutate: uploadLogo, isPending: isUploadingLogo } = useMutation({
    mutationFn: (logoUrl: string | null) =>
      customFetch("/api/brand/profile/logo", {
        method: "PATCH",
        body: JSON.stringify({ logoUrl }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brand", "profile"] });
      toast({ title: "Logo updated!" });
    },
    onError: (err: unknown) => {
      toast({ title: "Upload failed", description: (err as { message?: string })?.message ?? "Please try again.", variant: "destructive" });
    },
  });

  const { mutate: saveName, isPending: isSavingName } = useMutation({
    mutationFn: (displayName: string) =>
      customFetch("/api/brand/profile/display-name", {
        method: "PATCH",
        body: JSON.stringify({ displayName }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brand", "profile"] });
      setEditingName(false);
      toast({ title: "Display name updated", description: "Admin verification required to restore the verified tick." });
    },
    onError: (err: unknown) => {
      toast({ title: "Failed to update name", description: (err as { message?: string })?.message ?? "Please try again.", variant: "destructive" });
    },
  });

  function handleFile(file: File) {
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "File too large", description: "Logo must be under 2MB.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => uploadLogo(reader.result as string);
    reader.readAsDataURL(file);
  }

  function startEdit() {
    setNameInput(profile?.companyName ?? "");
    setEditingName(true);
  }

  function cancelEdit() {
    setEditingName(false);
    setNameInput("");
  }

  const initial = (profile?.companyName ?? "B").charAt(0).toUpperCase();

  return (
    <Card className="border-border/50">
      <CardContent className="p-4 space-y-3">
        <p className="text-sm font-semibold">Brand Identity</p>

        {/* Logo + name row */}
        <div className="flex items-center gap-3">
          <div className="relative group shrink-0">
            {profile?.logoUrl ? (
              <img src={profile.logoUrl} alt="Brand logo" className="h-12 w-12 rounded-full object-cover border-2 border-border" />
            ) : (
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg border-2 border-border">
                {initial}
              </div>
            )}
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              disabled={isUploadingLogo}
              className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Camera className="h-4 w-4 text-white" />
            </button>
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            {editingName ? (
              <div className="flex items-center gap-1">
                <Input
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") saveName(nameInput); if (e.key === "Escape") cancelEdit(); }}
                  maxLength={60}
                  className="h-7 text-xs px-2 py-0"
                  autoFocus
                  disabled={isSavingName}
                />
                <button
                  type="button"
                  onClick={() => saveName(nameInput)}
                  disabled={isSavingName || !nameInput.trim()}
                  className="h-7 w-7 rounded flex items-center justify-center text-emerald-600 hover:bg-emerald-50 transition-colors disabled:opacity-40"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  disabled={isSavingName}
                  className="h-7 w-7 rounded flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <p className="font-semibold text-sm truncate">{profile?.companyName ?? "Your Brand"}</p>
                {profile?.isVerified && <BadgeCheck className="h-4 w-4 text-blue-500 shrink-0" />}
                <button
                  type="button"
                  onClick={startEdit}
                  className="h-5 w-5 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
                  title="Edit display name"
                >
                  <Pencil className="h-3 w-3" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              disabled={isUploadingLogo}
              className="text-xs text-primary hover:underline"
            >
              {isUploadingLogo ? "Uploading..." : profile?.logoUrl ? "Change logo" : "Upload logo"}
            </button>
          </div>
        </div>

        <input
          ref={logoInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        />

        <p className="text-[11px] text-muted-foreground">
          Logo &amp; name appear on your campaign cards · Max 2MB
          {!profile?.isVerified && profile?.companyName && (
            <span className="block mt-0.5 text-amber-600 font-medium">Pending admin verification for verified tick</span>
          )}
          {profile?.isVerified && (
            <span className="block mt-0.5 text-blue-600 font-medium">Verified · Changing your name will require re-verification</span>
          )}
        </p>
      </CardContent>
    </Card>
  );
}

export default function BrandDashboard() {
  const [, navigate] = useLocation();
  const { data, isLoading, error } = useGetBrandDashboard({
    query: {
      queryKey: getGetBrandDashboardQueryKey()
    }
  });

  if (error) {
    return (
      <DashboardLayout>
        <div className="p-8 text-center bg-destructive/10 rounded-xl border border-destructive/20 text-destructive">
          <h2 className="text-xl font-bold mb-2">Could not load dashboard</h2>
          <p>{error.message || "An unexpected error occurred."}</p>
        </div>
      </DashboardLayout>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-IN', {
      notation: "compact",
      compactDisplay: "short"
    }).format(num);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Campaign Control</h1>
            <p className="text-muted-foreground mt-1">Manage your spend and track ROI in real-time.</p>
          </div>
          <Button className="rounded-full shadow-md font-bold px-6 gap-2" onClick={() => navigate("/brand/create-campaign")}>
            <PlusCircle className="h-5 w-5" />
            New Campaign
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-36 rounded-2xl" />
            ))
          ) : (
            <>
              <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow bg-primary/5 border-primary/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-10 w-10 bg-primary/20 rounded-lg flex items-center justify-center text-primary">
                      <IndianRupee className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-primary/80">Total Spent</p>
                    <p className="text-3xl font-bold text-primary">{formatCurrency(data?.totalSpent || 0)}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-10 w-10 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-500">
                      <Eye className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Views Generated</p>
                    <p className="text-3xl font-bold">{formatNumber(data?.totalViews || 0)}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-10 w-10 bg-orange-500/10 rounded-lg flex items-center justify-center text-orange-500">
                      <Users className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Creators Engaged</p>
                    <p className="text-3xl font-bold">{data?.totalCreators || 0}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-10 w-10 bg-accent/10 rounded-lg flex items-center justify-center text-accent">
                      <Megaphone className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Active Campaigns</p>
                    <p className="text-3xl font-bold">{data?.activeCampaigns || 0}</p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" /> Live Updates
            </h2>
            
            <Card className="border-border/50 overflow-hidden">
              {isLoading ? (
                <div className="p-6 space-y-4">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : data?.recentActivity?.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground">
                  No active campaigns running yet.
                </div>
              ) : (
                <div className="divide-y">
                  {data?.recentActivity?.map((activity) => (
                    <div key={activity.id} className="p-4 hover:bg-muted/50 transition-colors flex items-start gap-4">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                        activity.type === 'creator_join' ? 'bg-orange-500/10 text-orange-500' :
                        activity.type === 'milestone' ? 'bg-primary/10 text-primary' :
                        'bg-blue-500/10 text-blue-500'
                      }`}>
                        {activity.type === 'creator_join' ? <Users className="h-5 w-5" /> :
                         activity.type === 'milestone' ? <ArrowUpRight className="h-5 w-5" /> :
                         <Eye className="h-5 w-5" />}
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium leading-none">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(activity.timestamp).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', hour: '2-digit', minute:'2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div className="space-y-6">
            <h2 className="text-xl font-bold">Quick Actions</h2>
            <Card className="border-border/50">
              <CardContent className="p-4 grid gap-2">
                <Button variant="outline" className="w-full justify-start h-12" onClick={() => navigate("/brand/create-campaign")}>
                  <PlusCircle className="mr-2 h-4 w-4 text-primary" />
                  New Campaign
                </Button>
                <Button variant="outline" className="w-full justify-start h-12" onClick={() => navigate("/brand/my-campaigns")}>
                  <LayoutList className="mr-2 h-4 w-4 text-blue-500" />
                  My Campaigns
                </Button>
                <Button variant="outline" className="w-full justify-start h-12" onClick={() => navigate("/brand/applications")}>
                  <FileText className="mr-2 h-4 w-4 text-violet-500" />
                  Applications
                </Button>
                <Button variant="outline" className="w-full justify-start h-12" onClick={() => navigate("/brand/find-creators")}>
                  <Users className="mr-2 h-4 w-4 text-orange-500" />
                  Find Creators
                </Button>
              </CardContent>
            </Card>
            <BrandIdentityCard />
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
