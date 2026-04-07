import { memo } from "react";
import {
  Youtube,
  Instagram,
  Layers,
  Clock,
  CheckCircle2,
  Clock3,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type CampaignCardData = {
  id: number;
  brandName: string;
  brandLogoUrl?: string | null;
  brandVerified?: boolean;
  title: string;
  description?: string;
  platform: string;
  niche: string;
  budget: number;
  payoutPer1000Views: number;
  deadlineDays: number;
  applicationCount: number;
  hasApplied?: boolean;
  applicationStatus: string | null;
  contentType: "ugc" | "clipping";
  bannerUrl?: string | null;
  totalSpent?: number;
};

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
  food: "from-yellow-500 via-orange-500 to-orange-700",
  fashion: "from-pink-400 via-rose-500 to-purple-600",
  travel: "from-teal-400 via-cyan-500 to-blue-600",
  beauty: "from-rose-400 via-pink-500 to-pink-700",
  other: "from-slate-600 via-slate-700 to-slate-900",
};

function getBannerGradient(niche: string, platform: string) {
  return (
    NICHE_GRADIENTS[niche?.toLowerCase()] ??
    (platform === "youtube"
      ? "from-red-600 via-red-700 to-red-900"
      : platform === "instagram"
      ? "from-pink-500 via-purple-600 to-purple-800"
      : "from-slate-600 via-slate-700 to-slate-900")
  );
}

const fmt = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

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

export const CampaignCard = memo(function CampaignCard({
  campaign,
  onApply,
  applying,
  onView,
}: {
  campaign: CampaignCardData;
  onApply: (id: number) => void;
  applying: boolean;
  onView: (id: number) => void;
}) {
  const gradient = getBannerGradient(campaign.niche, campaign.platform);
  const initial = campaign.brandName.charAt(0).toUpperCase();
  const status = campaign.applicationStatus;
  const totalSpent = campaign.totalSpent ?? 0;
  const progressPct =
    campaign.budget > 0
      ? Math.min(100, Math.round((totalSpent / campaign.budget) * 100))
      : 0;

  return (
    <div
      className="rounded-2xl overflow-hidden border border-border/50 bg-card shadow-sm cursor-pointer transition-all duration-200 hover:shadow-xl hover:scale-[1.02] hover:border-primary/30 flex flex-col"
      onClick={() => onView(campaign.id)}
    >
      {/* Banner */}
      <div
        className={`relative h-36 overflow-hidden ${
          campaign.bannerUrl ? "" : `bg-gradient-to-br ${gradient}`
        }`}
      >
        {campaign.bannerUrl ? (
          <img
            src={campaign.bannerUrl}
            alt=""
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
          />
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
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm ${
                status === "approved"
                  ? "bg-emerald-500 text-white"
                  : "bg-amber-400 text-amber-900"
              }`}
            >
              {status === "approved" ? "✓ Approved" : "Under Review"}
            </span>
          </div>
        )}
      </div>

      {/* Brand row */}
      <div className="flex items-center gap-2 px-3.5 pt-3 pb-0">
        {campaign.brandLogoUrl ? (
          <img
            src={campaign.brandLogoUrl}
            alt={campaign.brandName}
            loading="lazy"
            className="h-7 w-7 rounded-full object-cover border border-border/50 shrink-0"
          />
        ) : (
          <div
            className={`h-7 w-7 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-xs shrink-0`}
          >
            {initial}
          </div>
        )}
        <div className="flex-1 min-w-0 flex items-center gap-1">
          <span className="text-xs font-semibold truncate">
            {campaign.brandName}
          </span>
          {campaign.brandVerified && (
            <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
          )}
        </div>
        <PlatformIcons platform={campaign.platform} />
      </div>

      {/* Body */}
      <div className="px-3.5 pt-2.5 pb-3.5 flex flex-col gap-2.5 flex-1">
        <h3 className="font-bold text-sm leading-snug line-clamp-2 text-foreground">
          {campaign.title}
        </h3>

        {/* Budget progress */}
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

        {/* Niche + content type */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">
            {campaign.niche}
          </span>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
            {campaign.contentType === "ugc" ? "UGC" : "Clipping"}
          </span>
        </div>

        {/* Stats row */}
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

        {/* Action button */}
        <div className="mt-auto">
          {status === "approved" ? (
            <Button
              size="sm"
              className="w-full gap-1.5 bg-emerald-600 hover:bg-emerald-700 font-bold text-xs"
              onClick={(e) => {
                e.stopPropagation();
                onView(campaign.id);
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Submit Content
            </Button>
          ) : status === "applied" ? (
            <Button
              disabled
              size="sm"
              variant="outline"
              className="w-full gap-1.5 border-amber-400/40 text-amber-400 bg-amber-500/10 text-xs"
            >
              <Clock3 className="h-3.5 w-3.5" /> Under Review
            </Button>
          ) : (
            <Button
              size="sm"
              className="w-full font-bold text-xs"
              onClick={(e) => {
                e.stopPropagation();
                onApply(campaign.id);
              }}
              disabled={applying}
            >
              {applying ? "Applying..." : "Apply Now"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
});

export function CampaignCardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden border border-border/40 bg-card animate-pulse">
      <div className="h-36 bg-muted" />
      <div className="p-3.5 space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-muted-foreground/20" />
          <div className="h-3 w-24 rounded bg-muted-foreground/20" />
        </div>
        <div className="h-4 w-full rounded bg-muted-foreground/20" />
        <div className="h-3 w-3/4 rounded bg-muted-foreground/15" />
        <div className="h-1.5 w-full rounded-full bg-muted-foreground/10" />
        <div className="flex justify-between">
          <div className="h-5 w-16 rounded-full bg-muted-foreground/15" />
          <div className="h-3 w-10 rounded bg-muted-foreground/10" />
        </div>
        <div className="h-8 w-full rounded-md bg-muted-foreground/10" />
      </div>
    </div>
  );
}
