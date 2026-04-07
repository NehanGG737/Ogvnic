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
  Eye,
  IndianRupee,
  Video,
  TrendingUp,
  ArrowUpRight,
  BarChart2,
  Link2,
  Clock3,
  CheckCircle2,
  Users,
  Youtube,
  Instagram,
  ChevronRight,
  Wallet,
  Compass,
  Scissors,
  ChevronDown,
  ShieldCheck,
  ShieldAlert,
  Clock,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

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
  return NICHE_GRADIENTS[niche?.toLowerCase()] ??
    (platform === "youtube" ? "from-red-700 to-red-900"
    : platform === "instagram" ? "from-pink-600 to-purple-700"
    : "from-primary to-primary/70");
}

type Campaign = {
  id: number;
  title: string;
  description: string;
  brandName: string;
  brandLogoUrl?: string | null;
  brandVerified?: boolean;
  platform: string;
  niche: string;
  budget: number;
  payoutPer1000Views: number;
  deadlineDays: number;
  applicationCount: number;
  hasApplied: boolean;
  applicationStatus: string | null;
  contentType: "ugc" | "clipping";
  bannerUrl?: string | null;
  totalSpent?: number;
};

type CampaignsResponse = {
  campaigns: Campaign[];
  total: number;
  page: number;
  limit: number;
};

function PlatformIconsRow({ platform }: { platform: string }) {
  return (
    <div className="flex items-center gap-1">
      {(platform === "youtube" || platform === "both") && (
        <div className="h-5 w-5 rounded bg-black/10 dark:bg-white/10 flex items-center justify-center">
          <Youtube className="h-3 w-3 text-foreground/70" />
        </div>
      )}
      {(platform === "instagram" || platform === "both") && (
        <div className="h-5 w-5 rounded bg-black/10 dark:bg-white/10 flex items-center justify-center">
          <Instagram className="h-3 w-3 text-foreground/70" />
        </div>
      )}
    </div>
  );
}

function CampaignCard({
  campaign, onApply, applying, onView,
}: {
  campaign: Campaign;
  onApply: (id: number) => void;
  applying: boolean;
  onView: (id: number) => void;
}) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  const gradient = getBannerGradient(campaign.niche, campaign.platform);
  const initial = campaign.brandName.charAt(0).toUpperCase();
  const { applicationStatus } = campaign;
  const totalSpent = campaign.totalSpent ?? 0;
  const budgetUsedPct = campaign.budget > 0
    ? Math.min(100, Math.round((totalSpent / campaign.budget) * 100))
    : 0;

  return (
    <div
      className="rounded-2xl overflow-hidden border border-border/50 bg-white dark:bg-card shadow-sm cursor-pointer transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 hover:border-border flex flex-col"
      onClick={() => onView(campaign.id)}
    >
      {/* Banner — full width, no overlay */}
      <div className={`relative h-28 overflow-hidden ${campaign.bannerUrl ? "" : `bg-gradient-to-br ${gradient}`}`}>
        {campaign.bannerUrl && (
          <img src={campaign.bannerUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
        )}
        {!campaign.bannerUrl && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white/20 font-black text-4xl uppercase tracking-tighter select-none">
              {campaign.brandName.slice(0, 4)}
            </span>
          </div>
        )}

        {/* Status badge */}
        {applicationStatus && applicationStatus !== "rejected" && (
          <div className="absolute top-2 left-2 z-10">
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full backdrop-blur-sm ${
              applicationStatus === "approved" ? "bg-emerald-500 text-white" : "bg-amber-400 text-amber-900"
            }`}>
              {applicationStatus === "approved" ? "✓ Approved" : "Under Review"}
            </span>
          </div>
        )}
      </div>

      {/* Middle row: brand logo + name + verified | platform icons */}
      <div className="flex items-center gap-2 px-3 pt-2.5 pb-0">
        {campaign.brandLogoUrl ? (
          <img
            src={campaign.brandLogoUrl}
            alt={campaign.brandName}
            className="h-6 w-6 rounded-full object-cover border border-border/50 shrink-0"
          />
        ) : (
          <div className={`h-6 w-6 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-[10px] shrink-0`}>
            {initial}
          </div>
        )}
        <div className="flex-1 min-w-0 flex items-center gap-1">
          <p className="text-xs font-semibold truncate">{campaign.brandName}</p>
          {campaign.brandVerified && (
            <CheckCircle2 className="h-3 w-3 text-blue-500 shrink-0" />
          )}
        </div>
        <PlatformIconsRow platform={campaign.platform} />
      </div>

      <div className="p-3 flex-1 flex flex-col gap-2">
        <h3 className="font-bold text-sm leading-snug line-clamp-2 text-foreground">
          {campaign.title}
        </h3>

        <div>
          <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
            <span className="font-medium">{fmt(totalSpent)} / {fmt(campaign.budget)}</span>
            <span>{budgetUsedPct}%</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500 ease-out"
              style={{ width: `${budgetUsedPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
              <Users className="h-2.5 w-2.5" />
              {campaign.applicationCount}
            </span>
            <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] font-bold px-1.5 py-0.5 hover:bg-primary/10">
              ₹{campaign.payoutPer1000Views}/1K
            </Badge>
          </div>
          <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
            <Clock3 className="h-2.5 w-2.5" /> {campaign.deadlineDays}d
          </span>
        </div>

        {applicationStatus === "approved" ? (
          <Button size="sm" className="w-full gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs" onClick={(e) => { e.stopPropagation(); onView(campaign.id); }}>
            <CheckCircle2 className="h-3.5 w-3.5" /> Submit Content
          </Button>
        ) : applicationStatus === "applied" ? (
          <Button disabled size="sm" variant="outline" className="w-full gap-1.5 border-amber-500/30 text-amber-600 bg-amber-500/5 text-xs">
            <Clock3 className="h-3.5 w-3.5" /> Under Review
          </Button>
        ) : (
          <Button size="sm" className="w-full font-bold text-xs" onClick={(e) => { e.stopPropagation(); onApply(campaign.id); }} disabled={applying}>
            {applying ? "Applying..." : "Apply Now"}
          </Button>
        )}
      </div>
    </div>
  );
}

function CampaignCardSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden border border-border/40">
      <Skeleton className="h-28" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-2 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );
}

const QUICK_ACTIONS = [
  {
    icon: TrendingUp,
    iconColor: "text-primary",
    iconBg: "bg-primary/10",
    label: "My Campaigns",
    sub: "Manage your active campaigns",
    path: "/creator/applications",
  },
  {
    icon: Wallet,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-500/10",
    label: "Withdraw",
    sub: "Transfer your earnings",
    path: "/wallet",
  },
  {
    icon: BarChart2,
    iconColor: "text-blue-500",
    iconBg: "bg-blue-500/10",
    label: "Analytics",
    sub: "Track performance insights",
    path: "/analytics",
  },
  {
    icon: Link2,
    iconColor: "text-orange-500",
    iconBg: "bg-orange-500/10",
    label: "Social Accounts",
    sub: "Manage connected profiles",
    path: "/accounts",
  },
  {
    icon: Compass,
    iconColor: "text-pink-500",
    iconBg: "bg-pink-500/10",
    label: "Browse Campaigns",
    sub: "Explore new earning opportunities",
    path: "/discover",
  },
];

export default function CreatorDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [applyingId, setApplyingId] = useState<number | null>(null);
  const [contentTypeFilter, setContentTypeFilter] = useState<"all" | "ugc" | "clipping">("all");

  const { data: profile, isLoading: profileLoading } = useGetCreatorProfile({
    query: { queryKey: getGetCreatorProfileQueryKey(), retry: 1 },
  });

  const { data, isLoading: dashLoading } = useGetCreatorDashboard({
    query: { queryKey: getGetCreatorDashboardQueryKey(), retry: 1 },
  });

  const { data: campaignsResp, isLoading: campaignsLoading } = useQuery<CampaignsResponse>({
    queryKey: ["campaigns", 1],
    queryFn: () => customFetch("/api/campaigns?limit=20&page=1"),
    staleTime: 30_000,
  });

  const { data: socialAccounts = [] } = useQuery<Array<{ id: number; verified: boolean }>>({
    queryKey: ["creator-social-accounts"],
    queryFn: () => customFetch("/api/creator/accounts"),
    staleTime: 60_000,
  });
  const hasVerifiedAccount = socialAccounts.some(a => a.verified);

  const campaigns: Campaign[] = campaignsResp?.campaigns ?? [];
  const featured = campaigns.slice(0, 4);
  const allCampaigns = contentTypeFilter === "all"
    ? campaigns
    : campaigns.filter(c => c.contentType === contentTypeFilter);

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
    onError: (err: unknown) => {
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

  const verificationStatus = (profile as any)?.verificationStatus ?? "pending";

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Header + Verification Status */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <h1 className="text-3xl font-extrabold tracking-tight">Overview</h1>
          {!profileLoading && (
            <div className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-medium ${
              verificationStatus === "approved"
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                : verificationStatus === "rejected"
                ? "bg-red-500/10 border-red-500/20 text-red-400"
                : "bg-amber-500/10 border-amber-500/20 text-amber-400"
            }`}>
              {verificationStatus === "approved" ? (
                <><ShieldCheck className="h-4 w-4" /> Verified ✔</>
              ) : verificationStatus === "rejected" ? (
                <><ShieldAlert className="h-4 w-4" /> Not Verified</>
              ) : (
                <><Clock className="h-4 w-4" /> Under Review</>
              )}
            </div>
          )}
        </div>

        {/* ── Quick Actions (above stats) ── */}
        <div className="space-y-3">
          <h2 className="text-xl font-bold">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {QUICK_ACTIONS.map(({ icon: Icon, iconColor, iconBg, label, sub, path }) => (
              <button
                key={label}
                onClick={() => navigate(path)}
                className="group text-left rounded-2xl bg-card border border-border/40 p-5 shadow-sm hover:shadow-xl hover:-translate-y-[3px] hover:border-border/80 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{ cursor: "pointer" }}
              >
                <div className={`h-11 w-11 rounded-full flex items-center justify-center mb-4 ${iconBg} ${iconColor} group-hover:scale-110 transition-transform duration-200`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="font-bold text-[13px] text-foreground group-hover:text-primary transition-colors leading-tight">{label}</p>
                <p className="text-[11px] text-muted-foreground mt-1 leading-snug">{sub}</p>
              </button>
            ))}
          </div>
        </div>

        {/* ── Stats Grid ── */}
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

        {/* ── Featured Campaigns ── */}
        {(campaignsLoading || featured.length > 0) && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold"> Featured</h2>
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
                    onApply={(id) => {
                      if (!hasVerifiedAccount) {
                        toast({ title: "Verification required", description: "Connect and verify your social account to apply." });
                        navigate("/accounts");
                        return;
                      }
                      applyMutate(id);
                    }}
                    applying={applyingId === c.id}
                    onView={(id) => navigate(`/campaign/${id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── All Campaigns ── */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold">All Campaigns</h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 rounded-full text-xs h-8">
                  {contentTypeFilter === "ugc" ? "🎬 UGC" : contentTypeFilter === "clipping" ? "✂ Clipping" : "All Types"}
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={() => setContentTypeFilter("all")}>All Content Types</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setContentTypeFilter("ugc")}>
                  <Video className="h-3.5 w-3.5 mr-2 text-violet-600" /> UGC
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setContentTypeFilter("clipping")}>
                  <Scissors className="h-3.5 w-3.5 mr-2 text-pink-600" /> Clipping
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {campaignsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array(8).fill(0).map((_, i) => <CampaignCardSkeleton key={i} />)}
            </div>
          ) : allCampaigns.length === 0 ? (
            <Card className="border-dashed py-16">
              <div className="text-center text-muted-foreground">
                <Video className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No campaigns available right now — check back soon.</p>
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
                  onApply={(id) => {
                    if (!hasVerifiedAccount) {
                      toast({ title: "Verification required", description: "Connect and verify your social account to apply." });
                      navigate("/accounts");
                      return;
                    }
                    applyMutate(id);
                  }}
                  applying={applyingId === c.id}
                  onView={(id) => navigate(`/campaign/${id}`)}
                />
              ))}
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
}
