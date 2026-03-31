import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  useGetCreatorDashboard,
  getGetCreatorDashboardQueryKey,
  useGetCreatorProfile,
  getGetCreatorProfileQueryKey,
} from "@workspace/api-client-react";
import { customFetch } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Eye,
  IndianRupee,
  Video,
  TrendingUp,
  ArrowUpRight,
  PlusCircle,
  Search,
  BarChart2,
  Link2,
  Clock3,
  CheckCircle2,
  XCircle,
  Info,
  Users,
  Youtube,
  Instagram,
  Layers,
  ChevronRight,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Niche → gradient map for banner backgrounds
const NICHE_GRADIENTS: Record<string, string> = {
  fitness: "from-orange-600 to-red-700",
  food: "from-yellow-500 to-orange-600",
  tech: "from-blue-600 to-indigo-700",
  fashion: "from-pink-500 to-purple-600",
  travel: "from-teal-500 to-cyan-600",
  gaming: "from-violet-600 to-purple-700",
  beauty: "from-rose-400 to-pink-600",
  education: "from-blue-500 to-cyan-600",
  finance: "from-emerald-600 to-teal-700",
  lifestyle: "from-purple-500 to-indigo-600",
};

function getBannerGradient(niche: string, platform: string) {
  return NICHE_GRADIENTS[niche.toLowerCase()] ??
    (platform === "youtube" ? "from-red-700 to-red-900"
    : platform === "instagram" ? "from-pink-600 to-purple-700"
    : "from-primary to-primary/70");
}

type Campaign = {
  id: number;
  title: string;
  description: string;
  brandName: string;
  platform: string;
  niche: string;
  budget: number;
  payoutPer1000Views: number;
  deadlineDays: number;
  applicationCount: number;
  hasApplied: boolean;
  applicationStatus: string | null;
};

type CampaignsResponse = {
  campaigns: Campaign[];
  total: number;
  page: number;
  limit: number;
};

function PlatformIcons({ platform }: { platform: string }) {
  return (
    <div className="flex items-center gap-1">
      {(platform === "youtube" || platform === "both") && (
        <Youtube className="h-3.5 w-3.5 text-white/80" />
      )}
      {(platform === "instagram" || platform === "both") && (
        <Instagram className="h-3.5 w-3.5 text-white/80" />
      )}
    </div>
  );
}

function ApplyButton({ campaign, onApply, applying, onView }: {
  campaign: Campaign;
  onApply: (id: number) => void;
  applying: boolean;
  onView: (id: number) => void;
}) {
  const { applicationStatus } = campaign;

  if (applicationStatus === "approved") {
    return (
      <Button
        size="sm"
        className="w-full gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
        onClick={(e) => { e.stopPropagation(); onView(campaign.id); }}
      >
        <CheckCircle2 className="h-3.5 w-3.5" /> Submit Content
      </Button>
    );
  }
  if (applicationStatus === "applied") {
    return (
      <Button
        disabled
        size="sm"
        variant="outline"
        className="w-full gap-1.5 border-amber-500/30 text-amber-600 bg-amber-500/5"
      >
        <Clock3 className="h-3.5 w-3.5" /> Under Review
      </Button>
    );
  }
  if (applicationStatus === "rejected") {
    return (
      <Button
        disabled
        size="sm"
        variant="outline"
        className="w-full gap-1.5 border-red-400/30 text-red-500 bg-red-500/5"
      >
        <XCircle className="h-3.5 w-3.5" /> Not Selected
      </Button>
    );
  }
  return (
    <Button
      size="sm"
      className="w-full font-bold"
      onClick={(e) => { e.stopPropagation(); onApply(campaign.id); }}
      disabled={applying}
    >
      {applying ? "Applying..." : "Apply Now"}
    </Button>
  );
}

function CampaignCard({
  campaign, onApply, applying, onView, size = "normal",
}: {
  campaign: Campaign;
  onApply: (id: number) => void;
  applying: boolean;
  onView: (id: number) => void;
  size?: "featured" | "normal";
}) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  const gradient = getBannerGradient(campaign.niche, campaign.platform);
  const budgetUsedPct = Math.min(100, Math.round(
    (campaign.applicationCount * campaign.payoutPer1000Views * 1000) / campaign.budget * 100
  ));
  const initial = campaign.brandName.charAt(0).toUpperCase();

  return (
    <Card
      className={`border-border/60 overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex flex-col cursor-pointer group
        ${size === "featured" ? "min-w-[240px] w-[240px]" : ""}`}
      onClick={() => onView(campaign.id)}
    >
      {/* Banner */}
      <div className={`relative bg-gradient-to-br ${gradient} ${size === "featured" ? "h-32" : "h-28"} flex flex-col justify-between p-3`}>
        {/* Platform icons top-right */}
        <div className="flex justify-end">
          <PlatformIcons platform={campaign.platform} />
        </div>

        {/* Brand info bottom */}
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold text-xs border border-white/30">
            {initial}
          </div>
          <div>
            <p className="text-white/90 text-xs font-semibold leading-none">{campaign.brandName}</p>
            <p className="text-white/60 text-[10px] mt-0.5 capitalize">{campaign.niche}</p>
          </div>
        </div>

        {/* Applied badge overlay */}
        {campaign.applicationStatus && (
          <div className="absolute top-2 left-2">
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
              campaign.applicationStatus === "approved" ? "bg-emerald-500 text-white" :
              campaign.applicationStatus === "applied" ? "bg-amber-400 text-amber-900" :
              "bg-red-500 text-white"
            }`}>
              {campaign.applicationStatus === "approved" ? "Approved" :
               campaign.applicationStatus === "applied" ? "Applied" : "Rejected"}
            </span>
          </div>
        )}
      </div>

      {/* Card body */}
      <CardContent className="p-3 flex-1 flex flex-col gap-2.5">
        <div>
          <h3 className="font-bold text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {campaign.title}
          </h3>
        </div>

        {/* Budget bar */}
        <div>
          <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
            <span className="font-medium">{fmt(campaign.budget)} budget</span>
            <span className="flex items-center gap-1">
              <Users className="h-2.5 w-2.5" />
              {campaign.applicationCount}
            </span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${Math.max(2, budgetUsedPct)}%` }}
            />
          </div>
        </div>

        {/* Payout + deadline */}
        <div className="flex items-center justify-between">
          <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] font-bold px-2 py-0.5">
            ₹{campaign.payoutPer1000Views}/1K
          </Badge>
          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
            <Clock3 className="h-2.5 w-2.5" /> {campaign.deadlineDays}d
          </span>
        </div>

        <ApplyButton
          campaign={campaign}
          onApply={onApply}
          applying={applying}
          onView={onView}
        />
      </CardContent>
    </Card>
  );
}

function CampaignCardSkeleton({ size = "normal" }: { size?: "featured" | "normal" }) {
  return (
    <div className={`rounded-xl overflow-hidden border border-border/40 ${size === "featured" ? "min-w-[240px] w-[240px]" : ""}`}>
      <Skeleton className={size === "featured" ? "h-32" : "h-28"} />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-2 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );
}

export default function CreatorDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [applyingId, setApplyingId] = useState<number | null>(null);

  const { data: profile, isLoading: profileLoading } = useGetCreatorProfile({
    query: { queryKey: getGetCreatorProfileQueryKey(), retry: 1 },
  });

  const { data, isLoading: dashLoading } = useGetCreatorDashboard({
    query: { queryKey: getGetCreatorDashboardQueryKey(), retry: 1 },
  });

  // Fetch campaigns — API returns { campaigns: [...], total, page, limit }
  const { data: campaignsResp, isLoading: campaignsLoading } = useQuery<CampaignsResponse>({
    queryKey: ["campaigns", 1],
    queryFn: () => customFetch("/api/campaigns?limit=20&page=1"),
    staleTime: 30_000,
  });

  const campaigns: Campaign[] = campaignsResp?.campaigns ?? [];
  const featured = campaigns.slice(0, 4);
  const allCampaigns = campaigns;

  const { mutate: applyMutate } = useMutation({
    mutationFn: (id: number) =>
      customFetch(`/api/campaigns/${id}/apply`, { method: "POST" }),
    onMutate: (id) => setApplyingId(id),
    onSuccess: (_, id) => {
      setApplyingId(null);
      queryClient.setQueryData<CampaignsResponse>(["campaigns", 1], old => {
        if (!old) return old;
        return {
          ...old,
          campaigns: old.campaigns.map(c =>
            c.id === id ? { ...c, hasApplied: true, applicationStatus: "applied" } : c
          ),
        };
      });
      toast({ title: "Applied! 🎉", description: "The brand will review your profile." });
    },
    onError: (err: unknown, id) => {
      setApplyingId(null);
      toast({ title: "Couldn't apply", description: (err as { message?: string })?.message ?? "Try again.", variant: "destructive" });
    },
  });

  const isLoading = profileLoading || dashLoading;

  useEffect(() => {
    if (!profileLoading && profile && !profile.onboardingCompleted) {
      navigate("/onboarding/creator");
    }
  }, [profile, profileLoading, navigate]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
  const formatNumber = (num: number) =>
    new Intl.NumberFormat("en-IN", { notation: "compact", compactDisplay: "short" }).format(num);

  const stats = [
    {
      label: "Total Earnings",
      value: formatCurrency(data?.totalEarnings ?? 0),
      icon: <IndianRupee className="h-5 w-5" />,
      color: "text-primary bg-primary/10",
      badge: data?.totalEarnings ? "+12%" : null,
    },
    {
      label: "Total Views",
      value: formatNumber(data?.totalViews ?? 0),
      icon: <Eye className="h-5 w-5" />,
      color: "text-blue-500 bg-blue-500/10",
      badge: null,
    },
    {
      label: "Connected Posts",
      value: String(data?.totalPosts ?? 0),
      icon: <Video className="h-5 w-5" />,
      color: "text-orange-500 bg-orange-500/10",
      badge: null,
    },
    {
      label: "Active Campaigns",
      value: String(data?.activeCampaigns ?? 0),
      icon: <TrendingUp className="h-5 w-5" />,
      color: "text-accent bg-accent/10",
      badge: null,
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Overview</h1>
            <p className="text-muted-foreground mt-1">Here's how your content is performing.</p>
          </div>
          <Button
            className="rounded-full shadow-md font-bold px-6 gap-2"
            onClick={() => setShowComingSoon(true)}
          >
            <PlusCircle className="h-5 w-5" />
            Connect New Video
          </Button>
        </div>

        {/* Manual verification notice */}
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl px-4 py-3 text-sm text-blue-700 flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0" />
          📊 Your views are manually verified and updated within 12–24 hours
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading
            ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)
            : stats.map((stat) => (
                <Card key={stat.label} className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                        {stat.icon}
                      </div>
                      {stat.badge && (
                        <span className="text-xs font-medium text-emerald-500 flex items-center bg-emerald-500/10 px-2 py-1 rounded-full">
                          <ArrowUpRight className="h-3 w-3 mr-1" /> {stat.badge}
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                      <p className="text-3xl font-bold">{stat.value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
        </div>

        {/* ── Featured Campaigns (4-column grid) ── */}
        {(campaignsLoading || featured.length > 0) && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">⭐ Featured</h2>
              <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => navigate("/discover")}>
                View all <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>

            {campaignsLoading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {Array(4).fill(0).map((_, i) => <CampaignCardSkeleton key={i} />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {featured.map(c => (
                  <CampaignCard
                    key={c.id}
                    campaign={c}
                    onApply={(id) => applyMutate(id)}
                    applying={applyingId === c.id}
                    onView={(id) => navigate(`/campaign/${id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── All Campaigns (grid) ── */}
        <div className="space-y-3">
          <h2 className="text-xl font-bold">All Campaigns</h2>

          {campaignsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array(8).fill(0).map((_, i) => <CampaignCardSkeleton key={i} />)}
            </div>
          ) : allCampaigns.length === 0 ? (
            <Card className="border-dashed py-16">
              <div className="text-center text-muted-foreground">
                <Video className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No campaigns available right now — check back soon 👀</p>
                <Button variant="outline" className="mt-4" onClick={() => navigate("/discover")}>
                  Browse All Campaigns
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {allCampaigns.map(c => (
                <CampaignCard
                  key={c.id}
                  campaign={c}
                  onApply={(id) => applyMutate(id)}
                  applying={applyingId === c.id}
                  onView={(id) => navigate(`/campaign/${id}`)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-3">
          <h2 className="text-xl font-bold">Quick Actions</h2>
          <Card className="border-border/50">
            <CardContent className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
              <Button variant="outline" className="justify-start h-11" onClick={() => navigate("/creator/applications")}>
                <TrendingUp className="mr-2 h-4 w-4 text-primary" /> My Campaigns
              </Button>
              <Button variant="outline" className="justify-start h-11" onClick={() => navigate("/wallet")}>
                <IndianRupee className="mr-2 h-4 w-4 text-emerald-500" /> Withdraw
              </Button>
              <Button variant="outline" className="justify-start h-11" onClick={() => navigate("/analytics")}>
                <BarChart2 className="mr-2 h-4 w-4 text-blue-500" /> Analytics
              </Button>
              <Button variant="outline" className="justify-start h-11" onClick={() => navigate("/accounts")}>
                <Link2 className="mr-2 h-4 w-4 text-purple-500" /> Social Accounts
              </Button>
              <Button variant="outline" className="justify-start h-11" onClick={() => navigate("/discover")}>
                <Search className="mr-2 h-4 w-4 text-primary" /> Browse All
              </Button>
            </CardContent>
          </Card>
        </div>

      </div>

      {/* Coming Soon Modal */}
      <Dialog open={showComingSoon} onOpenChange={setShowComingSoon}>
        <DialogContent className="sm:max-w-sm text-center">
          <DialogHeader>
            <DialogTitle className="text-center text-xl font-bold">Feature coming soon</DialogTitle>
            <DialogDescription className="text-center mt-2">
              Video connection is being built. You'll be able to link your YouTube Shorts and Instagram Reels directly from here.
            </DialogDescription>
          </DialogHeader>
          <Button className="w-full mt-2" onClick={() => setShowComingSoon(false)}>Got it</Button>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
