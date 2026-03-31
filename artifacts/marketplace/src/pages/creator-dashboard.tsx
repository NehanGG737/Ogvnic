import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import {
  useGetCreatorDashboard,
  getGetCreatorDashboardQueryKey,
  useGetCreatorProfile,
  getGetCreatorProfileQueryKey,
} from "@workspace/api-client-react";
import { customFetch } from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Clock,
  Layers,
  Youtube,
  Instagram,
  Info,
  CheckCircle2,
  Clock3,
} from "lucide-react";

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
  applicationStatus?: string | null;
};

export default function CreatorDashboard() {
  const [, navigate] = useLocation();
  const [showComingSoon, setShowComingSoon] = useState(false);

  const { data: profile, isLoading: profileLoading } = useGetCreatorProfile({
    query: {
      queryKey: getGetCreatorProfileQueryKey(),
      retry: 1,
    },
  });

  const { data, isLoading: dashLoading } = useGetCreatorDashboard({
    query: {
      queryKey: getGetCreatorDashboardQueryKey(),
      retry: 1,
    },
  });

  // Fetch available campaigns
  const { data: campaignsData, isLoading: campaignsLoading } = useQuery<Campaign[]>({
    queryKey: ["campaigns"],
    queryFn: () => customFetch("/api/campaigns"),
  });
  
  const campaigns = Array.isArray(campaignsData) ? campaignsData : [];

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

  // Show up to 8 campaigns — include all regardless of application status
  const availableCampaigns = campaigns.slice(0, 8);

  const PlatformBadge = ({ platform }: { platform: string }) => {
    const config = {
      youtube: { icon: <Youtube className="h-3.5 w-3.5" />, label: "YouTube Shorts", cls: "bg-red-500/10 text-red-600 border-red-500/20" },
      instagram: { icon: <Instagram className="h-3.5 w-3.5" />, label: "Instagram Reels", cls: "bg-pink-500/10 text-pink-600 border-pink-500/20" },
      both: { icon: <Layers className="h-3.5 w-3.5" />, label: "Both Platforms", cls: "bg-primary/10 text-primary border-primary/20" },
    }[platform] ?? { icon: null, label: platform, cls: "" };
    return (
      <Badge variant="outline" className={`gap-1.5 ${config.cls}`}>
        {config.icon} {config.label}
      </Badge>
    );
  };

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

        {/* Available Campaigns */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Video className="h-5 w-5 text-primary" /> Available Campaigns
            </h2>
            {availableCampaigns.length > 6 && (
              <Button variant="ghost" size="sm" onClick={() => navigate("/discover")}>
                View All →
              </Button>
            )}
          </div>

          {campaignsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-64 rounded-2xl" />)}
            </div>
          ) : availableCampaigns.length === 0 ? (
            <Card className="border-border/50 py-16">
              <div className="text-center text-muted-foreground">
                <p className="font-medium text-lg">No campaigns available right now</p>
                <p className="text-sm mt-1">Check back soon or explore more campaigns →</p>
                <Button variant="outline" className="mt-4" onClick={() => navigate("/discover")}>
                  Browse All Campaigns
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableCampaigns.map((campaign) => (
                <Card
                  key={campaign.id}
                  className="border-border/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  <CardHeader className="pb-3">
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground font-medium">{campaign.brandName}</p>
                      <CardTitle className="text-base line-clamp-2">{campaign.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-4">
                    {/* Platform & Niche */}
                    <div className="flex flex-wrap gap-2">
                      <PlatformBadge platform={campaign.platform} />
                      <Badge variant="outline" className="capitalize text-xs">{campaign.niche}</Badge>
                    </div>

                    {/* Payout + Budget */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-primary/5 rounded-lg p-2">
                        <p className="text-xs text-muted-foreground">₹ per 1K</p>
                        <p className="font-bold text-sm">₹{campaign.payoutPer1000Views}</p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-2">
                        <p className="text-xs text-muted-foreground">Budget</p>
                        <p className="font-bold text-sm">{formatCurrency(campaign.budget)}</p>
                      </div>
                    </div>

                    {/* Deadline */}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {campaign.deadlineDays}-day deadline
                    </div>

                    {/* Apply/Status Button */}
                    {campaign.applicationStatus === "applied" ? (
                      <Button
                        disabled
                        variant="outline"
                        size="sm"
                        className="w-full gap-2 border-amber-500/30 text-amber-600 bg-amber-500/5"
                      >
                        <Clock3 className="h-3.5 w-3.5" /> Under Review
                      </Button>
                    ) : campaign.applicationStatus === "approved" ? (
                      <Button
                        size="sm"
                        className="w-full gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                        onClick={() => navigate(`/campaign/${campaign.id}`)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Submit Content
                      </Button>
                    ) : campaign.applicationStatus === "rejected" ? (
                      <Button
                        disabled
                        variant="outline"
                        size="sm"
                        className="w-full gap-2 border-red-500/30 text-red-500 bg-red-500/5"
                      >
                        Not Selected
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        size="sm"
                        onClick={() => navigate(`/campaign/${campaign.id}`)}
                      >
                        Apply Now →
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Quick Actions</h2>
          <Card className="border-border/50">
            <CardContent className="p-4 grid gap-2">
              <Button
                variant="outline"
                className="w-full justify-start h-12"
                onClick={() => navigate("/creator/applications")}
              >
                <TrendingUp className="mr-2 h-4 w-4 text-primary" />
                My Campaigns
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start h-12"
                onClick={() => navigate("/wallet")}
              >
                <IndianRupee className="mr-2 h-4 w-4 text-emerald-500" />
                Withdraw Funds
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start h-12"
                onClick={() => navigate("/analytics")}
              >
                <BarChart2 className="mr-2 h-4 w-4 text-blue-500" />
                Analytics Report
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start h-12"
                onClick={() => navigate("/accounts")}
              >
                <Link2 className="mr-2 h-4 w-4 text-purple-500" />
                Social Accounts
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start h-12"
                onClick={() => navigate("/discover")}
              >
                <Search className="mr-2 h-4 w-4 text-primary" />
                Browse All Campaigns
              </Button>
            </CardContent>
          </Card>
        </div>

      </div>

      {/* "Connect New Video" Coming Soon Modal */}
      <Dialog open={showComingSoon} onOpenChange={setShowComingSoon}>
        <DialogContent className="sm:max-w-sm text-center">
          <DialogHeader>
            <DialogTitle className="text-center text-xl font-bold">Feature coming soon</DialogTitle>
            <DialogDescription className="text-center mt-2">
              Video connection is being built. You'll be able to link your YouTube Shorts and Instagram Reels directly from here.
            </DialogDescription>
          </DialogHeader>
          <Button className="w-full mt-2" onClick={() => setShowComingSoon(false)}>
            Got it
          </Button>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
