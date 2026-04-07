import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useGetCreatorApplications } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
  Upload,
  TrendingUp,
  Eye,
  PlusCircle,
  Info,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { customFetch } from "@workspace/api-client-react";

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

type App = {
  id: number;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
  campaign: {
    id: number;
    title: string;
    brandName: string;
    platform: string;
    niche: string;
    budget: number;
    payoutPer1000Views: number;
    deadlineDays: number;
    status: string;
  };
};

type Submission = {
  id: number;
  applicationId: number;
  videoUrl: string | null;
  instagramUrl: string | null;
  youtubeUrl: string | null;
  platform: string;
  currentViews: number;
  totalViews: number;
  viewsEarned: number;
  earnings: number;
  status: string;
  submittedAt: string;
};

function SubmitContentDialog({
  app,
  open,
  onClose,
  onSuccess,
}: {
  app: App;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const [url, setUrl] = useState("");

  const platform = app.campaign.platform;
  const placeholder = platform === "youtube"
    ? "https://www.youtube.com/shorts/..."
    : platform === "instagram"
    ? "https://www.instagram.com/reel/..."
    : "https://www.youtube.com/shorts/... or https://www.instagram.com/reel/...";

  const { mutate, isPending: isLoading } = useMutation({
    mutationFn: () => {
      // Route URL to the right field based on content
      const isIg = url.includes("instagram.com");
      const isYt = url.includes("youtube.com") || url.includes("youtu.be");
      return customFetch(`/api/creator/applications/${app.id}/submit`, {
        method: "POST",
        body: JSON.stringify({
          instagramUrl: isIg ? url : undefined,
          youtubeUrl: isYt ? url : undefined,
          videoUrl: url,
        }),
      });
    },
    onSuccess: () => {
      toast({ title: "Content submitted!", description: "Views will be verified within 12–24 hours." });
      onSuccess();
      setUrl("");
    },
    onError: (err: unknown) => {
      toast({
        title: "Submission failed",
        description: (err as { message?: string })?.message ?? "Please try again.",
        variant: "destructive",
      });
    },
  });

  function handleSubmit() {
    if (!url.trim()) {
      toast({ title: "Video URL is required", variant: "destructive" });
      return;
    }
    mutate();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Submit Content</DialogTitle>
          <DialogDescription>
            Submit a video link for <strong>{app.campaign.title}</strong>.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
            <p><span className="text-muted-foreground">Platform:</span> <strong className="capitalize">{platform === "both" ? "YouTube or Instagram" : platform}</strong></p>
            <p><span className="text-muted-foreground">Payout:</span> <strong>₹{app.campaign.payoutPer1000Views} per 1K views</strong></p>
          </div>
          <div className="space-y-2">
            <Label>Video URL</Label>
            <Input
              placeholder={placeholder}
              value={url}
              onChange={e => setUrl(e.target.value)}
            />
            {platform === "youtube" && (
              <p className="text-xs text-muted-foreground">Must be a youtube.com/shorts/ link</p>
            )}
            {platform === "instagram" && (
              <p className="text-xs text-muted-foreground">Must be an instagram.com/reel/ link</p>
            )}
          </div>
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2 text-xs text-blue-400 flex items-start gap-2">
            <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            You can submit multiple videos for the same campaign. Views are verified manually within 12–24 hours.
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button className="flex-1 gap-2 font-bold" onClick={handleSubmit} disabled={isLoading}>
              <Upload className="h-4 w-4" />
              {isLoading ? "Submitting..." : "Submit"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cfg = {
    applied: { label: "Under Review", cls: "bg-amber-500/10 text-amber-600 border-amber-500/20", icon: <Clock className="h-3 w-3" /> },
    approved: { label: "Accepted", cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20", icon: <CheckCircle2 className="h-3 w-3" /> },
    rejected: { label: "Rejected", cls: "bg-red-500/10 text-red-500 border-red-500/20", icon: <XCircle className="h-3 w-3" /> },
  }[status] ?? { label: status, cls: "", icon: null };

  return (
    <Badge variant="outline" className={`gap-1 text-xs ${cfg.cls}`}>
      {cfg.icon}
      {cfg.label}
    </Badge>
  );
}

function AppCard({ app, appSubmissions, onSubmit }: {
  app: App;
  appSubmissions: Submission[];
  onSubmit: (app: App) => void;
}) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  const totalViews = appSubmissions.reduce((s, sub) => s + (sub.totalViews || sub.currentViews || 0), 0);
  const totalEarnings = appSubmissions.reduce((s, sub) => s + (sub.earnings || 0), 0);

  return (
    <Card className="border-border/60">
      <CardContent className="p-4 space-y-3">
        {/* Header */}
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
          <div className="flex flex-col items-end gap-1 shrink-0">
            <StatusBadge status={app.status} />
            <span className="text-xs text-muted-foreground">
              {new Date(app.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
            </span>
          </div>
        </div>

        {app.status === "rejected" && app.rejectionReason && (
          <p className="text-xs text-muted-foreground bg-muted/50 rounded px-3 py-2">
            Reason: {app.rejectionReason}
          </p>
        )}

        {/* Submissions list (approved only) */}
        {app.status === "approved" && (
          <div className="space-y-2 pt-1">
            {appSubmissions.length > 0 && (
              <div className="space-y-2">
                {appSubmissions.map((sub, i) => {
                  const vidUrl = sub.instagramUrl || sub.youtubeUrl || sub.videoUrl;
                  const views = sub.totalViews || sub.currentViews || 0;
                  return (
                    <div key={sub.id} className="bg-muted/50 rounded-lg p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-muted-foreground">Video #{i + 1}</span>
                        <PlatformBadge platform={sub.platform} />
                      </div>
                      {vidUrl && (
                        <a
                          href={vidUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline truncate block"
                        >
                          {vidUrl}
                        </a>
                      )}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p className="text-muted-foreground">Views</p>
                          <p className="font-bold flex items-center gap-1">
                            <Eye className="h-3 w-3" />{views.toLocaleString("en-IN")}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Earned</p>
                          <p className="font-bold text-emerald-600">₹{sub.earnings.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Totals row */}
                {appSubmissions.length > 1 && (
                  <div className="flex items-center justify-between text-xs px-1">
                    <span className="text-muted-foreground font-medium">Total across all videos</span>
                    <div className="flex gap-4">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />{totalViews.toLocaleString("en-IN")} views
                      </span>
                      <span className="text-emerald-600 font-bold">₹{totalEarnings.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Submit another / first submit button */}
            <Button
              size="sm"
              variant={appSubmissions.length > 0 ? "outline" : "default"}
              className="w-full gap-2 font-bold"
              onClick={() => onSubmit(app)}
            >
              {appSubmissions.length > 0 ? (
                <><PlusCircle className="h-4 w-4" /> Submit Another Video</>
              ) : (
                <><Upload className="h-4 w-4" /> Submit Content</>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function CreatorApplications() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [selectedApp, setSelectedApp] = useState<App | null>(null);

  const { data: applications, isLoading } = useGetCreatorApplications({
    query: { queryKey: ["creatorApplications"] },
  });

  const { data: submissionsData } = useQuery({
    queryKey: ["creatorSubmissions"],
    queryFn: () => customFetch<Submission[]>("/api/creator/submissions"),
    retry: 1,
  });

  // Group submissions by applicationId (supports multiple per application)
  const submissionsByAppId: Record<number, Submission[]> = {};
  if (Array.isArray(submissionsData)) {
    for (const s of submissionsData as (Submission & { applicationId: number })[]) {
      if (!submissionsByAppId[s.applicationId]) {
        submissionsByAppId[s.applicationId] = [];
      }
      submissionsByAppId[s.applicationId].push(s);
    }
  }

  const total = applications?.length ?? 0;

  function handleSubmitSuccess() {
    setSelectedApp(null);
    queryClient.invalidateQueries({ queryKey: ["creatorSubmissions"] });
  }

  const allApps = (applications ?? []) as App[];
  const approved = allApps.filter(a => a.status === "approved");
  const pending = allApps.filter(a => a.status === "applied");
  const rejected = allApps.filter(a => a.status === "rejected");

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
            <h1 className="text-2xl font-bold tracking-tight">My Campaigns</h1>
            <p className="text-muted-foreground text-sm mt-0.5">All your campaign applications and submissions.</p>
          </div>
        </div>

        {/* Manual verification note */}
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl px-4 py-3 text-sm text-blue-400 flex items-start gap-2">
          <Info className="h-4 w-4 mt-0.5 shrink-0" />
          📊 Your views are manually verified and updated within 12–24 hours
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
            {approved.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-base font-bold flex items-center gap-2 text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" />
                  Accepted
                  <span className="ml-1 text-sm font-normal text-muted-foreground">({approved.length})</span>
                </h2>
                {approved.map(app => (
                  <AppCard
                    key={app.id}
                    app={app}
                    appSubmissions={submissionsByAppId[app.id] ?? []}
                    onSubmit={setSelectedApp}
                  />
                ))}
              </div>
            )}

            {pending.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-base font-bold flex items-center gap-2 text-amber-600">
                  <Clock className="h-4 w-4" />
                  Under Review
                  <span className="ml-1 text-sm font-normal text-muted-foreground">({pending.length})</span>
                </h2>
                {pending.map(app => (
                  <AppCard
                    key={app.id}
                    app={app}
                    appSubmissions={[]}
                    onSubmit={setSelectedApp}
                  />
                ))}
              </div>
            )}

            {rejected.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-base font-bold flex items-center gap-2 text-red-500">
                  <XCircle className="h-4 w-4" />
                  Rejected
                  <span className="ml-1 text-sm font-normal text-muted-foreground">({rejected.length})</span>
                </h2>
                {rejected.map(app => (
                  <AppCard
                    key={app.id}
                    app={app}
                    appSubmissions={[]}
                    onSubmit={setSelectedApp}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {selectedApp && (
        <SubmitContentDialog
          app={selectedApp}
          open={true}
          onClose={() => setSelectedApp(null)}
          onSuccess={handleSubmitSuccess}
        />
      )}
    </DashboardLayout>
  );
}
