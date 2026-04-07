import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  useListCampaigns,
  useApplyToCampaign,
  useGetMe,
  getGetMeQueryKey,
  customFetch,
} from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import {
  Megaphone,
  ChevronDown,
  Video,
  Scissors,
  ShieldCheck,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { CampaignCard, CampaignCardSkeleton, type CampaignCardData } from "@/components/campaign-card";

export default function Discover() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [page, setPage] = useState(1);
  const [allCampaigns, setAllCampaigns] = useState<CampaignCardData[]>([]);
  const [applyingId, setApplyingId] = useState<number | null>(null);
  const [contentTypeFilter, setContentTypeFilter] = useState<"all" | "ugc" | "clipping">("all");
  const limit = 12;

  const { data: me } = useGetMe({ query: { queryKey: getGetMeQueryKey(), retry: false } });

  const { data: socialAccounts = [] } = useQuery<Array<{ id: number; verified: boolean }>>({
    queryKey: ["creator-social-accounts"],
    queryFn: () => customFetch("/api/creator/accounts"),
    enabled: me?.role === "creator",
    retry: false,
  });

  const isCreator = me?.role === "creator";
  const hasVerifiedAccount = socialAccounts.some(a => a.verified);

  const { data, isLoading, isFetching } = useListCampaigns(
    { page, limit },
    {
      query: {
        queryKey: ["campaigns", page],
        onSuccess: (data: { campaigns: CampaignCardData[] }) => {
          setAllCampaigns(prev => {
            const ids = new Set(prev.map(c => c.id));
            const newOnes = data.campaigns.filter((c: CampaignCardData) => !ids.has(c.id));
            return [...prev, ...newOnes];
          });
        },
      },
    }
  );

  const { mutate: applyMutate } = useApplyToCampaign({
    mutation: {
      onMutate: ({ id }) => setApplyingId(id),
      onSuccess: (_, { id }) => {
        setApplyingId(null);
        setAllCampaigns(prev =>
          prev.map(c => c.id === id ? { ...c, hasApplied: true, applicationStatus: "applied" } : c)
        );
        toast({ title: "Applied! 🎉", description: "The brand will review your profile." });
      },
      onError: (err: unknown, { id }) => {
        setApplyingId(null);
        toast({
          title: "Couldn't apply",
          description: (err as { message?: string })?.message ?? "Could not apply. Try again.",
          variant: "destructive",
        });
      },
    },
  });

  const hasMore = data ? allCampaigns.length < data.total : false;
  const rawCampaigns = allCampaigns.length > 0 ? allCampaigns : (data?.campaigns ?? []);
  const displayCampaigns = contentTypeFilter === "all"
    ? rawCampaigns
    : rawCampaigns.filter(c => c.contentType === contentTypeFilter);

  function handleApply(id: number) {
    if (isCreator && !hasVerifiedAccount) {
      toast({
        title: "Verification required",
        description: "Connect and verify your YouTube or Instagram account to apply.",
      });
      navigate("/accounts");
      return;
    }
    applyMutate({ id });
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Verification banner */}
        {isCreator && !hasVerifiedAccount && (
          <div className="flex items-center gap-4 rounded-2xl border border-amber-500/20 bg-amber-500/8 px-5 py-4">
            <div className="h-10 w-10 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0 text-amber-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-amber-300 text-sm">Verify your account to apply</p>
              <p className="text-xs text-amber-400/80 mt-0.5">
                Connect your YouTube or Instagram and get verified — then you can apply to any campaign.
              </p>
            </div>
            <Button
              size="sm"
              className="shrink-0 rounded-full bg-amber-500 hover:bg-amber-600 text-white font-bold px-4"
              onClick={() => navigate("/accounts")}
            >
              Verify Now
            </Button>
          </div>
        )}

        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">All Campaigns</h1>
            <p className="text-muted-foreground mt-1">Find brand campaigns that match your content style.</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 rounded-full shrink-0">
                {contentTypeFilter === "ugc" ? "🎬 UGC" : contentTypeFilter === "clipping" ? "✂ Clipping" : "All Types"}
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => { setContentTypeFilter("all"); setAllCampaigns([]); setPage(1); }}>
                All Content Types
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setContentTypeFilter("ugc"); setAllCampaigns([]); setPage(1); }}>
                <Video className="h-3.5 w-3.5 mr-2 text-violet-600" /> UGC
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setContentTypeFilter("clipping"); setAllCampaigns([]); setPage(1); }}>
                <Scissors className="h-3.5 w-3.5 mr-2 text-pink-600" /> Clipping
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {isLoading && allCampaigns.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array(8).fill(0).map((_, i) => <CampaignCardSkeleton key={i} />)}
          </div>
        ) : displayCampaigns.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <Megaphone className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold">No campaigns yet</h2>
              <p className="text-muted-foreground max-w-sm mt-1">
                Brand campaigns will appear here once they go live. Check back soon.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {displayCampaigns.map(campaign => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  onApply={handleApply}
                  applying={applyingId === campaign.id}
                  onView={(id) => navigate(`/campaign/${id}`)}
                />
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center pt-4">
                <Button
                  variant="outline"
                  className="gap-2 rounded-full"
                  onClick={() => setPage(p => p + 1)}
                  disabled={isFetching}
                >
                  <ChevronDown className="h-4 w-4" />
                  {isFetching ? "Loading..." : "Load More"}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
