import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  AlertTriangle, ShieldCheck, ShieldOff, ShieldX, Users, Star, Briefcase, RefreshCw,
  Trash2, CheckCircle2,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const token = () => localStorage.getItem("marketplace_token") ?? "";

type Creator = {
  userId: number;
  name: string;
  email: string;
  userStatus: string;
  creatorStatus: string;
  niche: string | null;
  platform: string | null;
  experienceLevel: string | null;
  createdAt: string;
  verifiedAccounts: number;
  approvedCampaigns: number;
  trustScore: number;
};

async function fetchCreators(status: string, page: number): Promise<{ creators: Creator[]; total: number; page: number }> {
  const params = new URLSearchParams({ page: String(page) });
  if (status !== "all") params.set("status", status);
  const r = await fetch(`${BASE}/api/admin/creators?${params}`, { headers: { Authorization: `Bearer ${token()}` } });
  if (!r.ok) throw new Error("Failed to load creators");
  return r.json();
}

async function setStatus(userId: number, status: string) {
  const r = await fetch(`${BASE}/api/admin/creators/${userId}/status`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!r.ok) throw new Error("Failed to update status");
  return r.json();
}

async function removeFromCampaign(applicationId: number) {
  const r = await fetch(`${BASE}/api/admin/applications/${applicationId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token()}` },
  });
  if (!r.ok) throw new Error("Failed to remove");
  return r.json();
}

async function fetchCreatorApplications(userId: number): Promise<{ applications: Array<{ id: number; campaignTitle: string; status: string }> }> {
  const r = await fetch(`${BASE}/api/admin/applications?creatorId=${userId}`, { headers: { Authorization: `Bearer ${token()}` } });
  if (!r.ok) return { applications: [] };
  const data = await r.json();
  return { applications: (data.applications ?? []).filter((a: any) => a.creatorId === userId && a.status === "approved") };
}

function StatusLabel({ status }: { status: string }) {
  if (status === "flagged") return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 bg-orange-50 border border-orange-200 rounded-full px-2.5 py-0.5">
      <AlertTriangle className="h-3 w-3" /> Flagged
    </span>
  );
  if (status === "restricted") return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-full px-2.5 py-0.5">
      <ShieldX className="h-3 w-3" /> Restricted
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 border border-green-200 rounded-full px-2.5 py-0.5">
      <CheckCircle2 className="h-3 w-3" /> Active
    </span>
  );
}

function TrustBar({ score }: { score: number }) {
  const color = score >= 70 ? "bg-green-500" : score >= 40 ? "bg-amber-500" : "bg-red-400";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, score)}%` }} />
      </div>
      <span className="text-xs text-muted-foreground font-medium">{score}/100</span>
    </div>
  );
}

export default function AdminCreators() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [confirmAction, setConfirmAction] = useState<{ userId: number; status: string; name: string } | null>(null);
  const [removeConfirm, setRemoveConfirm] = useState<{ appId: number; creatorName: string; campaignTitle: string } | null>(null);
  const [expandedCreator, setExpandedCreator] = useState<number | null>(null);
  const [creatorApps, setCreatorApps] = useState<Record<number, Array<{ id: number; campaignTitle: string; status: string }>>>({});

  const { data, isPending } = useQuery({
    queryKey: ["admin-creators", statusFilter, page],
    queryFn: () => fetchCreators(statusFilter, page),
  });

  const statusMutation = useMutation({
    mutationFn: ({ userId, status }: { userId: number; status: string }) => setStatus(userId, status),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["admin-creators"] });
      const label = vars.status === "flagged" ? "Flagged" : vars.status === "restricted" ? "Restricted" : "Restored";
      toast({ title: label, description: "Creator status updated successfully." });
      setConfirmAction(null);
    },
    onError: () => toast({ title: "Error", description: "Failed to update status.", variant: "destructive" }),
  });

  const removeMutation = useMutation({
    mutationFn: (appId: number) => removeFromCampaign(appId),
    onSuccess: (_, appId) => {
      setCreatorApps(prev => {
        const updated = { ...prev };
        for (const uid of Object.keys(updated)) {
          updated[Number(uid)] = updated[Number(uid)].filter(a => a.id !== appId);
        }
        return updated;
      });
      toast({ title: "Removed", description: "Creator removed from campaign and earnings blocked." });
      setRemoveConfirm(null);
    },
    onError: () => toast({ title: "Error", description: "Failed to remove.", variant: "destructive" }),
  });

  async function expandCreator(userId: number) {
    if (expandedCreator === userId) { setExpandedCreator(null); return; }
    setExpandedCreator(userId);
    if (!creatorApps[userId]) {
      const data = await fetchCreatorApplications(userId);
      setCreatorApps(prev => ({ ...prev, [userId]: data.applications }));
    }
  }

  const creators = data?.creators ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 20);

  const flagged = creators.filter(c => c.creatorStatus === "flagged").length;
  const restricted = creators.filter(c => c.creatorStatus === "restricted").length;

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Creator Management</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Monitor creator status, flag suspicious accounts, and remove bad actors from campaigns.</p>
          </div>
          <div className="flex gap-3">
            {flagged > 0 && (
              <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-center">
                <p className="font-bold text-lg text-orange-600">{flagged}</p>
                <p className="text-xs text-orange-700">Flagged</p>
              </div>
            )}
            {restricted > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-center">
                <p className="font-bold text-lg text-red-600">{restricted}</p>
                <p className="text-xs text-red-700">Restricted</p>
              </div>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-3 items-center">
          <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
            <SelectTrigger className="w-44 h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Creators</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="flagged">Flagged</SelectItem>
              <SelectItem value="restricted">Restricted</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-sm text-muted-foreground">{total} creator{total !== 1 ? "s" : ""}</span>
        </div>

        {/* Table */}
        {isPending ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="rounded-xl border bg-card p-5 h-20 animate-pulse" />
            ))}
          </div>
        ) : creators.length === 0 ? (
          <div className="rounded-xl border bg-card p-12 text-center">
            <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="font-semibold text-muted-foreground">No creators found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {creators.map(c => (
              <div
                key={c.userId}
                className={`rounded-xl border bg-card overflow-hidden ${c.creatorStatus === "flagged" ? "border-orange-200 bg-orange-50/20" : c.creatorStatus === "restricted" ? "border-red-200 bg-red-50/20" : ""}`}
              >
                <div className="p-4 flex items-start gap-4">
                  {/* Avatar */}
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 font-bold text-sm ${c.creatorStatus === "flagged" ? "bg-orange-100 text-orange-700" : c.creatorStatus === "restricted" ? "bg-red-100 text-red-700" : "bg-primary/10 text-primary"}`}>
                    {c.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{c.name}</span>
                      <StatusLabel status={c.creatorStatus} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{c.email}</p>
                    <div className="flex items-center gap-4 mt-2 flex-wrap">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <ShieldCheck className="h-3.5 w-3.5 text-blue-500" />
                        {c.verifiedAccounts} verified
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Briefcase className="h-3.5 w-3.5 text-violet-500" />
                        {c.approvedCampaigns} campaigns
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-amber-500" />
                        <TrustBar score={c.trustScore} />
                      </div>
                      {c.niche && <span className="text-xs text-muted-foreground capitalize">{c.niche}</span>}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                    {c.creatorStatus !== "flagged" && c.creatorStatus !== "restricted" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 px-3 text-xs text-orange-600 border-orange-200 hover:bg-orange-50"
                        onClick={() => setConfirmAction({ userId: c.userId, status: "flagged", name: c.name })}
                      >
                        <AlertTriangle className="h-3.5 w-3.5 mr-1" /> Flag
                      </Button>
                    )}
                    {c.creatorStatus !== "restricted" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 px-3 text-xs text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => setConfirmAction({ userId: c.userId, status: "restricted", name: c.name })}
                      >
                        <ShieldX className="h-3.5 w-3.5 mr-1" /> Restrict
                      </Button>
                    )}
                    {c.creatorStatus !== "active" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 px-3 text-xs text-green-600 border-green-200 hover:bg-green-50"
                        onClick={() => setConfirmAction({ userId: c.userId, status: "active", name: c.name })}
                      >
                        <RefreshCw className="h-3.5 w-3.5 mr-1" /> Restore
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 px-3 text-xs text-muted-foreground"
                      onClick={() => expandCreator(c.userId)}
                    >
                      Campaigns
                    </Button>
                  </div>
                </div>

                {/* Expanded campaign list */}
                {expandedCreator === c.userId && (
                  <div className="border-t px-4 py-3 bg-muted/30 space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Active Campaign Memberships</p>
                    {!creatorApps[c.userId] ? (
                      <p className="text-sm text-muted-foreground">Loading...</p>
                    ) : creatorApps[c.userId].length === 0 ? (
                      <p className="text-sm text-muted-foreground">No active campaign memberships.</p>
                    ) : (
                      <div className="space-y-2">
                        {creatorApps[c.userId].map(app => (
                          <div key={app.id} className="flex items-center justify-between bg-background rounded-lg px-3 py-2 border">
                            <span className="text-sm font-medium">{app.campaignTitle}</span>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-2.5 text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
                              onClick={() => setRemoveConfirm({ appId: app.id, creatorName: c.name, campaignTitle: app.campaignTitle })}
                            >
                              <Trash2 className="h-3 w-3 mr-1" /> Remove
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
                <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
                <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Confirm status change */}
      <AlertDialog open={!!confirmAction} onOpenChange={open => !open && setConfirmAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.status === "flagged" ? "Flag Creator" :
               confirmAction?.status === "restricted" ? "Restrict Creator" :
               "Restore Creator"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.status === "restricted"
                ? `Restricting "${confirmAction.name}" will prevent them from applying to any campaigns. This action can be reversed.`
                : confirmAction?.status === "flagged"
                ? `Flagging "${confirmAction?.name}" will mark them for review and limit campaign access.`
                : `This will restore "${confirmAction?.name}" to active status.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={confirmAction?.status === "restricted" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}
              onClick={() => confirmAction && statusMutation.mutate({ userId: confirmAction.userId, status: confirmAction.status })}
              disabled={statusMutation.isPending}
            >
              {statusMutation.isPending ? "Updating..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm remove from campaign */}
      <AlertDialog open={!!removeConfirm} onOpenChange={open => !open && setRemoveConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Creator from Campaign</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove <strong>{removeConfirm?.creatorName}</strong> from <strong>"{removeConfirm?.campaignTitle}"</strong> and block any pending earnings for this campaign. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => removeConfirm && removeMutation.mutate(removeConfirm.appId)}
              disabled={removeMutation.isPending}
            >
              {removeMutation.isPending ? "Removing..." : "Remove Creator"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
