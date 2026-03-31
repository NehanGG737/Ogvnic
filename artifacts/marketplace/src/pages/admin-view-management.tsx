import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { customFetch } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import {
  Eye,
  IndianRupee,
  Instagram,
  Youtube,
  Layers,
  CheckCircle2,
  RefreshCw,
  Clock,
} from "lucide-react";

type Submission = {
  id: number;
  creatorName: string;
  campaignTitle: string;
  platform: string;
  instagramUrl: string | null;
  youtubeUrl: string | null;
  videoUrl: string | null;
  instagramViews: number;
  youtubeViews: number;
  totalViews: number;
  earnings: number;
  payoutPer1000Views: number;
  submittedAt: string;
  status: string;
};

function PlatformIcon({ platform }: { platform: string }) {
  if (platform === "instagram") return <Instagram className="h-4 w-4 text-pink-500" />;
  if (platform === "youtube") return <Youtube className="h-4 w-4 text-red-500" />;
  return <Layers className="h-4 w-4 text-primary" />;
}

function SubmissionRow({ sub }: { sub: Submission }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [igViews, setIgViews] = useState(String(sub.instagramViews));
  const [ytViews, setYtViews] = useState(String(sub.youtubeViews));

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      customFetch(`/api/admin/submissions/${sub.id}/update-views`, {
        method: "POST",
        body: JSON.stringify({
          instagramViews: sub.instagramUrl ? parseInt(igViews, 10) || 0 : undefined,
          youtubeViews: sub.youtubeUrl ? parseInt(ytViews, 10) || 0 : undefined,
        }),
      }),
    onSuccess: (res: { totalViews: number; earningsDelta: number }) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "submissions"] });
      toast({
        title: "Views updated",
        description: `${res.totalViews.toLocaleString("en-IN")} total views${res.earningsDelta > 0 ? ` · ₹${res.earningsDelta} credited` : ""}`,
      });
    },
    onError: (err: Error) =>
      toast({ title: "Update failed", description: err.message, variant: "destructive" }),
  });

  const videoUrl = sub.instagramUrl || sub.youtubeUrl || sub.videoUrl;

  const fmtDate = (s: string) =>
    new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <Card className="border-border/60">
      <CardContent className="p-5">
        <div className="flex flex-col gap-4">
          {/* Header row */}
          <div className="flex items-start gap-3">
            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
              {sub.creatorName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-sm">{sub.creatorName}</span>
                <span className="text-muted-foreground text-xs">·</span>
                <span className="text-sm text-muted-foreground truncate">{sub.campaignTitle}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <PlatformIcon platform={sub.platform} />
                <Badge
                  variant="outline"
                  className={`text-xs capitalize ${
                    sub.status === "tracking" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" :
                    "bg-amber-500/10 text-amber-600 border-amber-500/20"
                  }`}
                >
                  {sub.status === "tracking" ? <CheckCircle2 className="h-3 w-3 mr-1" /> : <Clock className="h-3 w-3 mr-1" />}
                  {sub.status}
                </Badge>
                <span className="text-xs text-muted-foreground">{fmtDate(sub.submittedAt)}</span>
              </div>
              {videoUrl && (
                <a
                  href={videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:underline truncate block mt-1 max-w-xs"
                >
                  {videoUrl}
                </a>
              )}
            </div>
          </div>

          {/* View inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-border/40">
            {/* Instagram views */}
            {sub.instagramUrl && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                  <Instagram className="h-3 w-3" /> Instagram Views
                </label>
                <Input
                  type="number"
                  min={0}
                  value={igViews}
                  onChange={e => setIgViews(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>
            )}

            {/* YouTube views */}
            {sub.youtubeUrl && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                  <Youtube className="h-3 w-3" /> YouTube Views
                </label>
                <Input
                  type="number"
                  min={0}
                  value={ytViews}
                  onChange={e => setYtViews(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>
            )}

            {/* If neither platform URL (legacy), show a single input mapped to instagram */}
            {!sub.instagramUrl && !sub.youtubeUrl && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                  <Eye className="h-3 w-3" /> Views
                </label>
                <Input
                  type="number"
                  min={0}
                  value={igViews}
                  onChange={e => setIgViews(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>
            )}

            {/* Stats */}
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Earnings</p>
              <div className="flex items-center gap-3 h-9">
                <div className="flex items-center gap-1 text-sm font-bold text-primary">
                  <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                  {sub.totalViews.toLocaleString("en-IN")}
                </div>
                <div className="flex items-center gap-1 text-sm font-bold text-emerald-600">
                  <IndianRupee className="h-3.5 w-3.5" />
                  {sub.earnings.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>

          {/* Update button */}
          <Button
            size="sm"
            className="w-full sm:w-auto sm:self-end gap-2"
            onClick={() => mutate()}
            disabled={isPending}
          >
            {isPending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {isPending ? "Updating..." : "Update Views"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminViewManagement() {
  const { data, isLoading, isError } = useQuery<Submission[]>({
    queryKey: ["admin", "submissions"],
    queryFn: () => customFetch("/api/admin/submissions"),
    refetchInterval: 60000,
  });

  const submissions = Array.isArray(data) ? data : [];

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">View Management</h1>
          <p className="text-muted-foreground mt-1">
            Manually update view counts for each submitted video. Earnings are calculated automatically.
          </p>
        </div>

        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardContent className="p-4 text-sm text-amber-700 flex items-start gap-2">
            <Clock className="h-4 w-4 mt-0.5 shrink-0" />
            <div>
              <strong>Manual verification window: 12–24 hours.</strong>
              {" "}Creators are notified that views are manually verified. Enter the actual view count from the platform and click Update.
            </div>
          </CardContent>
        </Card>

        {isError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
            Failed to load submissions.
          </div>
        )}

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)}
          </div>
        ) : submissions.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-16 text-center text-muted-foreground">
              <Eye className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No submissions yet</p>
              <p className="text-sm mt-1">Submissions will appear here once creators submit their content.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <CardHeader className="px-0 pb-2 pt-0">
              <CardTitle className="text-sm text-muted-foreground font-medium">
                {submissions.length} submission{submissions.length !== 1 ? "s" : ""} total
              </CardTitle>
            </CardHeader>
            {submissions.map(sub => (
              <SubmissionRow key={sub.id} sub={sub} />
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
