import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { customFetch } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  IndianRupee,
  Clock,
  Youtube,
  Instagram,
  Layers,
  FileText,
  CheckCircle2,
  XCircle,
  Clock3,
  Upload,
  Eye,
  TrendingUp,
  ExternalLink,
  AlertCircle,
  ScrollText,
  Image,
} from "lucide-react";

type CampaignDetail = {
  id: number;
  brandName: string;
  title: string;
  description: string;
  platform: string;
  niche: string;
  budget: number;
  payoutPer1000Views: number;
  deadlineDays: number;
  status: string;
  script: string | null;
  contentGuidelines: string | null;
  requiredAssets: string | null;
  applicationStatus: string | null;
  applicationId: number | null;
  application: {
    id: number;
    status: string;
    rejectionReason: string | null;
    createdAt: string;
  } | null;
  submission: {
    id: number;
    videoUrl: string;
    platform: string;
    initialViews: number;
    currentViews: number;
    viewsGained: number;
    earnings: number;
    status: string;
    submittedAt: string;
  } | null;
};

function PlatformBadge({ platform }: { platform: string }) {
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
}

function ApplicationStatus({ status, rejectionReason }: { status: string; rejectionReason?: string | null }) {
  if (status === "applied") return (
    <div className="flex items-center gap-2 text-yellow-600 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-4 py-3">
      <Clock3 className="h-5 w-5 shrink-0" />
      <div>
        <p className="font-semibold text-sm">Application Under Review</p>
        <p className="text-xs opacity-80">The brand will review your profile and get back to you.</p>
      </div>
    </div>
  );
  if (status === "approved") return (
    <div className="flex items-center gap-2 text-green-600 bg-green-500/10 border border-green-500/20 rounded-lg px-4 py-3">
      <CheckCircle2 className="h-5 w-5 shrink-0" />
      <div>
        <p className="font-semibold text-sm">You're Approved! 🎉</p>
        <p className="text-xs opacity-80">Submit your content below to start earning.</p>
      </div>
    </div>
  );
  if (status === "rejected") return (
    <div className="flex items-center gap-2 text-red-600 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
      <XCircle className="h-5 w-5 shrink-0" />
      <div>
        <p className="font-semibold text-sm">Application Rejected</p>
        {rejectionReason && <p className="text-xs opacity-80">Reason: {rejectionReason}</p>}
      </div>
    </div>
  );
  return null;
}

export default function CreatorCampaignDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const campaignId = parseInt(params.id ?? "", 10);

  const [videoUrl, setVideoUrl] = useState("");

  const { data, isLoading, error } = useQuery<CampaignDetail>({
    queryKey: ["creator-campaign", campaignId],
    queryFn: () => customFetch(`/api/campaign/${campaignId}`),
    enabled: !isNaN(campaignId),
  });

  const applyMutation = useMutation({
    mutationFn: () => customFetch(`/api/campaigns/${campaignId}/apply`, { method: "POST" }),
    onSuccess: () => {
      queryClient.setQueryData<CampaignDetail>(["creator-campaign", campaignId], old =>
        old ? { ...old, applicationStatus: "applied", application: { id: 0, status: "applied", rejectionReason: null, createdAt: new Date().toISOString() } } : old
      );
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      toast({ title: "Application submitted! 🎉", description: "The brand will review your profile." });
    },
    onError: (err: Error) => toast({ title: "Couldn't apply", description: err.message, variant: "destructive" }),
  });

  const submitMutation = useMutation({
    mutationFn: () => customFetch(`/api/creator/applications/${data?.application?.id}/submit`, {
      method: "POST",
      body: JSON.stringify({ videoUrl: videoUrl.trim() }),
    }),
    onSuccess: (result: { videoUrl: string; status: string; submittedAt: string }) => {
      queryClient.invalidateQueries({ queryKey: ["creator-campaign", campaignId] });
      setVideoUrl("");
      toast({ title: "Content submitted! ✅", description: "Your video is now being tracked." });
    },
    onError: (err: Error) => toast({ title: "Submission failed", description: err.message, variant: "destructive" }),
  });

  const fmtCurrency = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
  const fmtCompact = (n: number) =>
    new Intl.NumberFormat("en-IN", { notation: "compact", compactDisplay: "short" }).format(n);

  if (error) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-3" />
          <p className="text-lg font-semibold text-destructive">Campaign not found</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate("/discover")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Discover
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const isApproved = data?.applicationStatus === "approved";
  const hasSubmitted = !!data?.submission;
  const canApply = !data?.applicationStatus;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Back nav */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/discover")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          {isLoading ? <Skeleton className="h-8 w-64" /> : (
            <div>
              <p className="text-xs text-muted-foreground font-medium">{data?.brandName}</p>
              <h1 className="text-2xl font-extrabold tracking-tight leading-tight">{data?.title}</h1>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-40 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
        ) : data && (
          <>
            {/* Campaign Info */}
            <Card className="border-border/50">
              <CardContent className="p-6 space-y-4">
                <div className="flex flex-wrap gap-2">
                  <PlatformBadge platform={data.platform} />
                  <Badge variant="outline" className="capitalize">{data.niche}</Badge>
                  <Badge variant="outline" className="text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 mr-1" />{data.deadlineDays}-day deadline
                  </Badge>
                </div>

                <p className="text-muted-foreground text-sm leading-relaxed">{data.description}</p>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                    <p className="text-xs text-primary/70 font-medium uppercase tracking-wide mb-1">₹ per 1K Views</p>
                    <p className="text-2xl font-bold text-primary">₹{data.payoutPer1000Views}</p>
                  </div>
                  <div className="bg-muted/50 rounded-xl p-4">
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">Total Budget</p>
                    <p className="text-2xl font-bold">{fmtCurrency(data.budget)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Requirements Section */}
            {(data.script || data.contentGuidelines || data.requiredAssets) && (
              <Card className="border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ScrollText className="h-5 w-5 text-primary" /> Campaign Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.script && (
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold flex items-center gap-1.5">
                        <FileText className="h-4 w-4 text-primary" /> Script / Talking Points
                      </p>
                      <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                        {data.script}
                      </div>
                    </div>
                  )}
                  {data.contentGuidelines && (
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-green-500" /> Content Guidelines
                      </p>
                      <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                        {data.contentGuidelines}
                      </div>
                    </div>
                  )}
                  {data.requiredAssets && (
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold flex items-center gap-1.5">
                        <Image className="h-4 w-4 text-blue-500" /> Required Assets / Links
                      </p>
                      <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                        {data.requiredAssets}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Application Status */}
            {data.application && (
              <ApplicationStatus
                status={data.application.status}
                rejectionReason={data.application.rejectionReason}
              />
            )}

            {/* Apply Button */}
            {canApply && (
              <Button
                className="w-full h-12 text-base font-bold rounded-full"
                onClick={() => applyMutation.mutate()}
                disabled={applyMutation.isPending}
              >
                {applyMutation.isPending ? "Applying..." : "Apply to Campaign"}
              </Button>
            )}

            {/* Submission Status (if already submitted) */}
            {hasSubmitted && data.submission && (
              <Card className="border-green-500/20 bg-green-500/5">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base text-green-700">
                    <CheckCircle2 className="h-5 w-5" /> Content Submitted ✅
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <a
                    href={data.submission.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary flex items-center gap-1.5 hover:underline truncate"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" />
                    {data.submission.videoUrl}
                  </a>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-background rounded-xl p-3 text-center border border-border/50">
                      <p className="text-xs text-muted-foreground mb-1 flex items-center justify-center gap-1">
                        <Eye className="h-3 w-3" /> Current Views
                      </p>
                      <p className="font-bold">{fmtCompact(data.submission.currentViews)}</p>
                    </div>
                    <div className="bg-background rounded-xl p-3 text-center border border-border/50">
                      <p className="text-xs text-muted-foreground mb-1 flex items-center justify-center gap-1">
                        <TrendingUp className="h-3 w-3" /> Views Gained
                      </p>
                      <p className="font-bold text-green-600">+{fmtCompact(data.submission.viewsGained)}</p>
                    </div>
                    <div className="bg-primary/5 rounded-xl p-3 text-center border border-primary/20">
                      <p className="text-xs text-primary/70 mb-1 flex items-center justify-center gap-1">
                        <IndianRupee className="h-3 w-3" /> Earned
                      </p>
                      <p className="font-bold text-primary">{fmtCurrency(data.submission.earnings)}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="capitalize">Status: {data.submission.status}</Badge>
                </CardContent>
              </Card>
            )}

            {/* Submit Content Section (approved + not yet submitted) */}
            {isApproved && !hasSubmitted && (
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base text-primary">
                    <Upload className="h-5 w-5" /> Submit Your Content
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    You've been approved! Paste your video link below. Make sure it's a{" "}
                    {data.platform === "youtube" ? "YouTube" : data.platform === "instagram" ? "Instagram" : "YouTube or Instagram"} link.
                  </p>
                  <div className="space-y-2">
                    <Label htmlFor="videoUrl">Video URL <span className="text-destructive">*</span></Label>
                    <Input
                      id="videoUrl"
                      placeholder={
                        data.platform === "youtube"
                          ? "https://youtube.com/shorts/..."
                          : data.platform === "instagram"
                          ? "https://instagram.com/reel/..."
                          : "https://youtube.com/shorts/... or https://instagram.com/reel/..."
                      }
                      value={videoUrl}
                      onChange={e => setVideoUrl(e.target.value)}
                    />
                  </div>
                  <Button
                    className="w-full font-bold h-11"
                    onClick={() => submitMutation.mutate()}
                    disabled={!videoUrl.trim() || submitMutation.isPending}
                  >
                    {submitMutation.isPending ? "Submitting..." : "Submit Content →"}
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
