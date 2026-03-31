import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, Instagram, Youtube, MonitorPlay } from "lucide-react";
import { customFetch } from "@workspace/api-client-react";

type Application = {
  id: number;
  status: string;
  createdAt: string;
  rejectionReason: string | null;
  campaignId: number;
  campaignTitle: string;
  campaignPlatform: string;
  creatorId: number;
  creatorName: string;
  creatorEmail: string;
};

type ApplicationsResponse = {
  applications: Application[];
  total: number;
  page: number;
  limit: number;
};

function statusStyle(status: string) {
  switch (status) {
    case "approved": return "bg-emerald-500/10 text-emerald-700 border-emerald-500/30";
    case "rejected": return "bg-red-500/10 text-red-700 border-red-500/30";
    case "applied": return "bg-blue-500/10 text-blue-700 border-blue-500/30";
    default: return "bg-muted text-muted-foreground";
  }
}

function PlatformIcon({ platform }: { platform: string }) {
  if (platform === "instagram") return <Instagram className="h-4 w-4 text-pink-500" />;
  if (platform === "youtube") return <Youtube className="h-4 w-4 text-red-500" />;
  return <MonitorPlay className="h-4 w-4 text-muted-foreground" />;
}

export default function AdminApplications() {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useQuery<ApplicationsResponse>({
    queryKey: ["admin", "applications", page],
    queryFn: () => customFetch(`/api/admin/applications?page=${page}`).then(r => r.json()),
  });

  const totalPages = Math.ceil((data?.total ?? 0) / (data?.limit ?? 20));

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-5xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Application Monitor</h1>
          <p className="text-muted-foreground mt-1">View all campaign applications across the platform</p>
        </div>

        {isError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive font-medium">
            Failed to load applications.
          </div>
        )}

        <Card className="border-border/50">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
            </div>
          ) : (data?.applications ?? []).length === 0 ? (
            <CardContent className="flex flex-col items-center py-16 text-center gap-2">
              <p className="font-semibold">No applications yet</p>
            </CardContent>
          ) : (
            <div className="divide-y">
              {(data?.applications ?? []).map(app => (
                <div key={app.id} className="flex items-center gap-4 p-4">
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20 shrink-0">
                    {app.creatorName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{app.creatorName}</p>
                    <p className="text-xs text-muted-foreground truncate">{app.creatorEmail}</p>
                  </div>
                  <div className="flex-1 min-w-0 hidden sm:block">
                    <div className="flex items-center gap-1.5">
                      <PlatformIcon platform={app.campaignPlatform} />
                      <p className="text-sm font-medium truncate">{app.campaignTitle}</p>
                    </div>
                    <p className="text-xs text-muted-foreground capitalize">{app.campaignPlatform}</p>
                  </div>
                  <Badge className={statusStyle(app.status)}>{app.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Page {page} of {totalPages} · {data?.total ?? 0} applications</p>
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
