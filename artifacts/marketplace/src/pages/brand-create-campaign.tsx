import { useState, useRef } from "react";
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
import { IndianRupee, Youtube, Instagram, Layers, ArrowLeft, Video, Scissors, Plus, Trash2, CheckCircle2, ImagePlus, X } from "lucide-react";

const NICHES = ["Tech", "Finance", "AI", "Crypto", "Business", "Fitness", "Education", "Gaming", "Entertainment", "Lifestyle", "Other"];

const NICHE_MAX_PAYOUT: Record<string, number> = {
  Tech: 50, Finance: 50, AI: 50, Crypto: 50, Business: 50,
  Fitness: 40, Education: 40, Gaming: 40,
  Entertainment: 30, Lifestyle: 30, Other: 30,
};
const MIN_PAYOUT = 20;

type Platform = "youtube" | "instagram" | "both";
type ContentType = "ugc" | "clipping";

const PLATFORMS: { value: Platform; label: string; icon: React.ReactNode }[] = [
  { value: "youtube", label: "YouTube Shorts", icon: <Youtube className="h-4 w-4 text-red-500" /> },
  { value: "instagram", label: "Instagram Reels", icon: <Instagram className="h-4 w-4 text-pink-500" /> },
  { value: "both", label: "Both Platforms", icon: <Layers className="h-4 w-4 text-primary" /> },
];

const DEADLINES = [
  { value: 7, label: "7 days" },
  { value: 15, label: "15 days" },
  { value: 30, label: "30 days" },
];

const CONTENT_TYPES: { value: ContentType; label: string; desc: string; features: string[]; icon: React.ReactNode; color: string; border: string; bg: string }[] = [
  {
    value: "ugc",
    label: "UGC (User Generated Content)",
    desc: "Creators shoot their own original content for your brand.",
    features: ["Full creative control", "Higher engagement", "Authentic storytelling"],
    icon: <Video className="h-6 w-6 text-violet-600" />,
    color: "text-violet-600",
    border: "border-violet-500",
    bg: "bg-violet-50",
  },
  {
    value: "clipping",
    label: "Clipping",
    desc: "Creators clip and repurpose your provided videos into viral shorts.",
    features: ["No shooting needed", "Faster turnaround", "Beginner-friendly"],
    icon: <Scissors className="h-6 w-6 text-pink-600" />,
    color: "text-pink-600",
    border: "border-pink-500",
    bg: "bg-pink-50",
  },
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
  const [contentType, setContentType] = useState<ContentType | "">("");
  const [script, setScript] = useState("");
  const [contentGuidelines, setContentGuidelines] = useState("");
  const [requiredAssets, setRequiredAssets] = useState("");
  const [videoLinks, setVideoLinks] = useState<string[]>([""]);
  const [bannerDataUrl, setBannerDataUrl] = useState<string | null>(null);
  const [bannerFileName, setBannerFileName] = useState<string>("");
  const [bannerError, setBannerError] = useState("");
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const [autoApprove, setAutoApprove] = useState(false);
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

  function handleBannerFile(file: File) {
    setBannerError("");
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) { setBannerError("Only JPG, PNG, or WEBP images allowed."); return; }
    if (file.size > 2 * 1024 * 1024) { setBannerError("Image must be under 2MB."); return; }
    const reader = new FileReader();
    reader.onload = e => { setBannerDataUrl(e.target?.result as string); setBannerFileName(file.name); };
    reader.readAsDataURL(file);
  }

  function addVideoLink() {
    setVideoLinks(prev => [...prev, ""]);
  }

  function updateVideoLink(i: number, val: string) {
    setVideoLinks(prev => prev.map((l, idx) => idx === i ? val : l));
  }

  function removeVideoLink(i: number) {
    setVideoLinks(prev => prev.filter((_, idx) => idx !== i));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!contentType) { setError("Please select a content type (UGC or Clipping)."); return; }
    if (!title.trim()) { setError("Campaign title is required."); return; }
    if (!description.trim()) { setError("Description is required."); return; }
    if (!platform) { setError("Please select a platform."); return; }
    if (!niche) { setError("Please select a content niche."); return; }
    if (!budget || Number(budget) <= 0) { setError("Budget must be greater than ₹0."); return; }
    if (!payout || Number(payout) < MIN_PAYOUT) { setError(`Minimum payout is ₹${MIN_PAYOUT} per 1K views.`); return; }
    if (niche) {
      const maxAllowed = NICHE_MAX_PAYOUT[niche] ?? 30;
      if (Number(payout) > maxAllowed) {
        setError(`Payout exceeds the ₹${maxAllowed}/1K limit for ${niche} niche.`);
        return;
      }
    }
    if (!deadline) { setError("Please select a deadline."); return; }

    if (contentType === "ugc" && !script.trim()) {
      setError("Script / Instructions are required for UGC campaigns.");
      return;
    }

    const filledLinks = videoLinks.filter(l => l.trim());
    if (contentType === "clipping" && filledLinks.length === 0) {
      setError("At least one video source link is required for Clipping campaigns.");
      return;
    }

    mutate({
      data: {
        title: title.trim(),
        description: description.trim(),
        platform: platform as Platform,
        niche,
        budget: Number(budget),
        payoutPer1000Views: Number(payout),
        deadlineDays: deadline,
        contentType: contentType as ContentType,
        autoApprove,
        script: contentType === "ugc" ? script.trim() : undefined,
        contentGuidelines: contentGuidelines.trim() || undefined,
        requiredAssets: requiredAssets.trim() || undefined,
        videoSourceLinks: contentType === "clipping" ? filledLinks.join("\n") : undefined,
        bannerUrl: bannerDataUrl ?? undefined,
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

        <Card className="shadow-sm border-border/60">
          <CardContent className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-7">

              {/* ── Step 1: Content Type ── */}
              <div className="space-y-3">
                <div>
                  <Label className="text-base font-bold">Content Type</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">Choose how creators will make content for you.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CONTENT_TYPES.map(ct => (
                    <button
                      key={ct.value}
                      type="button"
                      onClick={() => setContentType(ct.value)}
                      disabled={isPending}
                      className={`text-left rounded-2xl border-2 p-4 transition-all space-y-3 ${
                        contentType === ct.value
                          ? `${ct.border} ${ct.bg}`
                          : "border-border hover:border-border/80 bg-card"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${contentType === ct.value ? ct.bg : "bg-muted"}`}>
                          {ct.icon}
                        </div>
                        {contentType === ct.value && (
                          <CheckCircle2 className={`h-5 w-5 ${ct.color}`} />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-foreground">{ct.label}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{ct.desc}</p>
                      </div>
                      <ul className="space-y-1">
                        {ct.features.map(f => (
                          <li key={f} className={`text-xs flex items-center gap-1.5 font-medium ${ct.color}`}>
                            <CheckCircle2 className="h-3 w-3 shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </button>
                  ))}
                </div>
              </div>

              {/* ── Separator ── */}
              <div className="border-t" />

              {/* ── Banner Upload ── */}
              <div className="space-y-2">
                <Label>Campaign Banner <span className="text-muted-foreground text-xs">(optional — shown on campaign cards)</span></Label>
                <input
                  ref={bannerInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={e => { const f = e.target.files?.[0]; if (f) handleBannerFile(f); }}
                />
                {bannerDataUrl ? (
                  <div className="relative rounded-xl overflow-hidden border border-border">
                    <img src={bannerDataUrl} alt="Banner preview" className="w-full h-40 object-cover" />
                    <button
                      type="button"
                      onClick={() => { setBannerDataUrl(null); setBannerFileName(""); if (bannerInputRef.current) bannerInputRef.current.value = ""; }}
                      className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
                      {bannerFileName}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => bannerInputRef.current?.click()}
                    disabled={isPending}
                    className="w-full h-32 rounded-xl border-2 border-dashed border-border hover:border-primary/60 hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-2 text-muted-foreground"
                  >
                    <ImagePlus className="h-8 w-8 opacity-50" />
                    <div className="text-center">
                      <p className="text-sm font-medium">Click to upload banner</p>
                      <p className="text-xs">JPG, PNG, WEBP · Max 2MB</p>
                    </div>
                  </button>
                )}
                {bannerError && <p className="text-xs text-destructive font-medium">{bannerError}</p>}
                <p className="text-xs text-muted-foreground">
                  Ideal size: <span className="font-semibold text-foreground">1200 × 300 px</span> (4:1 ratio) · Keep key visuals centered — edges may crop on smaller screens.
                </p>
              </div>

              <div className="border-t" />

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
                  rows={3}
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
                      min={MIN_PAYOUT}
                      placeholder={`Min ₹${MIN_PAYOUT}`}
                      value={payout}
                      onChange={e => setPayout(e.target.value)}
                      disabled={isPending}
                      className="pl-9"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Min ₹{MIN_PAYOUT}/1K views
                    {niche && ` · Max ₹${NICHE_MAX_PAYOUT[niche] ?? 30}/1K for ${niche}`}
                  </p>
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

              {/* ── Content Type Specific Fields ── */}
              {contentType === "ugc" && (
                <div className="border-t pt-5 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                      <Video className="h-4 w-4 text-violet-600" />
                      UGC Requirements
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Help creators understand exactly what you need.</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="script">
                      Script / Instructions <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="script"
                      placeholder="e.g. Start with 'This summer, I've been using...' Mention 3 key benefits: fast delivery, quality, and price."
                      value={script}
                      onChange={e => setScript(e.target.value)}
                      disabled={isPending}
                      rows={4}
                    />
                    <p className="text-xs text-muted-foreground">Required for UGC campaigns.</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contentGuidelines">Content Guidelines <span className="text-muted-foreground text-xs">(optional)</span></Label>
                    <Textarea
                      id="contentGuidelines"
                      placeholder="e.g. Video must be at least 30 seconds. Show the product in use. Don't mention competitors."
                      value={contentGuidelines}
                      onChange={e => setContentGuidelines(e.target.value)}
                      disabled={isPending}
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="requiredAssets">Brand Assets / Links <span className="text-muted-foreground text-xs">(optional)</span></Label>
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
              )}

              {contentType === "clipping" && (
                <div className="border-t pt-5 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                      <Scissors className="h-4 w-4 text-pink-600" />
                      Video Sources for Clipping
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Provide YouTube videos, Drive links, or channel links for creators to clip from.</p>
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Video Source Links <span className="text-destructive">*</span>
                    </Label>
                    <div className="space-y-2">
                      {videoLinks.map((link, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <Input
                            placeholder={`e.g. https://youtube.com/watch?v=... or channel link`}
                            value={link}
                            onChange={e => updateVideoLink(i, e.target.value)}
                            disabled={isPending}
                            className="flex-1"
                          />
                          {videoLinks.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeVideoLink(i)}
                              disabled={isPending}
                              className="text-muted-foreground hover:text-destructive transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={addVideoLink}
                      disabled={isPending}
                      className="text-sm text-primary hover:text-primary/80 font-medium flex items-center gap-1 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add another link
                    </button>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contentGuidelinesClip">Clipping Guidelines <span className="text-muted-foreground text-xs">(optional)</span></Label>
                    <Textarea
                      id="contentGuidelinesClip"
                      placeholder="e.g. Clip the best 30-60 second moments. Focus on high-energy scenes. Add captions."
                      value={contentGuidelines}
                      onChange={e => setContentGuidelines(e.target.value)}
                      disabled={isPending}
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {/* ── Auto-Approve Toggle ── */}
              <div className="rounded-xl border border-border bg-muted/30 p-4 flex items-start gap-4">
                <div className="flex-1 space-y-0.5">
                  <p className="font-semibold text-sm text-foreground">Auto-Approve Creators</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    When enabled, creators can join this campaign instantly without manual approval. Turn off to review each application yourself.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoApprove}
                  onClick={() => setAutoApprove(v => !v)}
                  disabled={isPending}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 ${autoApprove ? "bg-primary" : "bg-input"}`}
                >
                  <span className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform duration-200 ${autoApprove ? "translate-x-5" : "translate-x-0"}`} />
                </button>
              </div>

              {error && (
                <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-4 py-3">{error}</p>
              )}

              <Button
                type="submit"
                className="w-full h-12 text-base font-bold rounded-xl"
                disabled={isPending || !contentType}
              >
                {isPending ? "Creating..." : "Launch Campaign"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
