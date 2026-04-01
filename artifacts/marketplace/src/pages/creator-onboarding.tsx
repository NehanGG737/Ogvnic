import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useCompleteCreatorOnboarding, getGetCreatorProfileQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";

const NICHES = ["Tech", "Fitness", "Finance", "Entertainment", "Education", "Other"];
const PLATFORMS = [
  { value: "youtube", label: "YouTube" },
  { value: "instagram", label: "Instagram" },
  { value: "both", label: "Both" },
];
const EXPERIENCE_LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export default function CreatorOnboarding() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState("");
  const [niche, setNiche] = useState("");
  const [customNiche, setCustomNiche] = useState("");
  const [platform, setPlatform] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [formError, setFormError] = useState("");

  const { mutate, isPending } = useCompleteCreatorOnboarding({
    mutation: {
      onSuccess: () => {
        queryClient.removeQueries({ queryKey: getGetCreatorProfileQueryKey() });
        navigate("/dashboard/creator");
      },
      onError: (err: unknown) => {
        const message = (err as { message?: string })?.message ?? "Something went wrong. Please try again.";
        setFormError(message);
      },
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    if (!fullName.trim()) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!niche) {
      setFormError("Please select your content niche.");
      return;
    }
    if (niche === "Other" && customNiche.trim().length < 5) {
      setFormError("Custom niche must be at least 5 characters.");
      return;
    }
    if (!platform) {
      setFormError("Please select your primary platform.");
      return;
    }
    if (!experienceLevel) {
      setFormError("Please select your experience level.");
      return;
    }

    mutate({
      data: {
        fullName: fullName.trim(),
        niche: niche === "Other" ? "other" : niche.toLowerCase(),
        customNiche: niche === "Other" ? customNiche.trim() : undefined,
        platform: platform as "youtube" | "instagram" | "both",
        experienceLevel: experienceLevel as "beginner" | "intermediate" | "advanced",
      },
    });
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-primary font-bold text-2xl mb-2">
            <span className="text-3xl">OGVNIC</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">Set up your creator profile</h1>
          <p className="text-muted-foreground mt-2">Tell us about yourself so brands can find you.</p>
        </div>

        <Card className="shadow-lg border-border/60">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={isPending}
                  autoComplete="name"
                />
              </div>

              <div className="space-y-2">
                <Label>Content Niche</Label>
                <Select value={niche} onValueChange={setNiche} disabled={isPending}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a niche" />
                  </SelectTrigger>
                  <SelectContent>
                    {NICHES.map((n) => (
                      <SelectItem key={n} value={n}>{n}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {niche === "Other" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                    <Input
                      placeholder="Describe your niche (min 5 characters)"
                      value={customNiche}
                      onChange={(e) => setCustomNiche(e.target.value)}
                      disabled={isPending}
                      className="mt-2"
                    />
                  </motion.div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Primary Platform</Label>
                <div className="grid grid-cols-3 gap-3">
                  {PLATFORMS.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => setPlatform(p.value)}
                      disabled={isPending}
                      className={`rounded-xl border-2 py-3 text-sm font-semibold transition-all ${
                        platform === p.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Experience Level</Label>
                <div className="grid grid-cols-3 gap-3">
                  {EXPERIENCE_LEVELS.map((l) => (
                    <button
                      key={l.value}
                      type="button"
                      onClick={() => setExperienceLevel(l.value)}
                      disabled={isPending}
                      className={`rounded-xl border-2 py-3 text-sm font-semibold transition-all ${
                        experienceLevel === l.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-4 py-3">{formError}</p>
              )}

              <Button type="submit" className="w-full h-12 text-base font-bold rounded-xl" disabled={isPending}>
                {isPending ? "Saving..." : "Complete Setup"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
