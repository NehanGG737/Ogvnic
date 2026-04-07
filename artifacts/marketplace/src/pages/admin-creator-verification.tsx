import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle2, XCircle, ExternalLink, Instagram, Youtube,
  ChevronLeft, ChevronRight, ShieldCheck, Clock, BadgeCheck,
  UserCheck, CalendarDays, Layers,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { customFetch } from "@workspace/api-client-react";

// ─── Types ─────────────────────────────────────────────────────────────────

type CreatorAccount = {
  userId: number;
  name: string;
  email: string;
  userStatus: string;
  createdAt: string;
  niche: string | null;
  niches: string | null;
  platform: string | null;
  experienceLevel: string | null;
  onboardingCompleted: boolean;
  creatorStatus: string;
  verificationStatus: string;
};

type CreatorAccountsResponse = {
  creators: CreatorAccount[];
  total: number;
  page: number;
  limit: number;
};

type SocialAccount = {
  id: number;
  platform: string;
  username: string;
  profileLink: string;
  verificationCode: string | null;
  verified: boolean;
  createdAt: string;
  userId: number;
  creatorName: string;
  creatorEmail: string;
};

type SocialAccountsResponse = {
  accounts: SocialAccount[];
  total: number;
  page: number;
  limit: number;
};

// ─── Helpers ───────────────────────────────────────────────────────────────

function PlatformIcon({ platform }: { platform: string }) {
  if (platform === "instagram") return <Instagram className="h-4 w-4 text-pink-500" />;
  return <Youtube className="h-4 w-4 text-red-500" />;
}

function VerificationStatusBadge({ status }: { status: string }) {
  if (status === "approved") return (
    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1">
      <CheckCircle2 className="h-3 w-3" />Approved
    </Badge>
  );
  if (status === "rejected") return (
    <Badge className="bg-red-500/10 text-red-400 border-red-500/20 gap-1">
      <XCircle className="h-3 w-3" />Rejected
    </Badge>
  );
  return (
    <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 gap-1">
      <Clock className="h-3 w-3" />Pending
    </Badge>
  );
}

const CREATOR_STATUS_TABS = [
  { value: "pending", label: "Pending", icon: Clock, color: "text-amber-400" },
  { value: "approved", label: "Approved", icon: CheckCircle2, color: "text-emerald-400" },
  { value: "rejected", label: "Rejected", icon: XCircle, color: "text-red-400" },
];

const SOCIAL_STATUS_TABS = [
  { value: "false", label: "Pending", icon: Clock, color: "text-amber-400" },
  { value: "true", label: "Verified", icon: BadgeCheck, color: "text-emerald-400" },
];

// ─── Creator Accounts Section ──────────────────────────────────────────────

function CreatorAccountsSection() {
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<CreatorAccountsResponse>({
    queryKey: ["admin", "creator-accounts", status, page],
    queryFn: () => customFetch(`/api/admin/creator-accounts?status=${status}&page=${page}`),
    refetchInterval: 15000,
  });

  const { mutate: approve, isPending: isApproving } = useMutation({
    mutationFn: (userId: number) =>
      customFetch(`/api/admin/creator-accounts/${userId}/approve`, { method: "POST" }),
    onSuccess: (res: { userId: number; verificationStatus: string }) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "creator-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast({ title: "Creator approved", description: "Creator account has been approved." });
    },
    onError: () => toast({ title: "Error approving creator", variant: "destructive" }),
  });

  const { mutate: reject, isPending: isRejecting } = useMutation({
    mutationFn: (userId: number) =>
      customFetch(`/api/admin/creator-accounts/${userId}/reject`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "creator-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast({ title: "Creator rejected" });
    },
    onError: () => toast({ title: "Error rejecting creator", variant: "destructive" }),
  });

  const isBusy = isApproving || isRejecting;
  const totalPages = Math.ceil((data?.total ?? 0) / (data?.limit ?? 20));

  return (
    <div className="space-y-4">
      {/* Status tabs */}
      <div className="flex gap-1 bg-muted/40 p-1 rounded-xl w-fit border border-border/40">
        {CREATOR_STATUS_TABS.map(({ value, label, icon: Icon, color }) => (
          <button
            key={value}
            onClick={() => { setStatus(value); setPage(1); }}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              status === value
                ? "bg-card shadow text-foreground border border-border/40"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className={`h-3.5 w-3.5 ${status === value ? color : ""}`} />
            {label}
            {!isLoading && data && status === value && (
              <span className={`ml-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full ${
                value === "pending" ? "bg-amber-500/15 text-amber-400"
                : value === "approved" ? "bg-emerald-500/15 text-emerald-400"
                : "bg-red-500/15 text-red-400"
              }`}>
                {data.total}
              </span>
            )}
          </button>
        ))}
      </div>

      {isError && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive font-medium">
          Failed to load creators.
        </div>
      )}

      <div className="space-y-3">
        {isLoading
          ? [1,2,3].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)
          : (data?.creators ?? []).length === 0
          ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center py-14 text-center gap-3">
                <UserCheck className="h-10 w-10 text-muted-foreground/30" />
                <p className="font-semibold">No {status} creators</p>
                <p className="text-sm text-muted-foreground">
                  {status === "pending" ? "All creator accounts have been reviewed." : `No ${status} creator accounts yet.`}
                </p>
              </CardContent>
            </Card>
          )
          : (data?.creators ?? []).map(creator => (
            <Card key={creator.userId} className="border-border/50">
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Avatar + info */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg border border-primary/20 shrink-0">
                      {creator.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <p className="font-semibold">{creator.name}</p>
                        <VerificationStatusBadge status={creator.verificationStatus} />
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{creator.email}</p>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 space-y-1">
                    {(creator.niches || creator.niche) && (
                      <p className="text-xs text-muted-foreground">
                        Niches: <span className="text-foreground font-medium">{creator.niches ?? creator.niche}</span>
                      </p>
                    )}
                    {creator.platform && (
                      <p className="text-xs text-muted-foreground">
                        Platform: <span className="text-foreground font-medium capitalize">{creator.platform}</span>
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" />
                      Joined {new Date(creator.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                    {!creator.onboardingCompleted && (
                      <p className="text-xs text-amber-400">⚠ Onboarding incomplete</p>
                    )}
                  </div>

                  {/* Actions */}
                  {status === "pending" && (
                    <div className="flex gap-2 shrink-0 items-center">
                      <Button
                        size="sm"
                        className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                        disabled={isBusy}
                        onClick={() => approve(creator.userId)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 text-red-500 border-red-500/30 hover:bg-red-500/10"
                        disabled={isBusy}
                        onClick={() => reject(creator.userId)}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </Button>
                    </div>
                  )}
                  {status === "approved" && (
                    <div className="flex gap-2 shrink-0 items-center">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 text-red-500 border-red-500/30 hover:bg-red-500/10"
                        disabled={isBusy}
                        onClick={() => reject(creator.userId)}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Revoke
                      </Button>
                    </div>
                  )}
                  {status === "rejected" && (
                    <div className="flex gap-2 shrink-0 items-center">
                      <Button
                        size="sm"
                        className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                        disabled={isBusy}
                        onClick={() => approve(creator.userId)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        }
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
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
  );
}

// ─── Social Accounts Section ───────────────────────────────────────────────

function SocialAccountsSection() {
  const [verifiedFilter, setVerifiedFilter] = useState("false");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<SocialAccountsResponse>({
    queryKey: ["admin", "creator-verification", verifiedFilter, page],
    queryFn: () =>
      customFetch(`/api/admin/creator-verification?page=${page}&verified=${verifiedFilter}`),
    refetchInterval: 15000,
  });

  const { mutate: verify, isPending: isVerifying } = useMutation({
    mutationFn: (id: number) =>
      customFetch(`/api/admin/creator-verification/${id}/verify`, { method: "POST" }),
    onSuccess: (acc: SocialAccount) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "creator-verification"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast({ title: "Account verified", description: `@${acc.username} on ${acc.platform} is now verified.` });
    },
    onError: () => toast({ title: "Error verifying account", variant: "destructive" }),
  });

  const { mutate: reject, isPending: isRejecting } = useMutation({
    mutationFn: (id: number) =>
      customFetch(`/api/admin/creator-verification/${id}/reject`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "creator-verification"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast({ title: "Account rejected and removed" });
    },
    onError: () => toast({ title: "Error rejecting account", variant: "destructive" }),
  });

  const isBusy = isVerifying || isRejecting;
  const totalPages = Math.ceil((data?.total ?? 0) / (data?.limit ?? 20));

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Creators add a code to their social bio — verify they placed it correctly here.
      </p>

      {/* Status tabs */}
      <div className="flex gap-1 bg-muted/40 p-1 rounded-xl w-fit border border-border/40">
        {SOCIAL_STATUS_TABS.map(({ value, label, icon: Icon, color }) => (
          <button
            key={value}
            onClick={() => { setVerifiedFilter(value); setPage(1); }}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              verifiedFilter === value
                ? "bg-card shadow text-foreground border border-border/40"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className={`h-3.5 w-3.5 ${verifiedFilter === value ? color : ""}`} />
            {label}
            {!isLoading && data && verifiedFilter === value && (
              <span className={`ml-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full ${
                value === "false" ? "bg-amber-500/15 text-amber-400" : "bg-emerald-500/15 text-emerald-400"
              }`}>
                {data.total}
              </span>
            )}
          </button>
        ))}
      </div>

      {isError && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive font-medium">
          Failed to load social accounts.
        </div>
      )}

      <div className="space-y-3">
        {isLoading
          ? [1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)
          : (data?.accounts ?? []).length === 0
          ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center py-14 text-center gap-3">
                {verifiedFilter === "false" ? (
                  <>
                    <ShieldCheck className="h-10 w-10 text-emerald-500" />
                    <p className="font-semibold">All clear!</p>
                    <p className="text-sm text-muted-foreground">No pending social account verifications.</p>
                  </>
                ) : (
                  <>
                    <BadgeCheck className="h-10 w-10 text-muted-foreground/30" />
                    <p className="font-semibold">No verified accounts yet</p>
                  </>
                )}
              </CardContent>
            </Card>
          )
          : (data?.accounts ?? []).map(acc => (
            <Card key={acc.id} className="border-border/50">
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20 shrink-0">
                      {acc.creatorName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold">{acc.creatorName}</p>
                      <p className="text-xs text-muted-foreground truncate">{acc.creatorEmail}</p>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <PlatformIcon platform={acc.platform} />
                      <span className="font-medium text-sm">@{acc.username}</span>
                      <Badge variant="outline" className="capitalize text-xs">{acc.platform}</Badge>
                      {acc.verified && (
                        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs gap-1">
                          <CheckCircle2 className="h-3 w-3" />Verified
                        </Badge>
                      )}
                    </div>
                    {acc.verificationCode && (
                      <div className="text-xs text-muted-foreground">
                        Code: <span className="font-mono font-medium text-foreground">{acc.verificationCode}</span>
                      </div>
                    )}
                    <a
                      href={acc.profileLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-primary flex items-center gap-1 mt-1 hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />View profile
                    </a>
                  </div>

                  {verifiedFilter === "false" && (
                    <div className="flex gap-2 shrink-0 items-center">
                      <Button
                        size="sm"
                        className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                        disabled={isBusy}
                        onClick={() => verify(acc.id)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verify
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 text-red-500 border-red-500/30 hover:bg-red-500/10"
                        disabled={isBusy}
                        onClick={() => reject(acc.id)}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        }
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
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
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────

const MAIN_TABS = [
  { value: "accounts", label: "Creator Accounts", icon: UserCheck, desc: "Approve or reject new creator registrations" },
  { value: "social", label: "Social Accounts", icon: Layers, desc: "Verify social profiles via bio code" },
];

export default function AdminCreatorVerification() {
  const [mainTab, setMainTab] = useState<"accounts" | "social">("accounts");

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-5xl">
        {/* Page Header */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-blue-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Creator Verification</h1>
            <p className="text-muted-foreground mt-0.5">Manage creator accounts and social profile verification</p>
          </div>
        </div>

        {/* Main Tabs */}
        <div className="flex gap-1 bg-muted/40 p-1 rounded-xl border border-border/40 w-fit">
          {MAIN_TABS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setMainTab(value as "accounts" | "social")}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                mainTab === value
                  ? "bg-card shadow text-foreground border border-border/40"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className={`h-4 w-4 ${mainTab === value ? "text-primary" : ""}`} />
              {label}
            </button>
          ))}
        </div>

        {/* Active Tab Description */}
        <p className="text-sm text-muted-foreground -mt-2">
          {MAIN_TABS.find(t => t.value === mainTab)?.desc}
        </p>

        {/* Content */}
        {mainTab === "accounts" ? <CreatorAccountsSection /> : <SocialAccountsSection />}
      </div>
    </AdminLayout>
  );
}
