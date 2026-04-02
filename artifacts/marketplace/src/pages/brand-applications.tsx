import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  CheckCircle2, XCircle, ChevronDown, Users, ShieldCheck, AlertTriangle, Clock,
  Star, Briefcase, Filter,
} from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const token = () => localStorage.getItem("marketplace_token") ?? "";

type Campaign = { id: number; title: string };
type Application = {
  id: number;
  campaignId: number;
  campaignTitle: string;
  creatorId: number;
  creatorName: string;
  creatorNiche: string | null;
  creatorPlatform: string | null;
  creatorStatus: string;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
  verifiedAccounts: number;
  pastCampaigns: number;
  trustScore: number;
};

async function fetchApplications(campaignId: string, status: string): Promise<{ applications: Application[]; campaigns: Campaign[] }> {
  const params = new URLSearchParams();
  if (campaignId && campaignId !== "all") params.set("campaignId", campaignId);
  if (status && status !== "all") params.set("status", status);
  const r = await fetch(`${BASE}/api/brand/applications?${params}`, { headers: { Authorization: `Bearer ${token()}` } });
  if (!r.ok) throw new Error("Failed to load applications");
  return r.json();
}

async function approveApp(id: number) {
  const r = await fetch(`${BASE}/api/brand/applications/${id}/approve`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
  });
  if (!r.ok) throw new Error("Failed to approve");
  return r.json();
}

async function rejectApp(id: number) {
  const r = await fetch(`${BASE}/api/brand/applications/${id}/reject`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ reason: "Not a fit for this campaign" }),
  });
  if (!r.ok) throw new Error("Failed to reject");
  return r.json();
}

function StatusBadge({ status }: { status: string }) {
  if (status === "approved") return (
    <Badge className="bg-green-100 text-green-700 border-green-200 text-xs font-semibold gap-1">
      <CheckCircle2 className="h-3 w-3" /> Approved
    </Badge>
  );
  if (status === "rejected") return (
    <Badge className="bg-red-100 text-red-700 border-red-200 text-xs font-semibold gap-1">
      <XCircle className="h-3 w-3" /> Rejected
    </Badge>
  );
  return (
    <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs font-semibold gap-1">
      <Clock className="h-3 w-3" /> Pending
    </Badge>
  );
}

function CreatorStatusBadge({ status }: { status: string }) {
  if (status === "flagged") return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 bg-orange-50 border border-orange-200 rounded-full px-2 py-0.5">
      <AlertTriangle className="h-3 w-3" /> Flagged
    </span>
  );
  if (status === "restricted") return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-full px-2 py-0.5">
      <XCircle className="h-3 w-3" /> Restricted
    </span>
  );
  return null;
}

function TrustMeter({ score }: { score: number }) {
  const color = score >= 70 ? "bg-green-500" : score >= 40 ? "bg-amber-500" : "bg-red-400";
  return (
    <div className="flex items-center gap-1.5">
      <div className="h-1.5 w-16 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, score)}%` }} />
      </div>
      <span className="text-xs text-muted-foreground font-medium">{score}</span>
    </div>
  );
}

export default function BrandApplications() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [campaignFilter, setCampaignFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expanded, setExpanded] = useState<number | null>(null);

  const { data, isPending } = useQuery({
    queryKey: ["brand-applications", campaignFilter, statusFilter],
    queryFn: () => fetchApplications(campaignFilter, statusFilter),
  });

  const approveMutation = useMutation({
    mutationFn: approveApp,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brand-applications"] });
      toast({ title: "Approved", description: "Creator has been approved for the campaign." });
    },
    onError: () => toast({ title: "Error", description: "Failed to approve.", variant: "destructive" }),
  });

  const rejectMutation = useMutation({
    mutationFn: rejectApp,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brand-applications"] });
      toast({ title: "Rejected", description: "Application has been rejected." });
    },
    onError: () => toast({ title: "Error", description: "Failed to reject.", variant: "destructive" }),
  });

  const applications = data?.applications ?? [];
  const campaigns = data?.campaigns ?? [];

  const pending = applications.filter(a => a.status === "applied").length;
  const approved = applications.filter(a => a.status === "approved").length;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Applications</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Review and manage creator applications across all your campaigns.</p>
          </div>
          <div className="flex gap-3 text-sm">
            <div className="rounded-xl border bg-card px-4 py-2.5 text-center">
              <p className="font-bold text-lg text-amber-600">{pending}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
            <div className="rounded-xl border bg-card px-4 py-2.5 text-center">
              <p className="font-bold text-lg text-green-600">{approved}</p>
              <p className="text-xs text-muted-foreground">Approved</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
          <Select value={campaignFilter} onValueChange={setCampaignFilter}>
            <SelectTrigger className="w-52 h-9 text-sm">
              <SelectValue placeholder="All Campaigns" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Campaigns</SelectItem>
              {campaigns.map(c => (
                <SelectItem key={c.id} value={String(c.id)}>{c.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40 h-9 text-sm">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="applied">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Content */}
        {isPending ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-xl border bg-card p-5 animate-pulse h-24" />
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="rounded-xl border bg-card p-12 text-center">
            <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="font-semibold text-muted-foreground">No applications yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              {campaigns.length === 0 ? "Create a campaign to start receiving applications." : "Try adjusting your filters."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {applications.map(app => (
              <div
                key={app.id}
                className={`rounded-xl border bg-card overflow-hidden transition-all ${app.creatorStatus === "flagged" ? "border-orange-200" : app.creatorStatus === "restricted" ? "border-red-200" : "border-border"}`}
              >
                {/* Main Row */}
                <div className="p-4 flex items-start gap-4">
                  {/* Avatar */}
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary font-bold text-sm">
                    {app.creatorName.charAt(0).toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-foreground">{app.creatorName}</span>
                      <CreatorStatusBadge status={app.creatorStatus} />
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap text-xs text-muted-foreground">
                      {app.creatorNiche && <span className="capitalize">{app.creatorNiche}</span>}
                      {app.creatorPlatform && <span className="capitalize">• {app.creatorPlatform}</span>}
                      <span className="text-muted-foreground/60">•</span>
                      <span className="text-muted-foreground">{app.campaignTitle}</span>
                    </div>
                    {/* Metrics row */}
                    <div className="flex items-center gap-4 mt-2 flex-wrap">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <ShieldCheck className="h-3.5 w-3.5 text-blue-500" />
                        <span>{app.verifiedAccounts} verified</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Briefcase className="h-3.5 w-3.5 text-violet-500" />
                        <span>{app.pastCampaigns} campaigns</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-amber-500" />
                        <TrustMeter score={app.trustScore} />
                      </div>
                    </div>
                  </div>

                  {/* Right side */}
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={app.status} />
                    {app.status === "applied" && (
                      <div className="flex gap-1.5">
                        <Button
                          size="sm"
                          className="h-8 px-3 text-xs bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => approveMutation.mutate(app.id)}
                          disabled={approveMutation.isPending || rejectMutation.isPending}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 px-3 text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
                          onClick={() => rejectMutation.mutate(app.id)}
                          disabled={approveMutation.isPending || rejectMutation.isPending}
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
                        </Button>
                      </div>
                    )}
                    <button
                      onClick={() => setExpanded(prev => prev === app.id ? null : app.id)}
                      className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors text-muted-foreground"
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform ${expanded === app.id ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                </div>

                {/* Expanded */}
                {expanded === app.id && (
                  <div className="border-t px-4 py-3 bg-muted/30 text-sm space-y-1">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span className="font-medium text-foreground">Applied:</span>
                      <span>{new Date(app.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span>
                    </div>
                    {app.rejectionReason && (
                      <div className="flex items-start gap-2 text-muted-foreground">
                        <span className="font-medium text-foreground">Reason:</span>
                        <span>{app.rejectionReason}</span>
                      </div>
                    )}
                    {app.creatorStatus !== "active" && (
                      <div className="flex items-center gap-2 text-orange-600 font-medium text-xs mt-1">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        This creator has a {app.creatorStatus} status flag from admin review.
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
