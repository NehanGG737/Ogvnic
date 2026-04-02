import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import {
  useGetBrandCampaigns,
  getGetBrandCampaignsQueryKey,
  useGetCampaignApplications,
  useApproveApplication,
  useRejectApplication,
  customFetch,
} from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  IndianRupee,
  Users,
  PlusCircle,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  Youtube,
  Instagram,
  Layers,
  Pencil,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const REJECTION_REASONS = [
  "Low engagement",
  "Not relevant",
  "Poor content",
  "Other",
];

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

function StatusDot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    active: "bg-green-500",
    paused: "bg-amber-500",
    completed: "bg-gray-400",
    pending: "bg-blue-400 animate-pulse",
  };
  return <span className={`inline-block h-2 w-2 rounded-full ${colors[status] ?? "bg-gray-400"}`} />;
}

function ApplicationStatusBadge({ status }: { status: string }) {
  const config: Record<string, { cls: string; icon: React.ReactNode; label: string }> = {
    applied: { cls: "bg-amber-500/10 text-amber-600 border-amber-500/20", icon: <Clock className="h-3 w-3" />, label: "Pending" },
    approved: { cls: "bg-green-500/10 text-green-600 border-green-500/20", icon: <CheckCircle2 className="h-3 w-3" />, label: "Approved" },
    rejected: { cls: "bg-red-500/10 text-red-600 border-red-500/20", icon: <XCircle className="h-3 w-3" />, label: "Rejected" },
  };
  const c = config[status] ?? config.applied;
  return (
    <Badge variant="outline" className={`gap-1 text-xs ${c.cls}`}>
      {c.icon}
      {c.label}
    </Badge>
  );
}

function ApplicationsPanel({ campaignId, onClose }: { campaignId: number; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [customReason, setCustomReason] = useState("");

  const { data: applications, isLoading } = useGetCampaignApplications(campaignId, {
    query: { queryKey: ["campaignApplications", campaignId] },
  });

  const { mutate: approve, isPending: approving } = useApproveApplication({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["campaignApplications", campaignId] });
        queryClient.invalidateQueries({ queryKey: getGetBrandCampaignsQueryKey() });
        toast({ title: "Application approved ✅" });
      },
    },
  });

  const { mutate: reject, isPending: rejecting } = useRejectApplication({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["campaignApplications", campaignId] });
        queryClient.invalidateQueries({ queryKey: getGetBrandCampaignsQueryKey() });
        setRejectId(null);
        setRejectReason("");
        setCustomReason("");
        toast({ title: "Application rejected" });
      },
    },
  });

  const handleReject = (id: number) => {
    const finalReason = rejectReason === "Other" ? customReason.trim() : rejectReason;
    if (!finalReason) return;
    reject({ id, data: { reason: finalReason } });
  };

  return (
    <div className="space-y-3">
      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2].map(i => <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />)}
        </div>
      ) : !applications || applications.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground text-sm">
          <Users className="h-8 w-8 mx-auto mb-2 opacity-30" />
          No applications yet
        </div>
      ) : (
        applications.map(app => (
          <div key={app.id} className="p-4 rounded-xl border bg-card space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-sm">{app.creatorName}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {app.creatorNiche && <span className="capitalize">{app.creatorNiche}</span>}
                  {app.creatorPlatform && <span> · {app.creatorPlatform}</span>}
                  {" · "}{app.verifiedAccounts} verified account{app.verifiedAccounts !== 1 ? "s" : ""}
                </p>
                <p className="text-xs text-muted-foreground">
                  Applied {new Date(app.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </p>
              </div>
              <ApplicationStatusBadge status={app.status} />
            </div>

            {app.status === "applied" && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1 gap-1"
                  onClick={() => approve({ id: app.id })}
                  disabled={approving || rejecting}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 gap-1 text-destructive hover:text-destructive"
                  onClick={() => { setRejectId(app.id); setRejectReason(""); setCustomReason(""); }}
                  disabled={approving || rejecting}
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Reject
                </Button>
              </div>
            )}

            {app.status === "rejected" && app.rejectionReason && (
              <p className="text-xs text-muted-foreground bg-muted/50 rounded px-3 py-2">
                Reason: {app.rejectionReason}
              </p>
            )}

            {rejectId === app.id && (
              <div className="space-y-2 pt-1 border-t">
                <p className="text-xs font-medium text-muted-foreground">Select rejection reason:</p>
                <Select value={rejectReason} onValueChange={setRejectReason}>
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue placeholder="Choose reason..." />
                  </SelectTrigger>
                  <SelectContent>
                    {REJECTION_REASONS.map(r => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {rejectReason === "Other" && (
                  <Input
                    placeholder="Describe reason..."
                    value={customReason}
                    onChange={e => setCustomReason(e.target.value)}
                    className="h-8 text-sm"
                  />
                )}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="destructive"
                    className="flex-1"
                    onClick={() => handleReject(app.id)}
                    disabled={rejecting || !rejectReason || (rejectReason === "Other" && !customReason.trim())}
                  >
                    {rejecting ? "Rejecting..." : "Confirm Reject"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setRejectId(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default function BrandMyCampaigns() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCampaign, setSelectedCampaign] = useState<{ id: number; title: string } | null>(null);
  const [renamingCampaign, setRenamingCampaign] = useState<{ id: number; title: string } | null>(null);
  const [renameTitle, setRenameTitle] = useState("");

  const { data: campaigns, isLoading } = useGetBrandCampaigns({
    query: { queryKey: getGetBrandCampaignsQueryKey() },
  });

  const { mutate: renameMutate, isPending: renaming } = useMutation({
    mutationFn: ({ id, title }: { id: number; title: string }) =>
      customFetch(`/api/brand/campaigns/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ title }),
        headers: { "Content-Type": "application/json" },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: getGetBrandCampaignsQueryKey() });
      setRenamingCampaign(null);
      setRenameTitle("");
      toast({ title: "Campaign renamed successfully" });
    },
    onError: (err: unknown) => {
      toast({
        title: "Rename failed",
        description: (err as { message?: string })?.message ?? "Could not rename campaign.",
        variant: "destructive",
      });
    },
  });

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">My Campaigns</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Manage your campaigns and review applicants.</p>
          </div>
          <Button
            className="gap-2 rounded-full font-bold"
            onClick={() => navigate("/brand/create-campaign")}
          >
            <PlusCircle className="h-4 w-4" />
            New Campaign
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map(i => <div key={i} className="h-28 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : !campaigns || campaigns.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16 gap-4 text-center">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <PlusCircle className="h-7 w-7" />
              </div>
              <div>
                <p className="font-semibold text-lg">No campaigns yet</p>
                <p className="text-muted-foreground text-sm mt-1">Create your first campaign to start finding creators.</p>
              </div>
              <Button onClick={() => navigate("/brand/create-campaign")} className="rounded-full">
                Create Campaign
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {campaigns.map(campaign => (
              <Card
                key={campaign.id}
                className="border-border/60 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate(`/brand/campaigns/${campaign.id}`)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <StatusDot status={campaign.status} />
                        <h3 className="font-bold text-base truncate">{campaign.title}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-1 mb-3">{campaign.description}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        <PlatformBadge platform={campaign.platform} />
                        <Badge variant="outline" className="text-xs capitalize">{campaign.niche}</Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <IndianRupee className="h-3 w-3" />
                          {fmt(campaign.budget)} budget
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ₹{campaign.payoutPer1000Views}/1K views
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {campaign.deadlineDays}-day deadline
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex items-center gap-1 text-sm font-semibold text-primary">
                        <Users className="h-4 w-4" />
                        {campaign.applicationCount}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setRenamingCampaign({ id: campaign.id, title: campaign.title });
                            setRenameTitle(campaign.title);
                          }}
                          className="h-7 w-7 flex items-center justify-center rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                          title="Rename campaign"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  </div>
                  {campaign.status === "pending" && (
                    <div className="mt-3 pt-3 border-t border-border/50 flex items-center gap-2 text-xs text-blue-600">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        <span className="font-semibold">Under review</span> — your campaign is awaiting admin approval before creators can discover it.
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Applications panel dialog */}
      <Dialog
        open={!!selectedCampaign}
        onOpenChange={open => { if (!open) setSelectedCampaign(null); }}
      >
        <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              {selectedCampaign?.title}
            </DialogTitle>
          </DialogHeader>
          {selectedCampaign && (
            <ApplicationsPanel
              campaignId={selectedCampaign.id}
              onClose={() => setSelectedCampaign(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Rename campaign dialog */}
      <Dialog
        open={!!renamingCampaign}
        onOpenChange={open => { if (!open) { setRenamingCampaign(null); setRenameTitle(""); } }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-5 w-5 text-primary" />
              Rename Campaign
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Label htmlFor="rename-title">New Campaign Title</Label>
            <Input
              id="rename-title"
              value={renameTitle}
              onChange={e => setRenameTitle(e.target.value)}
              placeholder="Enter new campaign name..."
              maxLength={120}
              onKeyDown={e => {
                if (e.key === "Enter" && renameTitle.trim().length >= 3) {
                  renameMutate({ id: renamingCampaign!.id, title: renameTitle });
                }
              }}
            />
            <p className="text-xs text-muted-foreground">3–120 characters</p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => { setRenamingCampaign(null); setRenameTitle(""); }}
              disabled={renaming}
            >
              Cancel
            </Button>
            <Button
              onClick={() => renameMutate({ id: renamingCampaign!.id, title: renameTitle })}
              disabled={renaming || renameTitle.trim().length < 3}
            >
              {renaming ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
