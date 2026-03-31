import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import {
  useGetCreatorDashboard,
  getGetCreatorDashboardQueryKey,
  useGetCreatorProfile,
  getGetCreatorProfileQueryKey,
} from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
  Activity,
  Search,
  BarChart2,
  Link2,
} from "lucide-react";
import { motion } from "framer-motion";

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

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading
            ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)
            : stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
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
                </motion.div>
              ))}
        </div>

        {/* Activity + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Activity Feed */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" /> Recent Activity
            </h2>
            <Card className="border-border/50 overflow-hidden">
              {isLoading ? (
                <div className="p-6 space-y-4">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : !data?.recentActivity?.length ? (
                <div className="p-12 text-center text-muted-foreground">
                  <p className="font-medium">No activity yet</p>
                  <p className="text-sm mt-1">Connect a video or join a campaign to get started.</p>
                </div>
              ) : (
                <div className="divide-y">
                  {data.recentActivity.map((activity) => (
                    <div key={activity.id} className="p-4 hover:bg-muted/50 transition-colors flex items-start gap-4">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                        activity.type === "payment" ? "bg-emerald-500/10 text-emerald-500" :
                        activity.type === "campaign" ? "bg-primary/10 text-primary" :
                        "bg-blue-500/10 text-blue-500"
                      }`}>
                        {activity.type === "payment" ? <IndianRupee className="h-5 w-5" /> :
                         activity.type === "campaign" ? <TrendingUp className="h-5 w-5" /> :
                         <Video className="h-5 w-5" />}
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium leading-none">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(activity.timestamp).toLocaleDateString("en-IN", {
                            day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Quick Actions</h2>
            <Card className="border-border/50">
              <CardContent className="p-4 grid gap-2">
                <Button
                  variant="outline"
                  className="w-full justify-start h-12"
                  onClick={() => navigate("/discover")}
                >
                  <Search className="mr-2 h-4 w-4 text-primary" />
                  Browse Campaigns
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
                  onClick={() => navigate("/creator/applications")}
                >
                  <TrendingUp className="mr-2 h-4 w-4 text-primary" />
                  My Applications
                </Button>
              </CardContent>
            </Card>
          </div>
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
