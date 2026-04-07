import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Rocket, Megaphone, Banknote, UserCheck, AlertCircle, ShieldCheck, Clock, CheckCircle2 } from "lucide-react";
import { customFetch } from "@workspace/api-client-react";

type Stats = {
  totalUsers: number;
  totalCreators: number;
  totalBrands: number;
  activeCampaigns: number;
  pendingCampaigns: number;
  totalPayouts: number;
  pendingPayouts: number;
  pendingVerifications: number;
  pendingBrandVerifications: number;
  pendingCreatorAccounts: number;
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

const METRIC_CARDS = [
  { key: "totalUsers" as const, label: "Total Users", icon: Users, color: "text-blue-600", bg: "bg-blue-500/10 border-blue-500/20" },
  { key: "totalCreators" as const, label: "Creators", icon: UserCheck, color: "text-emerald-600", bg: "bg-emerald-500/10 border-emerald-500/20" },
  { key: "totalBrands" as const, label: "Brands", icon: Rocket, color: "text-purple-600", bg: "bg-purple-500/10 border-purple-500/20" },
  { key: "activeCampaigns" as const, label: "Active Campaigns", icon: Megaphone, color: "text-orange-600", bg: "bg-orange-500/10 border-orange-500/20" },
  { key: "totalPayouts" as const, label: "Total Paid Out", icon: Banknote, color: "text-primary", bg: "bg-primary/10 border-primary/20", isCurrency: true },
];

export default function AdminDashboard() {
  const { data: stats, isLoading, isError } = useQuery<Stats>({
    queryKey: ["admin", "stats"],
    queryFn: () => customFetch("/api/admin/stats"),
    refetchInterval: 30000,
  });

  const actionItems = stats ? [
    {
      href: "/admin/creator-verification",
      label: "Creator Accounts",
      count: stats.pendingCreatorAccounts,
      icon: UserCheck,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      href: "/admin/creator-verification",
      label: "Social Verifications",
      count: stats.pendingVerifications,
      icon: ShieldCheck,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
    },
    {
      href: "/admin/brand-verification",
      label: "Brand Verifications",
      count: stats.pendingBrandVerifications,
      icon: Rocket,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
    {
      href: "/admin/campaign-approval",
      label: "Campaign Approvals",
      count: stats.pendingCampaigns,
      icon: Megaphone,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
    {
      href: "/admin/payouts",
      label: "Payout Requests",
      count: stats.pendingPayouts,
      icon: Banknote,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
  ] : [];

  const totalActions = actionItems.reduce((s, i) => s + i.count, 0);

  return (
    <AdminLayout>
      <div className="space-y-8 max-w-5xl">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-1">Real-time platform overview and control center</p>
          </div>
          {!isLoading && totalActions > 0 && (
            <Badge variant="destructive" className="text-sm px-3 py-1 gap-1">
              <AlertCircle className="h-3.5 w-3.5" />
              {totalActions} action{totalActions > 1 ? "s" : ""} required
            </Badge>
          )}
        </div>

        {isError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive font-medium">
            Failed to load stats. Make sure you are signed in as admin.
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {METRIC_CARDS.map(({ key, label, icon: Icon, color, bg, isCurrency }) => (
            <Card key={key} className={`border ${bg}`}>
              <CardContent className="p-4">
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${bg} mb-2`}>
                  <Icon className={`h-4 w-4 ${color}`} />
                </div>
                <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
                {isLoading ? (
                  <Skeleton className="h-7 w-16" />
                ) : (
                  <p className={`text-xl font-bold ${color}`}>
                    {isCurrency ? fmt(stats?.[key] ?? 0) : (stats?.[key] ?? 0).toLocaleString("en-IN")}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Action Required */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-500" />
              Action Required
              {!isLoading && totalActions > 0 && (
                <Badge variant="destructive" className="ml-auto text-xs">{totalActions} pending</Badge>
              )}
              {!isLoading && totalActions === 0 && (
                <Badge className="ml-auto text-xs bg-emerald-500/10 text-emerald-700 border-emerald-500/30">
                  <CheckCircle2 className="h-3 w-3 mr-1" />All clear
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {isLoading
                ? [1,2,3,4].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)
                : actionItems.map(({ href, label, count, icon: Icon, color, bg }) => (
                  <Link key={label} href={href}>
                    <div className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-colors hover:bg-accent ${count > 0 ? "border-orange-500/30 bg-orange-500/5" : "border-border/50"}`}>
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${bg}`}>
                        <Icon className={`h-5 w-5 ${color}`} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{label}</p>
                        <p className="text-xs text-muted-foreground">{count} pending</p>
                      </div>
                      {count > 0 && (
                        <Badge variant="destructive" className="text-xs">{count}</Badge>
                      )}
                    </div>
                  </Link>
                ))
              }
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
