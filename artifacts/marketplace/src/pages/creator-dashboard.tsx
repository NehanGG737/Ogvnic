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
import {
  Eye,
  IndianRupee,
  Video,
  TrendingUp,
  ArrowUpRight,
  BarChart2,
  Link2,
  Wallet,
  Compass,
  Scissors,
  ChevronDown,
  ShieldCheck,
  ShieldAlert,
  Clock,
  ChevronRight,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import {
  CampaignCard,
  CampaignCardSkeleton,
  type CampaignCardData,
} from "@/components/campaign-card";

type CampaignsResponse = {
  campaigns: CampaignCardData[];
  total: number;
  page: number;
  limit: number;
};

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
    iconColor: "text-emerald-500",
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

  const campaigns: CampaignCardData[] = campaignsResp?.campaigns ?? [];
  const featured = campaigns.slice(0, 4);
  const allCampaigns =
    contentTypeFilter === "all"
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
      toast({
        title: "Couldn't apply",
        description: (err as { message?: string })?.message ?? "Try again.",
        variant: "destructive",
      });
    },
  });

  function handleApply(id: number) {
    if (!hasVerifiedAccount) {
      toast({
        title: "Verification required",
        description: "Connect and verify your social account to apply.",
      });
      navigate("/accounts");
      return;
    }
    applyMutate(id);
  }

  const isLoading = profileLoading || dashLoading;

  useEffect(() => {
    if (!profileLoading && profile && !profile.onboardingCompleted) {
      navigate("/onboarding/creator");
    }
  }, [profile, profileLoading, navigate]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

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

        {/* Header + Verification Badge */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <h1 className="text-3xl font-extrabold tracking-tight">Overview</h1>
          {!profileLoading && (
            <div
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-medium ${
                verificationStatus === "approved"
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                  : verificationStatus === "rejected"
                  ? "bg-red-500/10 border-red-500/20 text-red-400"
                  : "bg-amber-500/10 border-amber-500/20 text-amber-400"
              }`}
            >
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

        {/* Quick Actions */}
        <div className="space-y-3">
          <h2 className="text-xl font-bold">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {QUICK_ACTIONS.map(({ icon: Icon, iconColor, iconBg, label, sub, path }) => (
              <button
                key={label}
                onClick={() => navigate(path)}
                className="group text-left rounded-2xl bg-card border border-border/40 p-5 shadow-sm hover:shadow-xl hover:-translate-y-[3px] hover:border-border/80 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <div
                  className={`h-11 w-11 rounded-full flex items-center justify-center mb-4 ${iconBg} ${iconColor} group-hover:scale-110 transition-transform duration-200`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <p className="font-bold text-[13px] text-foreground group-hover:text-primary transition-colors leading-tight">
                  {label}
                </p>
                <p className="text-[11px] text-muted-foreground mt-1 leading-snug">{sub}</p>
              </button>
            ))}
          </div>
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

        {/* Featured Campaigns */}
        {(campaignsLoading || featured.length > 0) && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Featured</h2>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                onClick={() => navigate("/discover")}
              >
                View all <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
            {campaignsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {Array(4).fill(0).map((_, i) => <CampaignCardSkeleton key={i} />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {featured.map(c => (
                  <CampaignCard
                    key={c.id}
                    campaign={c}
                    onApply={handleApply}
                    applying={applyingId === c.id}
                    onView={(id) => navigate(`/campaign/${id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* All Campaigns */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold">All Campaigns</h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 rounded-full text-xs h-8">
                  {contentTypeFilter === "ugc"
                    ? "🎬 UGC"
                    : contentTypeFilter === "clipping"
                    ? "✂ Clipping"
                    : "All Types"}
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={() => setContentTypeFilter("all")}>
                  All Content Types
                </DropdownMenuItem>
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
            <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <Video className="h-7 w-7" />
              </div>
              <div>
                <p className="font-bold text-lg">No campaigns available right now</p>
                <p className="text-muted-foreground text-sm mt-1">Check back soon or explore all campaigns.</p>
              </div>
              <Button variant="outline" className="rounded-full" onClick={() => navigate("/discover")}>
                Browse All Campaigns
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {allCampaigns.map(c => (
                <CampaignCard
                  key={c.id}
                  campaign={c}
                  onApply={handleApply}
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
