import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useApproveApplication,
  useRejectApplication,
  customFetch,
} from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  IndianRupee,
  Eye,
  Users,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Youtube,
  Instagram,
  Layers,
  ExternalLink,
  TrendingUp,
  Clock,
} from "lucide-react";

const REJECTION_REASONS = [
  "Low engagement rate",
  "Content style doesn't match",
  "Not the right niche",
  "Inactive account",
  "Poor content quality",
  "Other",
];

function PlatformBadge({ platform }: { platform: string }) {
  if (platform === "youtube") return <Badge variant="outline" className="gap-1 border-red-500/30 text-red-500"><Youtube className="h-3 w-3" />YouTube</Badge>;
  if (platform === "instagram") return <Badge variant="outline" className="gap-1 border-pink-500/30 text-pink-500"><Instagram className="h-3 w-3" />Instagram</Badge>;
  return <Badge variant="outline" className="gap-1"><Layers className="h-3 w-3" />Both</Badge>;
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-green-500/10 text-green-600 border-green-500/20",
    pending: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    completed: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    paused: "bg-muted text-muted-foreground",
    applied: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    approved: "bg-green-500/10 text-green-600 border-green-500/20",
    rejected: "bg-red-500/10 text-red-600 border-red-500/20",
    submitted: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  };
  return <Badge variant="outline" className={map[status] || ""}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
}

function TrustScore({ score }: { score: number }) {
  const color = score >= 70 ? "text-green-500" : score >= 40 ? "text-yellow-500" : "text-muted-foreground";
  return (
    <div className="flex items-center gap-1.5">
      <ShieldCheck className={`h-4 w-4 ${color}`} />
      <span className={`text-sm font-semibold ${color}`}>{score}</span>
      <span className="text-xs text-muted-foreground">/100</span>
    </div>
  );
}

type CampaignDetail = {
  id: number;
  title: string;
  description: string;
  platform: string;
  niche: string;
  budget: number;
  payoutPer1000Views: number;
  deadlineDays: number;
  status: string;
  createdAt: string;
  totalViews: number;
  totalSpent: number;
  applications: Array<{
    id: number;
    creatorId: number;
    creatorName: string;
    creatorNiche: string | null;
    creatorPlatform: string | null;
    verifiedAccounts: number;
    pastCampaigns: number;
    trustScore: number;
    status: string;
    rejectionReason: string | null;
    createdAt: string;
  }>;
  submissions: Array<{
    id: number;
    creatorId: number;
    creatorName: string;
    videoUrl: string;
    platform: string;
    initialViews: number;
    currentViews: number;
    viewsGained: number;
    earningsGenerated: number;
    status: string;
    submittedAt: string;
  }>;
};

export default function BrandCampaignDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const campaignId = parseInt(params.id ?? "", 10);

  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const { data, isLoading, error } = useQuery<CampaignDetail>({
    queryKey: ["brand-campaign-detail", campaignId],
    queryFn: () => customFetch(`/api/brand/campaigns/${campaignId}`),
    enabled: !isNaN(campaignId),
  });

  const approveMutation = useApproveApplication({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["brand-campaign-detail", campaignId] });
        toast({ title: "Creator approved!" });
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    },
  });

  const rejectMutation = useRejectApplication({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["brand-campaign-detail", campaignId] });
        setRejectingId(null);
        setRejectionReason("");
        toast({ title: "Application rejected" });
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    },
  });

  const handleApprove = (appId: number) => {
    approveMutation.mutate({ id: String(appId) });
  };

  const handleReject = () => {
    if (!rejectionReason || !rejectingId) return;
    rejectMutation.mutate({ id: String(rejectingId), data: { reason: rejectionReason } });
  };

  const fmt = (n: number) => new Intl.NumberFormat("en-IN").format(n);
  const fmtCurrency = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
  const fmtCompact = (n: number) => new Intl.NumberFormat("en-IN", { notation: "compact", compactDisplay: "short" }).format(n);

  if (error) {
    return (
      <DashboardLayout>
        <div className="text-center py-20 text-destructive">
          <p className="text-lg font-semibold">Failed to load campaign</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate("/brand/my-campaigns")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/brand/my-campaigns")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          {isLoading ? <Skeleton className="h-8 w-48" /> : (
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">{data?.title}</h1>
              <div className="flex items-center gap-2 mt-1">
                {data && <StatusBadge status={data.status} />}
                {data && <PlatformBadge platform={data.platform} />}
                {data && <Badge variant="outline" className="text-xs">{data.niche}</Badge>}
              </div>
            </div>
          )}
        </div>

        {/* Campaign Info + Stats */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
          </div>
        ) : data && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="border-border/50">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <IndianRupee className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wide">Total Budget</span>
                  </div>
                  <p className="text-2xl font-bold">{fmtCurrency(data.budget)}</p>
                </CardContent>
              </Card>
              <Card className="border-border/50">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <TrendingUp className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wide">₹ per 1K Views</span>
                  </div>
                  <p className="text-2xl font-bold">₹{data.payoutPer1000Views}</p>
                </CardContent>
              </Card>
              <Card className="border-border/50">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <Eye className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wide">Total Views</span>
                  </div>
                  <p className="text-2xl font-bold">{fmtCompact(data.totalViews)}</p>
                </CardContent>
              </Card>
              <Card className="border-border/50 bg-primary/5 border-primary/20">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 text-primary/70 mb-2">
                    <IndianRupee className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wide">Spent</span>
                  </div>
                  <p className="text-2xl font-bold text-primary">{fmtCurrency(data.totalSpent)}</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-border/50">
              <CardContent className="p-5 space-y-2">
                <p className="text-sm text-muted-foreground">{data.description}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {data.deadlineDays}-day deadline</span>
                  <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> Created {new Date(data.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Applicants */}
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" /> Applicants
            {data && <Badge variant="secondary">{data.applications.length}</Badge>}
          </h2>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
            </div>
          ) : !data?.applications.length ? (
            <Card className="border-border/50">
              <CardContent className="p-10 text-center text-muted-foreground">
                No applications yet. Creators will appear here once they apply.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {data.applications.map(app => (
                <Card key={app.id} className="border-border/50 hover:shadow-md transition-shadow">
                  <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0 border border-primary/20">
                      {app.creatorName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold">{app.creatorName}</p>
                        <StatusBadge status={app.status} />
                      </div>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        {app.creatorNiche && <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{app.creatorNiche}</span>}
                        {app.creatorPlatform && <PlatformBadge platform={app.creatorPlatform} />}
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5" /> {app.verifiedAccounts} verified
                        </span>
                        <span className="text-xs text-muted-foreground">{app.pastCampaigns} campaigns</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <TrustScore score={app.trustScore} />
                      {app.status === "applied" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="gap-1.5 bg-green-600 hover:bg-green-700"
                            onClick={() => handleApprove(app.id)}
                            disabled={approveMutation.isPending}
                          >
                            <CheckCircle2 className="h-4 w-4" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10"
                            onClick={() => { setRejectingId(app.id); setRejectionReason(""); }}
                          >
                            <XCircle className="h-4 w-4" /> Reject
                          </Button>
                        </div>
                      )}
                      {app.status === "rejected" && app.rejectionReason && (
                        <p className="text-xs text-muted-foreground italic max-w-[180px] truncate">Reason: {app.rejectionReason}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Content Submissions */}
        {data?.submissions && data.submissions.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" /> Content Submitted
              <Badge variant="secondary">{data.submissions.length}</Badge>
            </h2>
            <div className="space-y-3">
              {data.submissions.map(sub => (
                <Card key={sub.id} className="border-border/50">
                  <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{sub.creatorName}</p>
                        <PlatformBadge platform={sub.platform} />
                        <StatusBadge status={sub.status} />
                      </div>
                      <a
                        href={sub.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary flex items-center gap-1 hover:underline truncate max-w-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        {sub.videoUrl}
                      </a>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-center min-w-[280px]">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Current Views</p>
                        <p className="font-bold text-sm">{fmtCompact(sub.currentViews)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Views Gained</p>
                        <p className="font-bold text-sm text-green-600">+{fmtCompact(sub.viewsGained)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Cost</p>
                        <p className="font-bold text-sm text-primary">{fmtCurrency(sub.earningsGenerated)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectingId !== null} onOpenChange={(open) => { if (!open) setRejectingId(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Application</DialogTitle>
            <DialogDescription>Select a reason for rejecting this creator. They will be notified.</DialogDescription>
          </DialogHeader>
          <Select value={rejectionReason} onValueChange={setRejectionReason}>
            <SelectTrigger><SelectValue placeholder="Select reason" /></SelectTrigger>
            <SelectContent>
              {REJECTION_REASONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex gap-3 mt-2">
            <Button variant="outline" className="flex-1" onClick={() => setRejectingId(null)}>Cancel</Button>
            <Button
              variant="destructive"
              className="flex-1"
              disabled={!rejectionReason || rejectMutation.isPending}
              onClick={handleReject}
            >
              {rejectMutation.isPending ? "Rejecting..." : "Confirm Reject"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
