import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import {
  customFetch,
  getGetCreatorProfileQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Youtube, Instagram, Layers } from "lucide-react";

const NICHE_OPTIONS = [
  { value: "tech", label: "Tech" },
  { value: "ai", label: "AI" },
  { value: "finance", label: "Finance" },
  { value: "crypto", label: "Crypto" },
  { value: "business", label: "Business" },
  { value: "startups", label: "Startups" },
  { value: "marketing", label: "Marketing" },
  { value: "education", label: "Education" },
  { value: "fitness", label: "Fitness" },
  { value: "health", label: "Health" },
  { value: "gaming", label: "Gaming" },
  { value: "entertainment", label: "Entertainment" },
  { value: "comedy", label: "Comedy" },
  { value: "lifestyle", label: "Lifestyle" },
  { value: "fashion", label: "Fashion" },
  { value: "beauty", label: "Beauty" },
  { value: "travel", label: "Travel" },
  { value: "food", label: "Food" },
  { value: "motivation", label: "Motivation" },
  { value: "productivity", label: "Productivity" },
  { value: "other", label: "Other" },
];

const PLATFORMS = [
  { value: "youtube", label: "YouTube", icon: <Youtube className="h-5 w-5" /> },
  { value: "instagram", label: "Instagram", icon: <Instagram className="h-5 w-5" /> },
  { value: "both", label: "Both", icon: <Layers className="h-5 w-5" /> },
];

const EXPERIENCE_LEVELS = [
  { value: "beginner", label: "Beginner", desc: "Just getting started" },
  { value: "intermediate", label: "Intermediate", desc: "Some experience" },
  { value: "advanced", label: "Advanced", desc: "Full-time creator" },
];

const STEPS = ["Niches", "Platform", "Experience"];

export default function CreatorOnboarding() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(0);
  const [selectedNiches, setSelectedNiches] = useState<string[]>([]);
  const [customNiche, setCustomNiche] = useState("");
  const [platform, setPlatform] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [error, setError] = useState("");

  const hasOther = selectedNiches.includes("other");

  const { mutate, isPending } = useMutation({
    mutationFn: (data: { niches: string[]; platform: string; experienceLevel: string }) =>
      customFetch("/api/creator/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      // Immediately update cache so dashboard reads onboardingCompleted=true
      // before any background refetch completes (prevents redirect loop)
      queryClient.setQueryData(getGetCreatorProfileQueryKey(), (old: unknown) => ({
        ...(typeof old === "object" && old !== null ? old : {}),
        onboardingCompleted: true,
      }));
      navigate("/dashboard/creator");
    },
    onError: (err: unknown) => {
      setError((err as { message?: string })?.message ?? "Something went wrong. Please try again.");
    },
  });

  function toggleNiche(value: string) {
    setError("");
    setSelectedNiches(prev => {
      if (prev.includes(value)) {
        if (value === "other") setCustomNiche("");
        return prev.filter(n => n !== value);
      }
      if (prev.length >= 3) return prev;
      return [...prev, value];
    });
  }

  function nextStep() {
    setError("");
    if (step === 0) {
      if (selectedNiches.length === 0) {
        setError("Please select at least one niche.");
        return;
      }
      if (hasOther && customNiche.trim().length < 3) {
        setError("Please describe your niche (at least 3 characters).");
        return;
      }
      if (hasOther && customNiche.trim().length > 30) {
        setError("Niche description must be 30 characters or less.");
        return;
      }
    }
    if (step === 1 && !platform) {
      setError("Please select your primary platform.");
      return;
    }
    setStep(s => s + 1);
  }

  function prevStep() {
    setError("");
    setStep(s => s - 1);
  }

  function handleFinish() {
    setError("");
    if (!experienceLevel) {
      setError("Please select your experience level.");
      return;
    }

    // Replace "other" in niches with the custom value
    const resolvedNiches = selectedNiches.map(n =>
      n === "other" ? customNiche.trim().toLowerCase() : n
    );

    mutate({ niches: resolvedNiches, platform, experienceLevel });
  }

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 font-bold text-xl mb-2">
            <img src="/ogvnic-logo.png" alt="Ogvin" className="h-7 w-7 object-contain" />
            <span className="text-white">OGVNIC</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1">Set up your profile</h1>
          <p className="text-muted-foreground mt-1 text-sm">Takes 30 seconds — no fluff.</p>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex justify-between mb-2">
            {STEPS.map((label, i) => (
              <span
                key={label}
                className={`text-xs font-semibold ${i <= step ? "text-primary" : "text-muted-foreground/50"}`}
              >
                {label}
              </span>
            ))}
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Step Card */}
        <div className="bg-card border border-border/60 rounded-2xl shadow-sm overflow-hidden">
          <AnimatePresence mode="wait">

            {/* Step 1: Niches */}
            {step === 0 && (
              <motion.div
                key="step-niches"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
                className="p-6 sm:p-8"
              >
                <h2 className="text-xl font-bold mb-1">What do you create?</h2>
                <p className="text-sm text-muted-foreground mb-5">
                  Pick up to 3 niches that best describe your content.
                </p>

                <div className="flex flex-wrap gap-2">
                  {NICHE_OPTIONS.map(n => {
                    const selected = selectedNiches.includes(n.value);
                    const maxed = selectedNiches.length >= 3 && !selected;
                    return (
                      <button
                        key={n.value}
                        type="button"
                        onClick={() => toggleNiche(n.value)}
                        disabled={maxed}
                        className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all ${
                          selected
                            ? "border-primary bg-primary text-primary-foreground shadow"
                            : maxed
                            ? "border-border text-muted-foreground/40 cursor-not-allowed"
                            : "border-border text-foreground hover:border-primary/60 hover:bg-muted"
                        }`}
                      >
                        {selected && <Check className="inline h-3.5 w-3.5 mr-1 -mt-0.5" />}
                        {n.label}
                      </button>
                    );
                  })}
                </div>

                {/* "Other" custom niche input */}
                <AnimatePresence>
                  {hasOther && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 16 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <Input
                        placeholder="Enter your niche (e.g. Personal Branding)"
                        value={customNiche}
                        onChange={e => { setCustomNiche(e.target.value); setError(""); }}
                        maxLength={30}
                        className="rounded-xl"
                        autoFocus
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        3–30 characters · {customNiche.length}/30
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {selectedNiches.length > 0 && !hasOther && (
                  <p className="text-xs text-muted-foreground mt-4">
                    {selectedNiches.length}/3 selected
                    {selectedNiches.length === 3 && " — max reached"}
                  </p>
                )}
              </motion.div>
            )}

            {/* Step 2: Platform */}
            {step === 1 && (
              <motion.div
                key="step-platform"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
                className="p-6 sm:p-8"
              >
                <h2 className="text-xl font-bold mb-1">Where do you post?</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Your primary content platform.
                </p>

                <div className="grid grid-cols-3 gap-3">
                  {PLATFORMS.map(p => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => { setPlatform(p.value); setError(""); }}
                      className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 py-5 text-sm font-bold transition-all ${
                        platform === p.value
                          ? "border-primary bg-primary/10 text-primary shadow"
                          : "border-border text-muted-foreground hover:border-primary/40 hover:bg-muted"
                      }`}
                    >
                      {p.icon}
                      {p.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 3: Experience */}
            {step === 2 && (
              <motion.div
                key="step-experience"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
                className="p-6 sm:p-8"
              >
                <h2 className="text-xl font-bold mb-1">How experienced are you?</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Helps us match you with the right campaigns.
                </p>

                <div className="flex flex-col gap-3">
                  {EXPERIENCE_LEVELS.map(l => (
                    <button
                      key={l.value}
                      type="button"
                      onClick={() => { setExperienceLevel(l.value); setError(""); }}
                      className={`flex items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left transition-all ${
                        experienceLevel === l.value
                          ? "border-primary bg-primary/10 text-primary shadow"
                          : "border-border hover:border-primary/40 hover:bg-muted"
                      }`}
                    >
                      <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        experienceLevel === l.value ? "border-primary bg-primary" : "border-muted-foreground/30"
                      }`}>
                        {experienceLevel === l.value && <Check className="h-3 w-3 text-primary-foreground" />}
                      </div>
                      <div>
                        <p className="font-bold text-base">{l.label}</p>
                        <p className={`text-xs mt-0.5 ${experienceLevel === l.value ? "text-primary/70" : "text-muted-foreground"}`}>
                          {l.desc}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error message */}
          {error && (
            <div className="px-6 sm:px-8 pb-2">
              <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-4 py-3">{error}</p>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between gap-3 px-6 pb-6 sm:px-8 pt-4">
            {step > 0 ? (
              <Button variant="outline" onClick={prevStep} disabled={isPending} className="rounded-xl">
                Back
              </Button>
            ) : (
              <div />
            )}

            {step < STEPS.length - 1 ? (
              <Button onClick={nextStep} className="rounded-xl font-bold px-8">
                Next →
              </Button>
            ) : (
              <Button
                onClick={handleFinish}
                disabled={isPending}
                className="rounded-xl font-bold px-8"
              >
                {isPending ? "Finishing..." : "Start earning →"}
              </Button>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Need help?{" "}
          <a href="mailto:support@ogvnic.com" className="text-primary hover:underline">
            support@ogvnic.com
          </a>
        </p>
      </div>
    </div>
  );
}
