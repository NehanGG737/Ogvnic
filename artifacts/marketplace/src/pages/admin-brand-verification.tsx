import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, XCircle, ExternalLink, Rocket, Globe, Linkedin, Phone, ChevronLeft, ChevronRight, BadgeCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { customFetch } from "@workspace/api-client-react";

type BrandProfile = {
  id: number;
  businessType: string | null;
  niche: string | null;
  website: string | null;
  linkedinUrl: string | null;
  phone: string | null;
  verificationStatus: string;
  isVerified: boolean;
  logoUrl: string | null;
  createdAt: string;
  userId: number;
  brandName: string;
  brandEmail: string;
};

type BrandResponse = {
  brands: BrandProfile[];
  total: number;
  page: number;
  limit: number;
};

function statusBadge(status: string) {
  switch (status) {
    case "approved": return <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-500/30">Approved</Badge>;
    case "rejected": return <Badge className="bg-red-500/10 text-red-700 border-red-500/30">Rejected</Badge>;
    default: return <Badge className="bg-amber-500/10 text-amber-700 border-amber-500/30">Pending</Badge>;
  }
}

export default function AdminBrandVerification() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<BrandResponse>({
    queryKey: ["admin", "brand-verification", page],
    queryFn: () => customFetch(`/api/admin/brand-verification?page=${page}`),
  });

  const { mutate: approve, isPending: isApproving } = useMutation({
    mutationFn: (id: number) =>
      customFetch(`/api/admin/brand-verification/${id}/approve`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "brand-verification"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast({ title: "Brand approved", description: "Brand can now create campaigns." });
    },
    onError: () => toast({ title: "Error approving brand", variant: "destructive" }),
  });

  const { mutate: reject, isPending: isRejecting } = useMutation({
    mutationFn: (id: number) =>
      customFetch(`/api/admin/brand-verification/${id}/reject`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "brand-verification"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast({ title: "Brand rejected" });
    },
    onError: () => toast({ title: "Error rejecting brand", variant: "destructive" }),
  });

  const { mutate: toggleVerify, isPending: isTogglingVerify } = useMutation({
    mutationFn: (id: number) =>
      customFetch(`/api/admin/brands/${id}/toggle-verify`, { method: "POST" }),
    onSuccess: (data: { isVerified: boolean }) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "brand-verification"] });
      toast({ title: data.isVerified ? "Brand verified ✓" : "Verification removed", description: data.isVerified ? "A verified tick will appear on their campaigns." : "" });
    },
    onError: () => toast({ title: "Error updating verification", variant: "destructive" }),
  });

  const isBusy = isApproving || isRejecting || isTogglingVerify;
  const totalPages = Math.ceil((data?.total ?? 0) / (data?.limit ?? 20));

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-5xl">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
            <Rocket className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Brand Verification</h1>
            <p className="text-muted-foreground mt-0.5">Approve brands before they can create campaigns · {data?.total ?? 0} total</p>
          </div>
        </div>

        {isError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive font-medium">
            Failed to load brands.
          </div>
        )}

        <div className="space-y-3">
          {isLoading
            ? [1,2,3].map(i => <Skeleton key={i} className="h-40 rounded-xl" />)
            : (data?.brands ?? []).length === 0
            ? (
              <Card className="border-border/50">
                <CardContent className="flex flex-col items-center py-16 text-center gap-3">
                  <Rocket className="h-10 w-10 text-purple-400" />
                  <p className="font-semibold">No brands registered yet</p>
                  <p className="text-sm text-muted-foreground">Brand profiles will appear here for review.</p>
                </CardContent>
              </Card>
            )
            : (data?.brands ?? []).map(brand => (
              <Card key={brand.id} className="border-border/50">
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        {brand.logoUrl ? (
                          <img src={brand.logoUrl} alt={brand.brandName} className="h-9 w-9 rounded-lg object-cover border border-border shrink-0" />
                        ) : (
                          <div className="h-9 w-9 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-600 font-bold shrink-0">
                            {brand.brandName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="font-semibold">{brand.brandName}</p>
                            {brand.isVerified && <BadgeCheck className="h-4 w-4 text-blue-500" />}
                          </div>
                          <p className="text-xs text-muted-foreground">{brand.brandEmail}</p>
                        </div>
                        <div className="ml-auto">{statusBadge(brand.verificationStatus)}</div>
                      </div>

                      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
                        {brand.businessType && (
                          <div className="text-muted-foreground">
                            Type: <span className="text-foreground font-medium">{brand.businessType}</span>
                          </div>
                        )}
                        {brand.niche && (
                          <div className="text-muted-foreground">
                            Niche: <span className="text-foreground font-medium">{brand.niche}</span>
                          </div>
                        )}
                        {brand.phone && (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            <span className="text-foreground">{brand.phone}</span>
                          </div>
                        )}
                        {brand.website && (
                          <a href={brand.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary hover:underline">
                            <Globe className="h-3 w-3" />
                            Website
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {brand.linkedinUrl && (
                          <a href={brand.linkedinUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary hover:underline">
                            <Linkedin className="h-3 w-3" />
                            LinkedIn
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 shrink-0 items-start sm:items-center">
                      {brand.verificationStatus === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                            disabled={isBusy}
                            onClick={() => approve(brand.id)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 text-red-500 border-red-500/30 hover:bg-red-500/10"
                            disabled={isBusy}
                            onClick={() => reject(brand.id)}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </div>
                      )}
                      <Button
                        size="sm"
                        variant={brand.isVerified ? "outline" : "default"}
                        className={`gap-1.5 ${brand.isVerified ? "text-blue-400 border-blue-500/30 hover:bg-blue-500/10" : "bg-blue-600 hover:bg-blue-700 text-white"}`}
                        disabled={isBusy}
                        onClick={() => toggleVerify(brand.id)}
                      >
                        <BadgeCheck className="h-3.5 w-3.5" />
                        {brand.isVerified ? "Remove Tick" : "Add Verified Tick"}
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
            <p className="text-sm text-muted-foreground">Page {page} of {totalPages} · {data?.total ?? 0} brands</p>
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
