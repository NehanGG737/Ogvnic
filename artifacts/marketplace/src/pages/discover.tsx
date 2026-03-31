import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  useListCampaigns,
  useApplyToCampaign,
} from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  IndianRupee,
  Youtube,
  Instagram,
  Layers,
  Clock,
  CheckCircle2,
  Megaphone,
  ChevronDown,
  Clock3,
  XCircle,
  ChevronRight,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function PlatformBadge({ platform }: { platform: string }) {
  const config = {
    youtube: { icon: <Youtube className="h-3 w-3" />, label: "YouTube Shorts", cls: "bg-red-500/10 text-red-600 border-red-500/20" },
    instagram: { icon: <Instagram className="h-3 w-3" />, label: "Instagram Reels", cls: "bg-pink-500/10 text-pink-600 border-pink-500/20" },
    both: { icon: <Layers className="h-3 w-3" />, label: "Both Platforms", cls: "bg-primary/10 text-primary border-primary/20" },
  }[platform] ?? { icon: null, label: platform, cls: "" };

  return (
    <Badge variant="outline" className={`gap-1 text-xs ${config.cls}`}>
      {config.icon}
      {config.label}
    </Badge>
  );
}

type Campaign = {
  id: number;
  brandName: string;
  title: string;
  description: string;
  platform: string;
  niche: string;
  budget: number;
  payoutPer1000Views: number;
  deadlineDays: number;
  hasApplied: boolean;
  applicationStatus: string | null;
};

function ApplyButton({ campaign, onApply, applying, onView }: {
  campaign: Campaign;
  onApply: (id: number) => void;
  applying: boolean;
  onView: (id: number) => void;
}) {
  const status = campaign.applicationStatus;

  if (status === "approved") {
    return (
      <Button
        className="w-full gap-2 bg-green-600 hover:bg-green-700 text-white font-bold"
        onClick={(e) => { e.stopPropagation(); onView(campaign.id); }}
      >
        <CheckCircle2 className="h-4 w-4" />
        Approved — Submit Content
      </Button>
    );
  }

  if (status === "applied") {
    return (
      <Button
        disabled
        variant="outline"
        className="w-full gap-2 border-yellow-500/30 text-yellow-600 bg-yellow-500/5"
      >
        <Clock3 className="h-4 w-4" />
        Under Review
      </Button>
    );
  }

  if (status === "rejected") {
    return (
      <Button
        disabled
        variant="outline"
        className="w-full gap-2 border-red-500/30 text-red-500 bg-red-500/5"
      >
        <XCircle className="h-4 w-4" />
        Not Selected
      </Button>
    );
  }

  return (
    <Button
      className="w-full font-bold"
      onClick={(e) => { e.stopPropagation(); onApply(campaign.id); }}
      disabled={applying}
    >
      {applying ? "Applying..." : "Apply Now"}
    </Button>
  );
}

function CampaignCard({ campaign, onApply, applying, onView }: {
  campaign: Campaign;
  onApply: (id: number) => void;
  applying: boolean;
  onView: (id: number) => void;
}) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  return (
    <Card
      className="border-border/60 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 h-full flex flex-col cursor-pointer"
      onClick={() => onView(campaign.id)}
    >
      <CardContent className="p-5 flex flex-col flex-1">
        <div className="flex-1 space-y-3">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium">{campaign.brandName}</p>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-base leading-snug">{campaign.title}</h3>
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2">{campaign.description}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <PlatformBadge platform={campaign.platform} />
            <Badge variant="outline" className="text-xs capitalize">{campaign.niche}</Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-xs text-muted-foreground mb-1">Total Budget</p>
              <p className="font-bold text-sm flex items-center gap-1">
                <IndianRupee className="h-3.5 w-3.5 text-emerald-500" />
                {fmt(campaign.budget)}
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-xs text-muted-foreground mb-1">Per 1K Views</p>
              <p className="font-bold text-sm">₹{campaign.payoutPer1000Views}</p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            Content due in {campaign.deadlineDays} days
          </p>
        </div>

        <div className="mt-4">
          <ApplyButton campaign={campaign} onApply={onApply} applying={applying} onView={onView} />
        </div>
      </CardContent>
    </Card>
  );
}

export default function Discover() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [page, setPage] = useState(1);
  const [allCampaigns, setAllCampaigns] = useState<Campaign[]>([]);
  const [applyingId, setApplyingId] = useState<number | null>(null);
  const limit = 8;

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
        toast({ title: "Application submitted! 🎉", description: "The brand will review your profile." });
      },
      onError: (err: unknown, { id }) => {
        setApplyingId(null);
        const message = (err as { message?: string })?.message ?? "Could not apply. Try again.";
        toast({ title: "Couldn't apply", description: message, variant: "destructive" });
      },
    },
  });

  const hasMore = data ? allCampaigns.length < data.total : false;
  const displayCampaigns = allCampaigns.length > 0 ? allCampaigns : (data?.campaigns ?? []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Browse Campaigns</h1>
          <p className="text-muted-foreground mt-1">Find brand campaigns that match your content style.</p>
        </div>

        {isLoading && allCampaigns.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : displayCampaigns.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <Megaphone className="h-8 w-8" />
              </div>
              <div>
                <h2 className="text-xl font-bold">No campaigns yet</h2>
                <p className="text-muted-foreground max-w-sm mt-1">
                  Brand campaigns will appear here once they go live. Check back soon.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayCampaigns.map(campaign => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  onApply={(id) => applyMutate({ id })}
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
