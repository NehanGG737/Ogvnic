import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Rocket, Megaphone, Banknote, UserCheck } from "lucide-react";
import { customFetch } from "@workspace/api-client-react";

type Stats = {
  totalUsers: number;
  totalCreators: number;
  totalBrands: number;
  activeCampaigns: number;
  totalPayouts: number;
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

const CARDS = [
  { key: "totalUsers", label: "Total Users", icon: Users, color: "text-blue-600", bg: "bg-blue-500/10 border-blue-500/20" },
  { key: "totalCreators", label: "Creators", icon: UserCheck, color: "text-emerald-600", bg: "bg-emerald-500/10 border-emerald-500/20" },
  { key: "totalBrands", label: "Brands", icon: Rocket, color: "text-purple-600", bg: "bg-purple-500/10 border-purple-500/20" },
  { key: "activeCampaigns", label: "Active Campaigns", icon: Megaphone, color: "text-orange-600", bg: "bg-orange-500/10 border-orange-500/20" },
  { key: "totalPayouts", label: "Total Payouts", icon: Banknote, color: "text-primary", bg: "bg-primary/10 border-primary/20", isCurrency: true },
] as const;

export default function AdminDashboard() {
  const { data: stats, isLoading, isError } = useQuery<Stats>({
    queryKey: ["admin", "stats"],
    queryFn: () => customFetch("/api/admin/stats").then(r => r.json()),
  });

  return (
    <AdminLayout>
      <div className="space-y-8 max-w-5xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">Platform overview and key metrics</p>
        </div>

        {isError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive font-medium">
            Failed to load stats. Make sure you are signed in as admin.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CARDS.map(({ key, label, icon: Icon, color, bg, isCurrency }) => (
            <Card key={key} className={`border ${bg}`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${bg}`}>
                    <Icon className={`h-5 w-5 ${color}`} />
                  </div>
                  <p className={`text-sm font-medium ${color}`}>{label}</p>
                </div>
                {isLoading ? (
                  <Skeleton className="h-9 w-24" />
                ) : (
                  <p className={`text-3xl font-bold ${color}`}>
                    {isCurrency ? fmt(stats?.[key] ?? 0) : (stats?.[key] ?? 0).toLocaleString("en-IN")}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-border/50">
          <CardContent className="p-6">
            <h2 className="font-semibold text-lg mb-2">Quick Navigation</h2>
            <p className="text-sm text-muted-foreground">Use the sidebar to manage users, verifications, campaigns, applications, and payouts.</p>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
