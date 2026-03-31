import { useGetCreatorDashboard, getGetCreatorDashboardQueryKey } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Eye, 
  IndianRupee, 
  Video, 
  TrendingUp, 
  ArrowUpRight,
  PlusCircle,
  Activity
} from "lucide-react";
import { motion } from "framer-motion";

export default function CreatorDashboard() {
  const { data, isLoading, error } = useGetCreatorDashboard({
    query: {
      queryKey: getGetCreatorDashboardQueryKey()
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
            <h1 className="text-3xl font-extrabold tracking-tight">Overview</h1>
            <p className="text-muted-foreground mt-1">Here's how your content is performing.</p>
          </div>
          <Button className="rounded-full shadow-md font-bold px-6 gap-2">
            <PlusCircle className="h-5 w-5" />
            Connect New Video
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
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                        <IndianRupee className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-medium text-emerald-500 flex items-center bg-emerald-500/10 px-2 py-1 rounded-full">
                        <ArrowUpRight className="h-3 w-3 mr-1" /> 12%
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Total Earnings</p>
                      <p className="text-3xl font-bold">{formatCurrency(data?.totalEarnings || 0)}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-10 w-10 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-500">
                        <Eye className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Total Views</p>
                      <p className="text-3xl font-bold">{formatNumber(data?.totalViews || 0)}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-10 w-10 bg-orange-500/10 rounded-lg flex items-center justify-center text-orange-500">
                        <Video className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Connected Posts</p>
                      <p className="text-3xl font-bold">{data?.totalPosts || 0}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-10 w-10 bg-accent/10 rounded-lg flex items-center justify-center text-accent">
                        <TrendingUp className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Active Campaigns</p>
                      <p className="text-3xl font-bold">{data?.activeCampaigns || 0}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </>
          )}
        </div>

        {/* Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" /> Recent Activity
            </h2>
            
            <Card className="border-border/50 overflow-hidden">
              {isLoading ? (
                <div className="p-6 space-y-4">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : data?.recentActivity?.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground">
                  No recent activity to show.
                </div>
              ) : (
                <div className="divide-y">
                  {data?.recentActivity?.map((activity) => (
                    <div key={activity.id} className="p-4 hover:bg-muted/50 transition-colors flex items-start gap-4">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                        activity.type === 'payment' ? 'bg-emerald-500/10 text-emerald-500' :
                        activity.type === 'campaign' ? 'bg-primary/10 text-primary' :
                        'bg-blue-500/10 text-blue-500'
                      }`}>
                        {activity.type === 'payment' ? <IndianRupee className="h-5 w-5" /> :
                         activity.type === 'campaign' ? <TrendingUp className="h-5 w-5" /> :
                         <Video className="h-5 w-5" />}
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
                <Button variant="outline" className="w-full justify-start h-12">
                  <IndianRupee className="mr-2 h-4 w-4 text-emerald-500" />
                  Withdraw Funds
                </Button>
                <Button variant="outline" className="w-full justify-start h-12">
                  <TrendingUp className="mr-2 h-4 w-4 text-primary" />
                  Browse Campaigns
                </Button>
                <Button variant="outline" className="w-full justify-start h-12">
                  <Activity className="mr-2 h-4 w-4 text-blue-500" />
                  Analytics Report
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
