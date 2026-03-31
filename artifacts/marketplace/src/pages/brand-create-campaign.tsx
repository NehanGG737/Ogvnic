import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateCampaign, getGetBrandCampaignsQueryKey } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { IndianRupee, Youtube, Instagram, Layers, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

const NICHES = ["Tech", "Fitness", "Finance", "Entertainment", "Education", "Lifestyle", "Gaming", "Beauty", "Food", "Travel", "Other"];

type Platform = "youtube" | "instagram" | "both";

const PLATFORMS: { value: Platform; label: string; icon: React.ReactNode }[] = [
  { value: "youtube", label: "YouTube Shorts", icon: <Youtube className="h-4 w-4 text-red-500" /> },
  { value: "instagram", label: "Instagram Reels", icon: <Instagram className="h-4 w-4 text-pink-500" /> },
  { value: "both", label: "Both Platforms", icon: <Layers className="h-4 w-4 text-primary" /> },
];

const DEADLINES = [
  { value: 3, label: "3 days" },
  { value: 5, label: "5 days" },
  { value: 7, label: "7 days" },
];

export default function BrandCreateCampaign() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [platform, setPlatform] = useState<Platform | "">("");
  const [niche, setNiche] = useState("");
  const [budget, setBudget] = useState("");
  const [payout, setPayout] = useState("");
  const [deadline, setDeadline] = useState<number | null>(null);
  const [script, setScript] = useState("");
  const [contentGuidelines, setContentGuidelines] = useState("");
  const [requiredAssets, setRequiredAssets] = useState("");
  const [error, setError] = useState("");

  const { mutate, isPending } = useCreateCampaign({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetBrandCampaignsQueryKey() });
        navigate("/brand/my-campaigns");
      },
      onError: (err: unknown) => {
        setError((err as { message?: string })?.message ?? "Something went wrong.");
      },
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!title.trim()) { setError("Campaign title is required."); return; }
    if (!description.trim()) { setError("Description is required."); return; }
    if (!platform) { setError("Please select a platform."); return; }
    if (!niche) { setError("Please select a content niche."); return; }
    if (!budget || Number(budget) <= 0) { setError("Budget must be greater than ₹0."); return; }
    if (!payout || Number(payout) < 30) { setError("Minimum payout is ₹30 per 1K views."); return; }
    if (!deadline) { setError("Please select a deadline."); return; }

    mutate({
      data: {
        title: title.trim(),
        description: description.trim(),
        platform: platform as Platform,
        niche,
        budget: Number(budget),
        payoutPer1000Views: Number(payout),
        deadlineDays: deadline,
        script: script.trim() || undefined,
        contentGuidelines: contentGuidelines.trim() || undefined,
        requiredAssets: requiredAssets.trim() || undefined,
      } as Parameters<typeof mutate>[0]["data"],
    });
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/brand/my-campaigns")}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Create Campaign</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Fill in the details and go live instantly.</p>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="shadow-sm border-border/60">
            <CardContent className="p-6 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-6">

                <div className="space-y-2">
                  <Label htmlFor="title">Campaign Title</Label>
                  <Input
                    id="title"
                    placeholder="e.g. Summer Fitness Campaign"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    disabled={isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe what content you need from creators..."
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    disabled={isPending}
                    rows={4}
                    className="resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Platform</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {PLATFORMS.map(p => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setPlatform(p.value)}
                        disabled={isPending}
                        className={`flex flex-col items-center gap-2 rounded-xl border-2 py-4 text-sm font-semibold transition-all ${
                          platform === p.value
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        {p.icon}
                        <span className="text-xs text-center leading-tight">{p.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Content Niche</Label>
                  <Select value={niche} onValueChange={setNiche} disabled={isPending}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a niche" />
                    </SelectTrigger>
                    <SelectContent>
                      {NICHES.map(n => (
                        <SelectItem key={n} value={n.toLowerCase()}>{n}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="budget">Total Budget (₹)</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="budget"
                        type="number"
                        min={1}
                        placeholder="50000"
                        value={budget}
                        onChange={e => setBudget(e.target.value)}
                        disabled={isPending}
                        className="pl-9"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="payout">₹ per 1K Views</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="payout"
                        type="number"
                        min={30}
                        placeholder="Min ₹30"
                        value={payout}
                        onChange={e => setPayout(e.target.value)}
                        disabled={isPending}
                        className="pl-9"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">Minimum ₹30 per 1K views</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Content Deadline</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {DEADLINES.map(d => (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => setDeadline(d.value)}
                        disabled={isPending}
                        className={`rounded-xl border-2 py-3 text-sm font-semibold transition-all ${
                          deadline === d.value
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Content Requirements (optional) */}
                <div className="border-t pt-5 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Content Requirements <span className="text-muted-foreground font-normal">(optional)</span></h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Help creators understand exactly what you need.</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="script">Script / Talking Points</Label>
                    <Textarea
                      id="script"
                      placeholder="e.g. Start with 'This summer, I've been using...' Mention 3 key benefits: fast delivery, quality, and price."
                      value={script}
                      onChange={e => setScript(e.target.value)}
                      disabled={isPending}
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contentGuidelines">Content Guidelines</Label>
                    <Textarea
                      id="contentGuidelines"
                      placeholder="e.g. Video must be at least 30 seconds. Show the product in use. Don't mention competitors. Use trending audio."
                      value={contentGuidelines}
                      onChange={e => setContentGuidelines(e.target.value)}
                      disabled={isPending}
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="requiredAssets">Required Assets / Links</Label>
                    <Textarea
                      id="requiredAssets"
                      placeholder="e.g. Product photos: https://drive.google.com/... | Brand kit: https://figma.com/..."
                      value={requiredAssets}
                      onChange={e => setRequiredAssets(e.target.value)}
                      disabled={isPending}
                      rows={2}
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-4 py-3">{error}</p>
                )}

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-bold rounded-xl"
                  disabled={isPending}
                >
                  {isPending ? "Creating..." : "Launch Campaign"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
