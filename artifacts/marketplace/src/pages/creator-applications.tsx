import { useGetCreatorApplications } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import {
  CheckCircle2,
  XCircle,
  Clock,
  IndianRupee,
  Youtube,
  Instagram,
  Layers,
  Megaphone,
  ArrowLeft,
} from "lucide-react";
import { motion } from "framer-motion";

function PlatformBadge({ platform }: { platform: string }) {
  const config = {
    youtube: { icon: <Youtube className="h-3 w-3" />, label: "YouTube", cls: "bg-red-500/10 text-red-600 border-red-500/20" },
    instagram: { icon: <Instagram className="h-3 w-3" />, label: "Instagram", cls: "bg-pink-500/10 text-pink-600 border-pink-500/20" },
    both: { icon: <Layers className="h-3 w-3" />, label: "Both", cls: "bg-primary/10 text-primary border-primary/20" },
  }[platform] ?? { icon: null, label: platform, cls: "" };

  return (
    <Badge variant="outline" className={`gap-1 text-xs ${config.cls}`}>
      {config.icon}
      {config.label}
    </Badge>
  );
}

function StatusSection({ status, label, apps, icon, color }: {
  status: string;
  label: string;
  apps: ReturnType<typeof useGetCreatorApplications>["data"];
  icon: React.ReactNode;
  color: string;
}) {
  const filtered = (apps ?? []).filter(a => a.status === status);
  if (filtered.length === 0) return null;

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  return (
    <div className="space-y-3">
      <h2 className={`text-base font-bold flex items-center gap-2 ${color}`}>
        {icon}
        {label}
        <span className="ml-1 text-sm font-normal text-muted-foreground">({filtered.length})</span>
      </h2>
      <div className="space-y-2">
        {filtered.map((app, i) => (
          <motion.div
            key={app.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="border-border/60">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="font-bold text-sm">{app.campaign.title}</p>
                    <p className="text-xs text-muted-foreground">by {app.campaign.brandName}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <PlatformBadge platform={app.campaign.platform} />
                      <Badge variant="outline" className="text-xs capitalize">{app.campaign.niche}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                        <IndianRupee className="h-3 w-3" />
                        {fmt(app.campaign.budget)} total · ₹{app.campaign.payoutPer1000Views}/1K views
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground shrink-0">
                    {new Date(app.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </div>
                </div>
                {status === "rejected" && app.rejectionReason && (
                  <p className="text-xs text-muted-foreground bg-muted/50 rounded px-3 py-2 mt-3">
                    Reason: {app.rejectionReason}
                  </p>
                )}
                {status === "approved" && (
                  <Button size="sm" className="mt-3 gap-1 w-full" variant="outline">
                    Submit Content
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function CreatorApplications() {
  const [, navigate] = useLocation();
  const { data: applications, isLoading } = useGetCreatorApplications({
    query: { queryKey: ["creatorApplications"] },
  });

  const total = applications?.length ?? 0;

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/dashboard/creator")}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">My Applications</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Track all your campaign applications.</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map(i => <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : total === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16 gap-4 text-center">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <Megaphone className="h-7 w-7" />
              </div>
              <div>
                <p className="font-semibold text-lg">No applications yet</p>
                <p className="text-muted-foreground text-sm mt-1">Browse campaigns and apply to get started.</p>
              </div>
              <Button onClick={() => navigate("/discover")} className="rounded-full">
                Browse Campaigns
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            <StatusSection
              status="approved"
              label="Approved"
              apps={applications}
              icon={<CheckCircle2 className="h-4 w-4" />}
              color="text-green-600"
            />
            <StatusSection
              status="applied"
              label="Pending"
              apps={applications}
              icon={<Clock className="h-4 w-4" />}
              color="text-amber-600"
            />
            <StatusSection
              status="rejected"
              label="Rejected"
              apps={applications}
              icon={<XCircle className="h-4 w-4" />}
              color="text-red-500"
            />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
