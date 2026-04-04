import { useState } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  useListCampaigns,
  useApplyToCampaign,
  useGetMe,
  getGetMeQueryKey,
  customFetch,
} from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Youtube,
  Instagram,
  Layers,
  Clock,
  CheckCircle2,
  Megaphone,
  ChevronDown,
  Clock3,
  Users,
  Scissors,
  Video,
  ShieldCheck,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

// Niche → gradient for banner backgrounds
const NICHE_GRADIENTS: Record<string, string> = {
  fitness: "from-orange-500 via-red-600 to-red-800",
  tech: "from-blue-500 via-indigo-600 to-indigo-800",
  gaming: "from-violet-500 via-purple-600 to-purple-900",
  education: "from-sky-400 via-blue-500 to-cyan-700",
  finance: "from-emerald-500 via-teal-600 to-teal-800",
  lifestyle: "from-purple-400 via-violet-500 to-indigo-700",
  entertainment: "from-pink-500 via-rose-500 to-orange-600",
  ai: "from-cyan-500 via-blue-600 to-indigo-700",
  crypto: "from-amber-400 via-orange-500 to-yellow-600",
  business: "from-slate-500 via-gray-600 to-zinc-700",
  other: "from-slate-600 via-slate-700 to-slate-900",
};

function getBannerGradient(niche: string, platform: string) {
  return NICHE_GRADIENTS[niche?.toLowerCase()] ??
    (platform === "youtube" ? "from-red-600 via-red-700 to-red-900"
    : platform === "instagram" ? "from-pink-500 via-purple-600 to-purple-800"
    : "from-slate-600 via-slate-700 to-slate-900");
}

type Campaign = {
  id: number;
  brandName: string;
  brandLogoUrl?: string | null;
  brandVerified?: boolean;
  title: string;
  description: string;
  platform: string;
  niche: string;
  budget: number;
  payoutPer1000Views: number;
  deadlineDays: number;
  applicationCount: number;
  hasApplied: boolean;
  applicationStatus: string | null;
  contentType: "ugc" | "clipping";
  bannerUrl?: string | null;
  totalSpent?: number;
};

function PlatformIcons({ platform }: { platform: string }) {
  return (
    <div className="flex items-center gap-1">
      {(platform === "youtube" || platform === "both") && (
        <div className="h-6 w-6 rounded bg-black/40 backdrop-blur-sm flex items-center justify-center">
          <Youtube className="h-3.5 w-3.5 text-white" />
        </div>
      )}
      {(platform === "instagram" || platform === "both") && (
        <div className="h-6 w-6 rounded bg-black/40 backdrop-blur-sm flex items-center justify-center">
          <Instagram className="h-3.5 w-3.5 text-white" />
        </div>
      )}
      {platform === "both" && (
        <div className="h-6 w-6 rounded bg-black/40 backdrop-blur-sm flex items-center justify-center">
          <Layers className="h-3.5 w-3.5 text-white" />
        </div>
      )}
    </div>
  );
}

function CampaignCard({ campaign, onApply, applying, onView }: {
  campaign: Campaign;
  onApply: (id: number) => void;
  applying: boolean;
  onView: (id: number) => void;
}) {
  const gradient = getBannerGradient(campaign.niche, campaign.platform);
  const initial = campaign.brandName.charAt(0).toUpperCase();
  const status = campaign.applicationStatus;

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  const totalSpent = campaign.totalSpent ?? 0;
  const progressPct = campaign.budget > 0
    ? Math.min(100, Math.round((totalSpent / campaign.budget) * 100))
    : 0;

  return (
    <div
      className="rounded-2xl overflow-hidden border border-border/50 bg-white dark:bg-card shadow-sm cursor-pointer transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 hover:border-border flex flex-col"
      onClick={() => onView(campaign.id)}
    >
      {/* Banner — full width, no overlay */}
      <div className={`relative h-36 overflow-hidden ${campaign.bannerUrl ? "" : `bg-gradient-to-br ${gradient}`}`}>
        {campaign.bannerUrl ? (
          <img src={campaign.bannerUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <>
            <div className="absolute inset-0 opacity-15">
              <div className="absolute -top-4 -right-4 h-24 w-24 rounded-full bg-white/30" />
              <div className="absolute bottom-2 -left-6 h-16 w-16 rounded-full bg-white/20" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white/20 font-black text-5xl uppercase tracking-tighter select-none">
                {campaign.brandName.slice(0, 4)}
              </span>
            </div>
          </>
        )}

        {/* Status badge top-left */}
        {status && status !== "rejected" && (
          <div className="absolute top-2.5 left-2.5">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm ${
              status === "approved" ? "bg-emerald-500 text-white" : "bg-amber-400 text-amber-900"
            }`}>
              {status === "approved" ? "✓ Approved" : "Under Review"}
            </span>
          </div>
        )}
      </div>

      {/* Middle info row: brand logo + name + verified | platform icons */}
      <div className="flex items-center gap-2 px-3.5 pt-3 pb-0">
        {campaign.brandLogoUrl ? (
          <img
            src={campaign.brandLogoUrl}
            alt={campaign.brandName}
            className="h-7 w-7 rounded-full object-cover border border-border/50 shrink-0"
          />
        ) : (
          <div className={`h-7 w-7 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-xs shrink-0`}>
            {initial}
          </div>
        )}
        <div className="flex-1 min-w-0 flex items-center gap-1">
          <span className="text-xs font-semibold truncate">{campaign.brandName}</span>
          {campaign.brandVerified && (
            <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
          )}
        </div>
        <PlatformIcons platform={campaign.platform} />
      </div>

      {/* Card body */}
      <div className="px-3.5 pt-2.5 pb-3.5 flex flex-col gap-2.5 flex-1">
        {/* Title */}
        <h3 className="font-bold text-sm leading-snug line-clamp-2 text-foreground">
          {campaign.title}
        </h3>

        {/* Budget + progress bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground font-medium">
              {fmt(totalSpent)} / {fmt(campaign.budget)}
            </span>
            <span className="text-muted-foreground">{progressPct}%</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Niche + content type row */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">
            {campaign.niche}
          </span>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">
            {campaign.contentType === "ugc" ? "UGC" : "Clipping"}
          </span>
        </div>

        {/* Stats row: creator count + payout + time */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Users className="h-3 w-3" />
              {campaign.applicationCount.toLocaleString("en-IN")}
            </span>
            <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] font-bold px-1.5 py-0.5 hover:bg-primary/10">
              ₹{campaign.payoutPer1000Views}/1K
            </Badge>
          </div>
          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" /> {campaign.deadlineDays}d
          </span>
        </div>

        {/* Full-width action button */}
        <div className="mt-auto">
          {status === "approved" ? (
            <Button
              size="sm"
              className="w-full gap-1.5 bg-emerald-600 hover:bg-emerald-700 font-bold text-xs"
              onClick={(e) => { e.stopPropagation(); onView(campaign.id); }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Submit Content
            </Button>
          ) : status === "applied" ? (
            <Button
              disabled size="sm" variant="outline"
              className="w-full gap-1.5 border-amber-400/40 text-amber-600 bg-amber-50 dark:bg-amber-950/20 text-xs"
            >
              <Clock3 className="h-3.5 w-3.5" /> Under Review
            </Button>
          ) : (
            <Button
              size="sm"
              className="w-full font-bold text-xs"
              onClick={(e) => { e.stopPropagation(); onApply(campaign.id); }}
              disabled={applying}
            >
              {applying ? "Applying..." : "Apply Now"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden border border-border/40 bg-card animate-pulse">
      <div className="h-40 bg-muted" />
      <div className="p-3.5 space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-full bg-muted-foreground/20" />
          <div className="h-3 w-24 rounded bg-muted-foreground/20" />
        </div>
        <div className="h-4 w-full rounded bg-muted-foreground/20" />
        <div className="h-3 w-3/4 rounded bg-muted-foreground/15" />
        <div className="h-1.5 w-full rounded-full bg-muted-foreground/10" />
        <div className="flex justify-between">
          <div className="h-5 w-16 rounded-full bg-muted-foreground/15" />
          <div className="h-3 w-10 rounded bg-muted-foreground/10" />
        </div>
        <div className="h-7 w-full rounded-md bg-muted-foreground/10" />
      </div>
    </div>
  );
}

export default function Discover() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [page, setPage] = useState(1);
  const [allCampaigns, setAllCampaigns] = useState<Campaign[]>([]);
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
        onSuccess: (data: { campaigns: Campaign[] }) => {
          setAllCampaigns(prev => {
            const ids = new Set(prev.map(c => c.id));
            const newOnes = data.campaigns.filter((c: Campaign) => !ids.has(c.id));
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
        toast({ title: "Couldn't apply", description: (err as { message?: string })?.message ?? "Could not apply. Try again.", variant: "destructive" });
      },
    },
  });

  const hasMore = data ? allCampaigns.length < data.total : false;
  const rawCampaigns = allCampaigns.length > 0 ? allCampaigns : (data?.campaigns ?? []);
  const displayCampaigns = contentTypeFilter === "all"
    ? rawCampaigns
    : rawCampaigns.filter(c => c.contentType === contentTypeFilter);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Soft verification banner — shown only to unverified creators */}
        {isCreator && !hasVerifiedAccount && (
          <div className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
            <div className="h-10 w-10 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0 text-amber-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-amber-900 text-sm">Verify your account to apply</p>
              <p className="text-xs text-amber-700 mt-0.5">
                Connect your YouTube or Instagram and get verified — then you can apply to any campaign below.
              </p>
            </div>
            <Button
              size="sm"
              className="shrink-0 rounded-full bg-amber-500 hover:bg-amber-600 text-white font-bold px-4"
              onClick={() => navigate("/creator/accounts")}
            >
              Verify Now
            </Button>
          </div>
        )}

        <>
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
            {Array(8).fill(0).map((_, i) => <CardSkeleton key={i} />)}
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
                  onApply={(id) => {
                    if (isCreator && !hasVerifiedAccount) {
                      toast({
                        title: "Verification required",
                        description: "Connect and verify your YouTube or Instagram account to apply.",
                      });
                      navigate("/creator/accounts");
                      return;
                    }
                    applyMutate({ id });
                  }}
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
        </>
      </div>
    </DashboardLayout>
  );
}
