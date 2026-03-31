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
  videoUrl: string;
  currentViews: number;
  viewsEarned: number;
  earnings: number;
  status: string;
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
    mutationFn: () => customFetch(`/api/creator/applications/${app.id}/submit`, {
      method: "POST",
      body: JSON.stringify({ videoUrl: url }),
    }),
    onSuccess: () => {
      toast({ title: "Content submitted!", description: "Your views will be tracked automatically." });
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
            Submit your content link for <strong>{app.campaign.title}</strong>.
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
              <p className="text-xs text-muted-foreground">Must be a youtube.com or youtu.be link</p>
            )}
            {platform === "instagram" && (
              <p className="text-xs text-muted-foreground">Must be an instagram.com link</p>
            )}
          </div>
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 text-xs text-amber-700">
            You can only submit once per campaign. Make sure the URL is correct before submitting.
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

function StatusSection({ status, label, apps, icon, color, submissions, onSubmit }: {
  status: string;
  label: string;
  apps: App[] | undefined;
  icon: React.ReactNode;
  color: string;
  submissions: Record<number, Submission>;
  onSubmit: (app: App) => void;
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
        {filtered.map((app) => {
          const sub = submissions[app.id];
          return (
            <Card key={app.id} className="border-border/60">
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
                  <div className="mt-3">
                    {sub ? (
                      <div className="bg-muted/50 rounded-lg p-3 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-emerald-600 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Content Submitted
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <p className="text-muted-foreground">Views</p>
                            <p className="font-bold flex items-center gap-1"><Eye className="h-3 w-3" />{sub.currentViews.toLocaleString("en-IN")}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Earned</p>
                            <p className="font-bold text-emerald-600">₹{sub.earnings}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Status</p>
                            <p className="font-bold capitalize">{sub.status}</p>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{sub.videoUrl}</p>
                      </div>
                    ) : (
                      <Button size="sm" className="w-full gap-2 font-bold" onClick={() => onSubmit(app)}>
                        <Upload className="h-4 w-4" />
                        Submit Content
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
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

  const submissionsByAppId: Record<number, Submission> = {};
  if (submissionsData) {
    for (const s of submissionsData as (Submission & { applicationId: number })[]) {
      submissionsByAppId[s.applicationId] = s;
    }
  }

  const total = applications?.length ?? 0;

  function handleSubmitSuccess() {
    setSelectedApp(null);
    queryClient.invalidateQueries({ queryKey: ["creatorSubmissions"] });
  }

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
              apps={applications as App[]}
              icon={<CheckCircle2 className="h-4 w-4" />}
              color="text-green-600"
              submissions={submissionsByAppId}
              onSubmit={setSelectedApp}
            />
            <StatusSection
              status="applied"
              label="Pending"
              apps={applications as App[]}
              icon={<Clock className="h-4 w-4" />}
              color="text-amber-600"
              submissions={{}}
              onSubmit={setSelectedApp}
            />
            <StatusSection
              status="rejected"
              label="Rejected"
              apps={applications as App[]}
              icon={<XCircle className="h-4 w-4" />}
              color="text-red-500"
              submissions={{}}
              onSubmit={setSelectedApp}
            />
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
