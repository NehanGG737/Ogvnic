import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, XCircle, ExternalLink, Instagram, Youtube, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { customFetch } from "@workspace/api-client-react";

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

type VerificationResponse = {
  accounts: SocialAccount[];
  total: number;
  page: number;
  limit: number;
};

function PlatformIcon({ platform }: { platform: string }) {
  if (platform === "instagram") return <Instagram className="h-4 w-4 text-pink-500" />;
  return <Youtube className="h-4 w-4 text-red-500" />;
}

export default function AdminCreatorVerification() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<VerificationResponse>({
    queryKey: ["admin", "creator-verification", page],
    queryFn: () => customFetch(`/api/admin/creator-verification?page=${page}`).then(r => r.json()),
  });

  const { mutate: verify, isPending: isVerifying } = useMutation({
    mutationFn: (id: number) =>
      customFetch(`/api/admin/creator-verification/${id}/verify`, { method: "POST" }).then(r => r.json()),
    onSuccess: (acc: SocialAccount) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "creator-verification"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast({ title: "Account verified", description: `@${acc.username} on ${acc.platform} is now verified.` });
    },
    onError: () => toast({ title: "Error verifying account", variant: "destructive" }),
  });

  const { mutate: reject, isPending: isRejecting } = useMutation({
    mutationFn: (id: number) =>
      customFetch(`/api/admin/creator-verification/${id}/reject`, { method: "POST" }).then(r => r.json()),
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
    <AdminLayout>
      <div className="space-y-6 max-w-5xl">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Creator Verification</h1>
            <p className="text-muted-foreground mt-0.5">
              Review and verify creator social accounts · {data?.total ?? 0} pending
            </p>
          </div>
        </div>

        {isError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive font-medium">
            Failed to load verification requests.
          </div>
        )}

        <div className="space-y-3">
          {isLoading
            ? [1,2,3].map(i => <Skeleton key={i} className="h-36 rounded-xl" />)
            : (data?.accounts ?? []).length === 0
            ? (
              <Card className="border-border/50">
                <CardContent className="flex flex-col items-center py-16 text-center gap-3">
                  <ShieldCheck className="h-10 w-10 text-emerald-500" />
                  <p className="font-semibold">All verified!</p>
                  <p className="text-sm text-muted-foreground">No pending creator verifications.</p>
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
                      <div className="flex items-center gap-2 mb-1">
                        <PlatformIcon platform={acc.platform} />
                        <span className="font-medium text-sm">@{acc.username}</span>
                        <Badge variant="outline" className="capitalize text-xs">{acc.platform}</Badge>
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
                        <ExternalLink className="h-3 w-3" />
                        View profile
                      </a>
                    </div>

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
                        className="gap-1.5 text-red-600 border-red-200 hover:bg-red-50"
                        disabled={isBusy}
                        onClick={() => reject(acc.id)}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </Button>
                    </div>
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
    </AdminLayout>
  );
}
