import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { IndianRupee, CheckCircle, XCircle, PauseCircle, ChevronLeft, ChevronRight, Users, Megaphone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { customFetch } from "@workspace/api-client-react";

type Campaign = {
  id: number;
  title: string;
  platform: string;
  niche: string;
  budget: number;
  payoutPer1000Views: number;
  deadlineDays: number;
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

const STATUS_TABS = [
  { value: "pending", label: "Pending", color: "text-amber-700" },
  { value: "active", label: "Active", color: "text-emerald-700" },
  { value: "rejected", label: "Rejected", color: "text-red-700" },
  { value: "paused", label: "Paused", color: "text-blue-700" },
];

function statusStyle(status: string) {
  switch (status) {
    case "active": return "bg-emerald-500/10 text-emerald-700 border-emerald-500/30";
    case "paused": return "bg-blue-500/10 text-blue-700 border-blue-500/30";
    case "rejected": return "bg-red-500/10 text-red-700 border-red-500/30";
    case "pending": return "bg-amber-500/10 text-amber-700 border-amber-500/30";
    default: return "bg-muted text-muted-foreground";
  }
}

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

export default function AdminCampaignApproval() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("pending");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<CampaignsResponse>({
    queryKey: ["admin", "campaign-approval", page, statusFilter],
    queryFn: () => customFetch(`/api/admin/campaign-approval?page=${page}&status=${statusFilter}`).then(r => r.json()),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "campaign-approval"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
  };

  const { mutate: approve, isPending: isApproving } = useMutation({
    mutationFn: (id: number) => customFetch(`/api/admin/campaign-approval/${id}/approve`, { method: "POST" }).then(r => r.json()),
    onSuccess: () => { invalidate(); toast({ title: "Campaign approved — now live in Discover" }); },
    onError: () => toast({ title: "Error approving campaign", variant: "destructive" }),
  });

  const { mutate: reject, isPending: isRejecting } = useMutation({
    mutationFn: (id: number) => customFetch(`/api/admin/campaign-approval/${id}/reject`, { method: "POST" }).then(r => r.json()),
    onSuccess: () => { invalidate(); toast({ title: "Campaign rejected" }); },
    onError: () => toast({ title: "Error rejecting campaign", variant: "destructive" }),
  });

  const { mutate: pause, isPending: isPausing } = useMutation({
    mutationFn: (id: number) => customFetch(`/api/admin/campaign-approval/${id}/pause`, { method: "POST" }).then(r => r.json()),
    onSuccess: () => { invalidate(); toast({ title: "Campaign paused" }); },
    onError: () => toast({ title: "Error pausing campaign", variant: "destructive" }),
  });

  const isBusy = isApproving || isRejecting || isPausing;
  const totalPages = Math.ceil((data?.total ?? 0) / (data?.limit ?? 20));

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-5xl">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
            <Megaphone className="h-5 w-5 text-orange-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Campaign Approval</h1>
            <p className="text-muted-foreground mt-0.5">Only approved campaigns appear in Discover</p>
          </div>
        </div>

        {isError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive font-medium">
            Failed to load campaigns.
          </div>
        )}

        {/* Status Tabs */}
        <div className="flex gap-1 bg-muted/50 p-1 rounded-xl w-fit">
          {STATUS_TABS.map(tab => (
            <button
              key={tab.value}
              onClick={() => { setStatusFilter(tab.value); setPage(1); }}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                statusFilter === tab.value
                  ? "bg-background shadow text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {isLoading
            ? [1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)
            : (data?.campaigns ?? []).length === 0
            ? (
              <Card className="border-border/50">
                <CardContent className="flex flex-col items-center py-16 text-center gap-2">
                  <Megaphone className="h-10 w-10 text-muted-foreground/30" />
                  <p className="font-semibold">No {statusFilter} campaigns</p>
                </CardContent>
              </Card>
            )
            : (data?.campaigns ?? []).map(campaign => (
              <Card key={campaign.id} className="border-border/50">
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-base">{campaign.title}</h3>
                        <Badge className={statusStyle(campaign.status)}>{campaign.status}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        by <span className="text-foreground font-medium">{campaign.brandName}</span>
                        {" · "}{campaign.platform} · {campaign.niche} · {campaign.deadlineDays}d deadline
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <IndianRupee className="h-3.5 w-3.5" />
                          Budget: <span className="text-foreground font-medium">{fmt(campaign.budget)}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <IndianRupee className="h-3.5 w-3.5" />
                          <span className="text-foreground font-medium">{campaign.payoutPer1000Views}</span>/1K views
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {campaign.applicationCount} applications
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0 flex-wrap">
                      {campaign.status !== "active" && (
                        <Button size="sm" className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white" disabled={isBusy} onClick={() => approve(campaign.id)}>
                          <CheckCircle className="h-3.5 w-3.5" />
                          Approve
                        </Button>
                      )}
                      {campaign.status === "active" && (
                        <Button size="sm" variant="outline" className="gap-1.5 text-blue-600 border-blue-200 hover:bg-blue-50" disabled={isBusy} onClick={() => pause(campaign.id)}>
                          <PauseCircle className="h-3.5 w-3.5" />
                          Pause
                        </Button>
                      )}
                      {campaign.status !== "rejected" && (
                        <Button size="sm" variant="outline" className="gap-1.5 text-red-600 border-red-200 hover:bg-red-50" disabled={isBusy} onClick={() => reject(campaign.id)}>
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          }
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
    </AdminLayout>
  );
}
