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
  Scissors,
  Video,
  Sparkles,
  Users,
  Clapperboard,
  Smartphone,
  Flame,
} from "lucide-react";

const WHY_KRIYA = [
  {
    icon: ShieldCheck,
    label: "Verified Campaigns",
    desc: "Every brand is reviewed. Only real, paying campaigns.",
    color: "text-blue-600",
    bg: "bg-blue-500/10",
  },
  {
    icon: Zap,
    label: "Fast Payouts (UPI)",
    desc: "Withdraw to UPI or bank. No 30-day waits.",
    color: "text-violet-600",
    bg: "bg-violet-500/10",
  },
  {
    icon: BarChart3,
    label: "Real Analytics",
    desc: "Track your views, earnings, and growth in one place.",
    color: "text-pink-600",
    bg: "bg-pink-500/10",
  },
  {
    icon: Target,
    label: "Smart Matching",
    desc: "Campaigns matched to your niche and platform automatically.",
    color: "text-emerald-600",
    bg: "bg-emerald-500/10",
  },
];

const TESTIMONIALS = [
  {
    quote: "Got ₹4,200 in my first week. Literally just posted my regular content and brands paid me for it.",
    name: "Aditya R.",
    niche: "Finance creator",
    initials: "AR",
    from: "from-violet-500",
    to: "to-purple-600",
  },
  {
    quote: "Finally a platform where brands actually pay on time. No chasing anyone, no fake promises.",
    name: "Priya M.",
    niche: "Lifestyle creator",
    initials: "PM",
    from: "from-pink-500",
    to: "to-rose-600",
  },
  {
    quote: "Our first campaign got 3.2L views for ₹9,600. Better ROI than any paid ad we've run.",
    name: "Rahul S.",
    niche: "Founder, Bolt Supplements",
    initials: "RS",
    from: "from-blue-500",
    to: "to-cyan-600",
  },
];

const STEPS = [
  {
    step: "01",
    icon: Rocket,
    title: "Join & Connect",
    desc: "Sign up in 2 minutes. Connect your YouTube or Instagram account.",
    color: "text-violet-600",
    bg: "bg-violet-500/10",
  },
  {
    step: "02",
    icon: Clapperboard,
    title: "Choose UGC or Clipping",
    desc: "Create original content for brands, or clip viral videos — choose what suits you.",
    color: "text-pink-600",
    bg: "bg-pink-500/10",
  },
  {
    step: "03",
    icon: IndianRupee,
    title: "Post & Earn",
    desc: "Submit your content. Earn ₹ for every 1,000 views it gets.",
    color: "text-emerald-600",
    bg: "bg-emerald-500/10",
  },
];

const EARN_TIERS = [
  { views: "1K", earn: "₹30+", icon: Smartphone, color: "text-violet-600", bg: "bg-violet-50" },
  { views: "10K", earn: "₹300+", icon: TrendingUp, color: "text-blue-600", bg: "bg-blue-50" },
  { views: "1L", earn: "₹3,000+", icon: Flame, color: "text-pink-600", bg: "bg-pink-50" },
];

export default function Home() {
  return (
    <PublicLayout>

      {/* ── HERO ── */}
      <section className="relative overflow-hidden bg-[#FAFAFB] pt-16 pb-20 lg:pt-32 lg:pb-40">
        {/* single soft glow — no blobs or animations */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-600 via-pink-500 to-blue-500" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-br from-violet-400/10 via-pink-400/8 to-blue-400/8 rounded-full blur-3xl -z-10" />

        <div className="container mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">

            {/* Left */}
            <div className="space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-700 text-xs sm:text-sm font-semibold">
                <Sparkles className="h-3.5 w-3.5" />
                India's #1 Performance Creator Marketplace
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05] text-[#0F172A]">
                Turn Your Content{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-pink-500 to-blue-500">
                  Into Real Earnings
                </span>
              </h1>

              <p className="text-base sm:text-lg md:text-xl text-[#6B7280] leading-relaxed max-w-lg mx-auto lg:mx-0">
                Earn ₹ per 1,000 views. No negotiations. No delays.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-start justify-center lg:justify-start gap-3">
                <Link href="/signup" className="block">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto h-12 sm:h-13 px-8 rounded-full text-base font-bold bg-gradient-to-r from-violet-600 via-pink-500 to-blue-500 hover:opacity-90 border-0 shadow-lg shadow-violet-500/25 transition-all duration-200 group"
                  >
                    Start Earning
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link href="/signup" className="block">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto h-12 sm:h-13 px-8 rounded-full text-base font-bold border-[#0F172A]/20 text-[#0F172A] hover:border-violet-400 hover:text-violet-600 transition-all duration-200"
                  >
                    For Brands →
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-sm text-[#6B7280]">
                {["Free to join", "No minimum followers", "Get paid in INR"].map(t => (
                  <span key={t} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Right — floating analytics card (hidden on mobile) */}
            <div className="hidden lg:flex items-center justify-center lg:justify-end">
              <div className="relative w-full max-w-[340px]">
                {/* Card */}
                <div className="bg-white rounded-3xl p-6 shadow-2xl shadow-violet-900/10 border border-[#E5E7EB] space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-[#6B7280] font-medium">This Month</p>
                      <p className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-pink-500">₹14,280</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                      <IndianRupee className="h-6 w-6 text-white" />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-emerald-600 text-sm font-semibold">
                    <TrendingUp className="h-4 w-4" />
                    +34% vs last month
                  </div>

                  <div className="border-t border-[#F3F4F6]" />

                  <div className="bg-[#FAFAFB] rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-[#6B7280]">Active Campaign</p>
                        <p className="font-bold text-sm text-[#0F172A]">Summer Tech Launch</p>
                      </div>
                      <span className="text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full px-2.5 py-0.5">Live</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="bg-white rounded-xl p-3 border border-[#E5E7EB]">
                        <p className="text-xs text-[#6B7280]">Views</p>
                        <p className="font-bold text-[#0F172A] flex items-center gap-1 mt-0.5">
                          <Eye className="h-3.5 w-3.5 text-blue-500" />
                          47.6K
                        </p>
                      </div>
                      <div className="bg-white rounded-xl p-3 border border-[#E5E7EB]">
                        <p className="text-xs text-[#6B7280]">Earned</p>
                        <p className="font-bold text-violet-600 mt-0.5">₹1,428</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-[#F3F4F6] rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-violet-500 to-pink-500 rounded-full" style={{ width: "68%" }} />
                    </div>
                    <span className="text-xs text-[#6B7280] whitespace-nowrap">68% to payout</span>
                  </div>
                </div>

                {/* Floating badges */}
                <div className="absolute -top-4 -right-4 bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-xs font-bold rounded-2xl px-3 py-2 shadow-lg whitespace-nowrap">
                  ₹30+ per 1K views
                </div>
                <div className="absolute -bottom-4 -left-4 bg-white border border-[#E5E7EB] rounded-2xl px-3 py-2 shadow-lg text-xs font-medium flex items-center gap-2 text-[#0F172A]">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Payout processing...
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── TRUST STRIP ── */}
      <section className="py-8 border-y bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-3 divide-x divide-[#E5E7EB]">
            {[
              { value: "50+", label: "Creators" },
              { value: "100+", label: "Campaigns" },
              { value: "₹10L+", label: "Paid Out" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center py-3 px-2 sm:px-8">
                <p className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-pink-500">{value}</p>
                <p className="text-xs sm:text-sm text-[#6B7280] font-medium mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CHOOSE HOW YOU EARN (UGC vs CLIPPING) ── */}
      <section className="py-16 md:py-24 bg-[#FAFAFB]">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-10 md:mb-12">
            <p className="text-xs sm:text-sm font-bold text-violet-600 uppercase tracking-widest mb-3">Two Ways to Earn</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0F172A]">Choose How You Earn</h2>
            <p className="text-base sm:text-lg text-[#6B7280] mt-4 max-w-xl mx-auto">Whether you're a creator or just starting out — there's a path for you.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">

            {/* UGC Card */}
            <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 space-y-5">
              <div className="flex items-center justify-between">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                  <Video className="h-7 w-7 text-white" />
                </div>
                <span className="text-xs font-extrabold tracking-widest bg-violet-100 text-violet-700 border border-violet-200 rounded-full px-3 py-1">UGC</span>
              </div>
              <div>
                <h3 className="text-2xl font-extrabold text-[#0F172A] mb-2">Create Original Content</h3>
                <p className="text-[#6B7280] leading-relaxed">Shoot your own reels or shorts for brands. Express your creativity and earn more.</p>
              </div>
              <ul className="space-y-2.5">
                {["Full creative control", "Higher payouts", "Brand collaboration"].map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-[#0F172A] text-sm font-medium">
                    <CheckCircle2 className="h-4 w-4 text-violet-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup">
                <Button className="w-full rounded-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 hover:opacity-90 border-0 shadow-md shadow-violet-500/20 mt-2">
                  Start as UGC Creator →
                </Button>
              </Link>
            </div>

            {/* Clipping Card */}
            <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 space-y-5">
              <div className="flex items-center justify-between">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/25">
                  <Scissors className="h-7 w-7 text-white" />
                </div>
                <span className="text-xs font-extrabold tracking-widest bg-pink-100 text-pink-700 border border-pink-200 rounded-full px-3 py-1">CLIPPING</span>
              </div>
              <div>
                <h3 className="text-2xl font-extrabold text-[#0F172A] mb-2">Clip Viral Content</h3>
                <p className="text-[#6B7280] leading-relaxed">Use provided videos from brands and create short viral clips. No shooting required.</p>
              </div>
              <ul className="space-y-2.5">
                {["No shooting required", "Faster earning", "Beginner friendly"].map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-[#0F172A] text-sm font-medium">
                    <CheckCircle2 className="h-4 w-4 text-pink-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup">
                <Button className="w-full rounded-xl font-bold bg-gradient-to-r from-pink-500 to-rose-600 hover:opacity-90 border-0 shadow-md shadow-pink-500/20 mt-2">
                  Start Clipping →
                </Button>
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-16 md:py-24 bg-white border-y">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-10 md:mb-14">
            <p className="text-xs sm:text-sm font-bold text-violet-600 uppercase tracking-widest mb-3">Simple Process</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0F172A]">How It Works</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {STEPS.map((step) => (
              <div key={step.step} className="bg-[#FAFAFB] rounded-2xl p-7 border border-[#E5E7EB] space-y-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${step.bg} ${step.color}`}>
                    <step.icon className="h-6 w-6" />
                  </div>
                  <span className="text-5xl font-extrabold text-[#0F172A]/8 tabular-nums">{step.step}</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A] mb-1">{step.title}</h3>
                  <p className="text-[#6B7280] text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW YOU EARN ── */}
      <section className="py-16 md:py-24 bg-[#FAFAFB]">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-10 md:mb-14">
            <p className="text-xs sm:text-sm font-bold text-pink-600 uppercase tracking-widest mb-3">Transparent Earnings</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0F172A]">How You Earn</h2>
            <p className="text-base sm:text-lg text-[#6B7280] mt-4">More views = more money. Simple.</p>
          </div>

          <div className="grid grid-cols-3 gap-3 md:gap-5 max-w-3xl mx-auto mb-8">
            {EARN_TIERS.map(({ views, earn, icon: Icon, color, bg }) => (
              <div key={views} className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm text-center hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className={`h-11 w-11 rounded-xl ${bg} flex items-center justify-center mx-auto mb-4`}>
                  <Icon className={`h-5 w-5 ${color}`} />
                </div>
                <p className="text-[#6B7280] font-medium text-sm mb-1">{views} views</p>
                <p className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-pink-500">{earn}</p>
              </div>
            ))}
          </div>

          <p className="text-center text-sm text-[#6B7280] flex items-center justify-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            Updated manually within 24 hours · Minimum ₹30 per 1K views guaranteed
          </p>
        </div>
      </section>

      {/* ── WHY KRIYA (4 cards) ── */}
      <section className="py-16 md:py-24 bg-white border-y">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-10 md:mb-14">
            <p className="text-xs sm:text-sm font-bold text-blue-600 uppercase tracking-widest mb-3">Why OGVNIC</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0F172A]">Built for real creators</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_KRIYA.map((f) => (
              <div key={f.label} className="bg-[#FAFAFB] rounded-2xl p-6 border border-[#E5E7EB] space-y-3 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${f.bg} ${f.color}`}>
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-[#0F172A]">{f.label}</h3>
                <p className="text-[#6B7280] text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BUILT FOR BOTH SIDES ── */}
      <section className="py-16 md:py-24 bg-[#FAFAFB]">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-10 md:mb-12">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0F172A]">Built for both sides</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">

            {/* Creators */}
            <div className="bg-white rounded-3xl p-7 md:p-10 border border-[#E5E7EB] shadow-sm space-y-6 hover:shadow-lg transition-shadow">
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center shadow-md shadow-violet-500/20">
                <Star className="h-7 w-7 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-2">For Creators</p>
                <h3 className="text-2xl font-extrabold text-[#0F172A] mb-4">Turn content into income</h3>
                <ul className="space-y-3">
                  {[
                    "Earn per view — not per follower count",
                    "No minimum subscriber requirement",
                    "YouTube Shorts + Instagram Reels",
                    "Direct UPI / bank payouts",
                  ].map(item => (
                    <li key={item} className="flex items-center gap-3 text-[#6B7280] text-sm">
                      <CheckCircle2 className="h-4 w-4 text-violet-500 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <Link href="/signup">
                <Button className="rounded-full font-bold bg-gradient-to-r from-violet-600 to-blue-500 hover:opacity-90 border-0 shadow-md shadow-violet-500/20">
                  Join as Creator →
                </Button>
              </Link>
            </div>

            {/* Brands */}
            <div className="bg-white rounded-3xl p-7 md:p-10 border border-[#E5E7EB] shadow-sm space-y-6 hover:shadow-lg transition-shadow">
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center shadow-md shadow-pink-500/20">
                <Target className="h-7 w-7 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-pink-600 uppercase tracking-widest mb-2">For Brands</p>
                <h3 className="text-2xl font-extrabold text-[#0F172A] mb-4">Pay only for results</h3>
                <ul className="space-y-3">
                  {[
                    "Pay per 1K views — no upfront risks",
                    "Access 10,000+ Indian creators",
                    "Real-time view tracking & analytics",
                    "Full control over creator selection",
                  ].map(item => (
                    <li key={item} className="flex items-center gap-3 text-[#6B7280] text-sm">
                      <CheckCircle2 className="h-4 w-4 text-pink-500 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <Link href="/signup">
                <Button className="rounded-full font-bold bg-gradient-to-r from-pink-600 to-orange-500 hover:opacity-90 border-0 shadow-md shadow-pink-500/20">
                  Launch Campaign →
                </Button>
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-16 md:py-24 bg-white border-t">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-10 md:mb-14">
            <p className="text-xs sm:text-sm font-bold text-emerald-600 uppercase tracking-widest mb-3">Real People, Real Results</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0F172A]">Creators love OGVNIC</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="bg-[#FAFAFB] rounded-3xl p-7 border border-[#E5E7EB] space-y-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex gap-0.5">
                  {Array(5).fill(0).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-[#374151] text-sm leading-relaxed">"{t.quote}"</p>
                <div className="flex items-center gap-3 pt-1">
                  <div className={`h-11 w-11 rounded-full bg-gradient-to-br ${t.from} ${t.to} flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                    {t.initials}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-[#0F172A] leading-none">{t.name}</p>
                    <p className="text-xs text-[#6B7280] mt-1">{t.niche}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-pink-500 to-blue-500 -z-10" />
        <div className="absolute inset-0 bg-[#0F172A]/30 -z-10" />

        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto space-y-6 md:space-y-8">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Start earning with your content today
            </h2>
            <p className="text-base sm:text-xl text-white/80">
              Join thousands of Indian creators already earning on OGVNIC.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
              <Link href="/signup" className="block">
                <Button size="lg" className="w-full sm:w-auto h-12 sm:h-14 px-10 rounded-full text-base font-bold bg-white text-violet-700 hover:bg-white/90 border-0 shadow-xl shadow-black/20 transition-all group">
                  Join as Creator
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/signup" className="block">
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 sm:h-14 px-10 rounded-full text-base font-bold border-white/40 text-white hover:bg-white/10 hover:border-white transition-all">
                  Launch Campaign
                </Button>
              </Link>
            </div>
            <p className="text-xs sm:text-sm text-white/60 flex items-center justify-center gap-2">
              <Users className="h-4 w-4" />
              50+ creators · Free to join · Instant payouts
            </p>
          </div>
        </div>
      </section>

    </PublicLayout>
  );
}
