import { Link } from "wouter";
import { PublicLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  IndianRupee,
  Zap,
  ShieldCheck,
  TrendingUp,
  BarChart3,
  Target,
  Rocket,
  Star,
  CheckCircle2,
  Eye,
  Play,
  Sparkles,
} from "lucide-react";

const FEATURES = [
  { icon: IndianRupee, label: "Instant Earnings", desc: "Get paid per 1000 views the moment views are verified.", color: "from-violet-500 to-purple-600" },
  { icon: ShieldCheck, label: "Verified Campaigns", desc: "Every brand is reviewed. Only real, paying campaigns.", color: "from-blue-500 to-cyan-500" },
  { icon: Zap, label: "Fast Payouts", desc: "Withdraw to UPI or bank. No 30-day waits.", color: "from-pink-500 to-rose-500" },
  { icon: BarChart3, label: "Real Analytics", desc: "Track your views, earnings and growth in real-time.", color: "from-orange-500 to-amber-500" },
  { icon: Target, label: "Smart Matching", desc: "Campaigns matched to your niche and platform.", color: "from-emerald-500 to-teal-500" },
  { icon: Rocket, label: "Growth Boost", desc: "Approved creators get priority access to new campaigns.", color: "from-violet-500 to-pink-500" },
];

const TESTIMONIALS = [
  {
    quote: "Got ₹4,200 in my first week. Literally just posted my regular content and brands paid me for it.",
    name: "Aditya R.",
    handle: "@adityacreates",
    niche: "Finance creator",
  },
  {
    quote: "Finally a platform where brands actually pay on time. No chasing anyone, no fake promises.",
    name: "Priya M.",
    handle: "@priyalifestyle",
    niche: "Lifestyle creator",
  },
  {
    quote: "Our first campaign got 3.2L views for ₹9,600. Better ROI than any paid ad we've ever run.",
    name: "Rahul S.",
    handle: "Founder, Bolt Supplements",
    niche: "Brand",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Join & Connect",
    desc: "Sign up in 2 minutes. Connect your YouTube or Instagram account.",
    icon: Rocket,
    color: "from-violet-500 to-purple-600",
  },
  {
    step: "02",
    title: "Post Content",
    desc: "Apply to matching campaigns. Create your reel or short and submit the link.",
    icon: Play,
    color: "from-blue-500 to-cyan-500",
  },
  {
    step: "03",
    title: "Get Paid",
    desc: "We track your views. You earn ₹ per 1000 views, automatically.",
    icon: IndianRupee,
    color: "from-pink-500 to-rose-500",
  },
];

export default function Home() {
  return (
    <PublicLayout>

      {/* ── HERO ── */}
      <section className="relative overflow-hidden pt-20 pb-32 lg:pt-32 lg:pb-48">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-violet-950/40 via-background to-background -z-10" />
        {/* Blobs */}
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDuration: "4s" }} />
        <div className="absolute top-32 right-1/4 w-72 h-72 bg-pink-500/15 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDuration: "6s" }} />
        <div className="absolute bottom-10 left-1/3 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDuration: "5s" }} />

        <div className="container mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Left — text */}
            <div className="space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm font-medium">
                <Sparkles className="h-4 w-4" />
                India's #1 Performance Creator Marketplace
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05]">
                Where Creators Turn{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-pink-400 to-blue-400">
                  Views Into ₹₹₹
                </span>
              </h1>

              <p className="text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Brands pay you for real performance. No fake deals. No waiting.
                Just post, grow, and earn.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <Link href="/signup">
                  <Button
                    size="lg"
                    className="h-14 px-8 rounded-full text-base font-bold w-full sm:w-auto bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 border-0 shadow-xl shadow-violet-500/30 hover:shadow-violet-500/50 transition-all duration-300 group"
                  >
                    Start Earning
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-14 px-8 rounded-full text-base font-bold w-full sm:w-auto border-border/60 hover:border-violet-400 hover:text-violet-400 transition-all duration-300"
                  >
                    For Brands →
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-6 justify-center lg:justify-start text-sm text-muted-foreground">
                {["Free to join", "No minimum followers", "Get paid in INR"].map(t => (
                  <span key={t} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Right — mock UI */}
            <div className="relative flex items-center justify-center lg:justify-end">
              <div className="relative w-full max-w-sm">
                {/* Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-violet-500/30 to-pink-500/20 blur-3xl scale-110 -z-10" />

                {/* Earnings Card */}
                <div className="bg-card/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium">This Month</p>
                      <p className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-pink-400">₹14,280</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                      <IndianRupee className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
                    <TrendingUp className="h-4 w-4" />
                    +34% vs last month
                  </div>

                  {/* Divider */}
                  <div className="border-t border-border/30" />

                  {/* Campaign card */}
                  <div className="bg-muted/40 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Active Campaign</p>
                        <p className="font-bold text-sm">Summer Tech Launch</p>
                      </div>
                      <span className="text-xs font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-full px-2.5 py-0.5">Live</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-background/60 rounded-xl p-3">
                        <p className="text-xs text-muted-foreground">Views</p>
                        <p className="font-bold flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5 text-blue-400" />
                          47.6K
                        </p>
                      </div>
                      <div className="bg-background/60 rounded-xl p-3">
                        <p className="text-xs text-muted-foreground">Earned</p>
                        <p className="font-bold text-violet-400">₹1,428</p>
                      </div>
                    </div>
                  </div>

                  {/* Views tracker */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-violet-500 to-pink-500 rounded-full" style={{ width: "68%" }} />
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">68% to payout</span>
                  </div>
                </div>

                {/* Floating badge */}
                <div className="absolute -top-4 -right-4 bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-xs font-bold rounded-2xl px-3 py-2 shadow-lg shadow-emerald-500/30 whitespace-nowrap">
                  ₹30+ per 1K views
                </div>
                <div className="absolute -bottom-4 -left-4 bg-card border border-border/60 rounded-2xl px-3 py-2 shadow-lg text-xs font-medium flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Payout processing...
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST STRIP ── */}
      <section className="py-10 border-y bg-card/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-3 divide-x divide-border">
            {[
              { value: "10K+", label: "Creators" },
              { value: "500+", label: "Campaigns" },
              { value: "₹10L+", label: "Paid Out" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center py-4 px-8">
                <p className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-pink-400">{value}</p>
                <p className="text-sm text-muted-foreground font-medium mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-violet-950/10 via-transparent to-transparent -z-10" />
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-bold text-violet-400 uppercase tracking-widest mb-3">Simple Process</p>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">How It Works</h2>
            <p className="text-lg text-muted-foreground mt-4 max-w-xl mx-auto">Three steps from signup to your first payout.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map((step, i) => (
              <div
                key={i}
                className="relative group rounded-3xl p-px bg-gradient-to-br hover:scale-[1.02] transition-transform duration-300 cursor-default"
                style={{ background: `linear-gradient(135deg, rgba(139,92,246,0.3) 0%, rgba(236,72,153,0.2) 100%)` }}
              >
                <div className="h-full bg-card rounded-3xl p-8 space-y-5">
                  <div className="flex items-center justify-between">
                    <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg`}>
                      <step.icon className="h-7 w-7 text-white" />
                    </div>
                    <span className="text-5xl font-extrabold text-muted/20 tabular-nums">{step.step}</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── EARNING EXPLAINER ── */}
      <section className="py-24 bg-card border-y">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <p className="text-sm font-bold text-pink-400 uppercase tracking-widest">Transparent Earnings</p>
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">How You Earn</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p className="flex items-start gap-3">
                  <span className="h-7 w-7 rounded-full bg-violet-500/10 text-violet-400 flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">1</span>
                  You post a Reel or Short for a brand campaign.
                </p>
                <p className="flex items-start gap-3">
                  <span className="h-7 w-7 rounded-full bg-pink-500/10 text-pink-400 flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">2</span>
                  Kriya tracks your views in real-time.
                </p>
                <p className="flex items-start gap-3">
                  <span className="h-7 w-7 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">3</span>
                  You get paid ₹ for every 1,000 views. Simple.
                </p>
              </div>
              <Link href="/signup">
                <Button className="rounded-full h-12 px-8 font-bold bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 border-0 shadow-lg shadow-violet-500/20 mt-2">
                  Start Earning Now →
                </Button>
              </Link>
            </div>

            {/* Example calculator card */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500/20 to-pink-500/10 blur-3xl -z-10" />
              <div className="bg-card border border-border/60 rounded-3xl p-8 space-y-6 shadow-2xl">
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Example</p>
                <div className="space-y-4">
                  {[
                    { views: "1,000", earn: "₹30+" },
                    { views: "10,000", earn: "₹300+" },
                    { views: "1,00,000", earn: "₹3,000+" },
                    { views: "10,00,000", earn: "₹30,000+" },
                  ].map(({ views, earn }) => (
                    <div key={views} className="flex items-center justify-between py-3 border-b border-border/30 last:border-0">
                      <div className="flex items-center gap-3">
                        <Eye className="h-4 w-4 text-muted-foreground" />
                        <span className="font-semibold">{views} views</span>
                      </div>
                      <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-pink-400 text-lg">{earn}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">Actual earnings vary by campaign. Minimum ₹30 per 1K views guaranteed.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURE GRID ── */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-950/10 to-transparent -z-10" />
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-bold text-blue-400 uppercase tracking-widest mb-3">Why Kriya</p>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">Built for real creators</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="group relative rounded-3xl p-px hover:scale-[1.02] transition-all duration-300"
                style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.2) 0%, rgba(236,72,153,0.15) 100%)" }}
              >
                <div className="h-full bg-card/80 backdrop-blur-sm rounded-3xl p-6 space-y-4 border border-white/5">
                  <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center shadow-lg`}>
                    <f.icon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">{f.label}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CREATOR vs BRAND SPLIT ── */}
      <section className="py-24 bg-card border-y">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">Built for both sides</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Creator */}
            <div className="relative rounded-3xl p-px" style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.5) 0%, rgba(59,130,246,0.3) 100%)" }}>
              <div className="bg-card rounded-3xl p-10 h-full space-y-6">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                  <Star className="h-7 w-7 text-white" />
                </div>
                <div>
                  <p className="text-xs font-bold text-violet-400 uppercase tracking-widest mb-2">For Creators</p>
                  <h3 className="text-2xl font-extrabold mb-4">Turn content into income</h3>
                  <ul className="space-y-3">
                    {[
                      "Earn per view — not per follower count",
                      "No minimum subscriber requirement",
                      "YouTube Shorts + Instagram Reels",
                      "Direct UPI / bank payouts",
                    ].map(item => (
                      <li key={item} className="flex items-center gap-3 text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4 text-violet-400 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href="/signup">
                  <Button className="rounded-full font-bold bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 border-0 shadow-lg shadow-violet-500/20">
                    Join as Creator →
                  </Button>
                </Link>
              </div>
            </div>

            {/* Brand */}
            <div className="relative rounded-3xl p-px" style={{ background: "linear-gradient(135deg, rgba(236,72,153,0.4) 0%, rgba(245,158,11,0.3) 100%)" }}>
              <div className="bg-card rounded-3xl p-10 h-full space-y-6">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center shadow-lg shadow-pink-500/30">
                  <Target className="h-7 w-7 text-white" />
                </div>
                <div>
                  <p className="text-xs font-bold text-pink-400 uppercase tracking-widest mb-2">For Brands</p>
                  <h3 className="text-2xl font-extrabold mb-4">Pay only for results</h3>
                  <ul className="space-y-3">
                    {[
                      "Pay per 1K views — no upfront risks",
                      "Access 10,000+ Indian creators",
                      "Real-time view tracking & analytics",
                      "Full control over creator selection",
                    ].map(item => (
                      <li key={item} className="flex items-center gap-3 text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4 text-pink-400 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href="/signup">
                  <Button className="rounded-full font-bold bg-gradient-to-r from-pink-600 to-orange-500 hover:from-pink-500 hover:to-orange-400 border-0 shadow-lg shadow-pink-500/20">
                    Launch Campaign →
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute top-0 left-1/3 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl -z-10" />
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-bold text-emerald-400 uppercase tracking-widest mb-3">Real People, Real Results</p>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">Creators love Kriya</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div
                key={i}
                className="rounded-3xl p-6 space-y-5 border border-border/60 bg-card hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex gap-1">
                  {Array(5).fill(0).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-sm leading-none">{t.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{t.niche}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-950/50 via-pink-950/20 to-blue-950/30 -z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-600/20 rounded-full blur-3xl -z-10" />
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto space-y-8">
            <p className="text-sm font-bold text-violet-400 uppercase tracking-widest">The time is now</p>
            <h2 className="text-5xl md:text-6xl font-extrabold tracking-tight">
              Ready to start{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-pink-400 to-blue-400">
                earning?
              </span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Join thousands of Indian creators turning their views into income.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center">
              <Link href="/signup">
                <Button
                  size="lg"
                  className="h-14 px-10 rounded-full text-base font-bold bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 border-0 shadow-2xl shadow-violet-500/30 hover:shadow-violet-500/50 transition-all duration-300 group w-full sm:w-auto"
                >
                  Join as Creator
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/signup">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14 px-10 rounded-full text-base font-bold border-border/60 hover:border-pink-400 hover:text-pink-400 transition-all duration-300 w-full sm:w-auto"
                >
                  Launch Campaign
                </Button>
              </Link>
            </div>
            <p className="text-xs text-muted-foreground">No credit card required. No minimum followers. Start in 2 minutes.</p>
          </div>
        </div>
      </section>

    </PublicLayout>
  );
}
