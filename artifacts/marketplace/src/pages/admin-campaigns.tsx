import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { IndianRupee, CheckCircle, XCircle, PauseCircle, ChevronLeft, ChevronRight, Users, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { customFetch } from "@workspace/api-client-react";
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

type Campaign = {
  id: number;
  title: string;
  platform: string;
  niche: string;
  budget: number;
  payoutPer1000Views: number;
  status: string;
  createdAt: string;
  brandName: string;
  brandEmail: string;
  applicationCount: number;
};

type CampaignsResponse = {
  campaigns: Campaign[];
  total: number;
  page: number;
  limit: number;
};

function statusStyle(status: string) {
  switch (status) {
    case "active": return "bg-emerald-500/10 text-emerald-700 border-emerald-500/30";
    case "paused": return "bg-amber-500/10 text-amber-700 border-amber-500/30";
    case "rejected": return "bg-red-500/10 text-red-700 border-red-500/30";
    default: return "bg-muted text-muted-foreground";
  }
}

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

export default function AdminCampaigns() {
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<CampaignsResponse>({
    queryKey: ["admin", "campaigns", page],
    queryFn: () => customFetch(`/api/admin/campaigns?page=${page}`),
  });

  const { mutate: approve, isPending: isApproving } = useMutation({
    mutationFn: (id: number) => customFetch(`/api/admin/campaigns/${id}/approve`, { method: "POST" }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] }); toast({ title: "Campaign approved" }); },
    onError: () => toast({ title: "Error approving campaign", variant: "destructive" }),
  });

  const { mutate: reject, isPending: isRejecting } = useMutation({
    mutationFn: (id: number) => customFetch(`/api/admin/campaigns/${id}/reject`, { method: "POST" }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] }); toast({ title: "Campaign rejected" }); },
    onError: () => toast({ title: "Error rejecting campaign", variant: "destructive" }),
  });

  const { mutate: pause, isPending: isPausing } = useMutation({
    mutationFn: (id: number) => customFetch(`/api/admin/campaigns/${id}/pause`, { method: "POST" }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] }); toast({ title: "Campaign paused" }); },
    onError: () => toast({ title: "Error pausing campaign", variant: "destructive" }),
  });

  const { mutate: deleteCampaign, isPending: isDeleting } = useMutation({
    mutationFn: (id: number) => customFetch(`/api/admin/campaigns/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] });
      toast({ title: "Campaign deleted permanently" });
      setDeleteId(null);
    },
    onError: () => { toast({ title: "Error deleting campaign", variant: "destructive" }); setDeleteId(null); },
  });

  const isBusy = isApproving || isRejecting || isPausing || isDeleting;
  const totalPages = Math.ceil((data?.total ?? 0) / (data?.limit ?? 20));

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-5xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campaign Management</h1>
          <p className="text-muted-foreground mt-1">Approve, reject, or pause campaigns</p>
        </div>

        {isError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive font-medium">
            Failed to load campaigns.
          </div>
        )}

        <div className="space-y-3">
          {isLoading ? (
            [1,2,3,4].map(i => <Skeleton key={i} className="h-28 w-full rounded-xl" />)
          ) : (data?.campaigns ?? []).length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center py-16 text-center gap-2">
                <p className="font-semibold">No campaigns yet</p>
              </CardContent>
            </Card>
          ) : (
            (data?.campaigns ?? []).map(campaign => (
              <Card key={campaign.id} className="border-border/50">
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-base truncate">{campaign.title}</h3>
                        <Badge className={statusStyle(campaign.status)}>{campaign.status}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">by {campaign.brandName} · {campaign.platform} · {campaign.niche}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <IndianRupee className="h-3.5 w-3.5" />
                          Budget: {fmt(campaign.budget)}
                        </span>
                        <span className="flex items-center gap-1">
                          <IndianRupee className="h-3.5 w-3.5" />
                          {campaign.payoutPer1000Views}/1K views
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {campaign.applicationCount} applied
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0 flex-wrap">
                      {campaign.status !== "active" && (
                        <Button size="sm" variant="outline" className="gap-1.5 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/10" disabled={isBusy} onClick={() => approve(campaign.id)}>
                          <CheckCircle className="h-3.5 w-3.5" />
                          Approve
                        </Button>
                      )}
                      {campaign.status !== "paused" && campaign.status !== "rejected" && (
                        <Button size="sm" variant="outline" className="gap-1.5 text-amber-500 border-amber-500/30 hover:bg-amber-500/10" disabled={isBusy} onClick={() => pause(campaign.id)}>
                          <PauseCircle className="h-3.5 w-3.5" />
                          Pause
                        </Button>
                      )}
                      {campaign.status !== "rejected" && (
                        <Button size="sm" variant="outline" className="gap-1.5 text-red-500 border-red-500/30 hover:bg-red-500/10" disabled={isBusy} onClick={() => reject(campaign.id)}>
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </Button>
                      )}
                      <Button size="sm" variant="outline" className="gap-1.5 text-red-500 border-red-500/30 hover:bg-red-500/10" disabled={isBusy} onClick={() => setDeleteId(campaign.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Page {page} of {totalPages} · {data?.total ?? 0} campaigns</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <AlertDialog open={deleteId !== null} onOpenChange={open => { if (!open) setDeleteId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this campaign?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the campaign, all applications, and all submissions. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={isDeleting}
              onClick={() => { if (deleteId) deleteCampaign(deleteId); }}
            >
              {isDeleting ? "Deleting..." : "Yes, Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
