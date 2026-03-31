import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { customFetch } from "@workspace/api-client-react";
import {
  Users,
  ShieldCheck,
  Youtube,
  Instagram,
  Layers,
  Eye,
  Search,
  Trophy,
  X,
} from "lucide-react";

const NICHES = ["Tech", "Fashion", "Finance", "Education", "Gaming", "Food", "Travel", "Health", "Comedy", "Other"];
const PLATFORMS = ["youtube", "instagram", "both"];

type Creator = {
  id: number;
  name: string;
  niche: string | null;
  platform: string | null;
  experienceLevel: string | null;
  verifiedAccounts: number;
  pastCampaigns: number;
  totalViews: number;
  trustScore: number;
};

function PlatformBadge({ platform }: { platform: string | null }) {
  if (!platform) return null;
  if (platform === "youtube") return <Badge variant="outline" className="gap-1 border-red-500/30 text-red-500 text-xs"><Youtube className="h-3 w-3" />YouTube</Badge>;
  if (platform === "instagram") return <Badge variant="outline" className="gap-1 border-pink-500/30 text-pink-500 text-xs"><Instagram className="h-3 w-3" />Instagram</Badge>;
  return <Badge variant="outline" className="gap-1 text-xs"><Layers className="h-3 w-3" />Both</Badge>;
}

function TrustScore({ score }: { score: number }) {
  const color = score >= 70 ? "text-green-500 bg-green-500/10 border-green-500/20" : score >= 40 ? "text-yellow-600 bg-yellow-500/10 border-yellow-500/20" : "text-muted-foreground bg-muted/50";
  const label = score >= 70 ? "High" : score >= 40 ? "Medium" : "New";
  return (
    <Badge variant="outline" className={`gap-1.5 ${color}`}>
      <ShieldCheck className="h-3 w-3" />
      {score} · {label}
    </Badge>
  );
}

export default function BrandFindCreators() {
  const [niche, setNiche] = useState("all");
  const [platform, setPlatform] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const queryParams = new URLSearchParams({ page: String(page) });
  if (niche && niche !== "all") queryParams.set("niche", niche);
  if (platform && platform !== "all") queryParams.set("platform", platform);

  const { data, isLoading } = useQuery<{ creators: Creator[]; total: number; page: number }>({
    queryKey: ["brand-find-creators", niche, platform, page],
    queryFn: () => customFetch(`/api/brand/find-creators?${queryParams}`),
    staleTime: 60_000,
  });

  const fmtCompact = (n: number) => new Intl.NumberFormat("en-IN", { notation: "compact", compactDisplay: "short" }).format(n);

  const filtered = (data?.creators ?? []).filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase())
  );

  const clearFilters = () => {
    setNiche("all");
    setPlatform("all");
    setSearch("");
    setPage(1);
  };

  const hasFilters = (niche && niche !== "all") || (platform && platform !== "all") || search;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Find Creators</h1>
            <p className="text-muted-foreground mt-1">Discover Indian creators for your campaigns</p>
          </div>
          {data && (
            <Badge variant="secondary" className="text-sm px-3 py-1.5 self-start sm:self-auto">
              <Users className="h-4 w-4 mr-1.5" />
              {data.total} creators
            </Badge>
          )}
        </div>

        {/* Filters */}
        <Card className="border-border/50">
          <CardContent className="p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={niche} onValueChange={v => { setNiche(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="All niches" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All niches</SelectItem>
                {NICHES.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={platform} onValueChange={v => { setPlatform(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="All platforms" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All platforms</SelectItem>
                {PLATFORMS.map(p => <SelectItem key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</SelectItem>)}
              </SelectContent>
            </Select>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="shrink-0">
                <X className="h-4 w-4 mr-1" /> Clear
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
          </div>
        ) : !filtered.length ? (
          <div className="text-center py-20 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="text-lg font-medium">No creators found</p>
            <p className="text-sm mt-1">Try adjusting your filters</p>
            {hasFilters && (
              <Button variant="outline" onClick={clearFilters} className="mt-4">Clear filters</Button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(creator => (
                <Card key={creator.id} className="border-border/50 hover:shadow-lg transition-all hover:-translate-y-0.5 duration-200">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center text-primary font-bold text-lg border border-primary/20 shrink-0">
                        {creator.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold truncate">{creator.name}</p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          {creator.niche && (
                            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{creator.niche}</span>
                          )}
                          <PlatformBadge platform={creator.platform} />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-muted/50 rounded-lg p-2">
                        <p className="text-xs text-muted-foreground">Views</p>
                        <p className="font-bold text-sm">{fmtCompact(creator.totalViews)}</p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-2">
                        <p className="text-xs text-muted-foreground">Verified</p>
                        <p className="font-bold text-sm">{creator.verifiedAccounts}</p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-2">
                        <p className="text-xs text-muted-foreground">Campaigns</p>
                        <p className="font-bold text-sm">{creator.pastCampaigns}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <TrustScore score={creator.trustScore} />
                      {creator.experienceLevel && (
                        <Badge variant="outline" className="text-xs capitalize">
                          <Trophy className="h-3 w-3 mr-1" /> {creator.experienceLevel}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {data && data.creators.length >= 20 && (
              <div className="flex justify-center gap-3 pt-4">
                <Button variant="outline" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</Button>
                <span className="flex items-center px-4 text-sm text-muted-foreground">Page {page}</span>
                <Button variant="outline" onClick={() => setPage(p => p + 1)}>Next</Button>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
