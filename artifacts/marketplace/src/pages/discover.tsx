import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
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
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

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
};

function CampaignCard({ campaign, onApply, applying }: { campaign: Campaign; onApply: (id: number) => void; applying: boolean }) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="border-border/60 hover:shadow-md transition-shadow h-full flex flex-col">
        <CardContent className="p-5 flex flex-col flex-1">
          <div className="flex-1 space-y-3">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground font-medium">{campaign.brandName}</p>
              <h3 className="font-bold text-base leading-snug">{campaign.title}</h3>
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
            {campaign.hasApplied ? (
              <Button disabled className="w-full gap-2 bg-green-500/10 text-green-600 border border-green-500/20 hover:bg-green-500/10" variant="outline">
                <CheckCircle2 className="h-4 w-4" />
                Applied
              </Button>
            ) : (
              <Button
                className="w-full font-bold"
                onClick={() => onApply(campaign.id)}
                disabled={applying}
              >
                {applying ? "Applying..." : "Apply Now"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Discover() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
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
          prev.map(c => c.id === id ? { ...c, hasApplied: true } : c)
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

  const displayCampaigns = allCampaigns.length > 0
    ? allCampaigns
    : (data?.campaigns ?? []);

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
