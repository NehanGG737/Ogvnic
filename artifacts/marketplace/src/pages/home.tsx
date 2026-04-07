import { Link } from "wouter";
import { motion } from "framer-motion";
import { PublicLayout } from "@/components/layout";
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
  Clapperboard,
  Smartphone,
  Flame,
  ChevronDown,
} from "lucide-react";

const WHY_OGVNIC = [
  {
    icon: ShieldCheck,
    label: "Verified Campaigns",
    desc: "Every brand is reviewed. Only real, paying campaigns reach creators.",
    gradient: "from-[#9b87f5] to-[#7c5cbf]",
  },
  {
    icon: Zap,
    label: "Fast Payouts (UPI)",
    desc: "Withdraw to UPI or bank. No 30-day waits, ever.",
    gradient: "from-[#9b87f5] to-[#5c87f5]",
  },
  {
    icon: BarChart3,
    label: "Real Analytics",
    desc: "Track your views, earnings, and growth in one clean dashboard.",
    gradient: "from-[#f587c8] to-[#9b87f5]",
  },
  {
    icon: Target,
    label: "Smart Matching",
    desc: "Campaigns matched to your niche and platform automatically.",
    gradient: "from-[#87f5c8] to-[#5c87f5]",
  },
];

const TESTIMONIALS = [
  {
    quote: "Got ₹4,200 in my first week. Literally just posted my regular content and brands paid me for it.",
    name: "Aditya R.",
    niche: "Finance Creator",
    initials: "AR",
    gradient: "from-[#9b87f5] to-[#7c5cbf]",
  },
  {
    quote: "Finally a platform where brands actually pay on time. No chasing anyone, no fake promises.",
    name: "Priya M.",
    niche: "Lifestyle Creator",
    initials: "PM",
    gradient: "from-[#f587c8] to-[#9b87f5]",
  },
  {
    quote: "Our first campaign got 3.2L views for ₹9,600. Better ROI than any paid ad we've run.",
    name: "Rahul S.",
    niche: "Founder, Bolt Supplements",
    initials: "RS",
    gradient: "from-[#5c87f5] to-[#9b87f5]",
  },
];

const STEPS = [
  {
    step: "01",
    icon: Rocket,
    title: "Join & Connect",
    desc: "Sign up in 2 minutes. Connect your YouTube or Instagram account.",
    gradient: "from-[#9b87f5] to-[#7c5cbf]",
  },
  {
    step: "02",
    icon: Clapperboard,
    title: "Choose UGC or Clipping",
    desc: "Create original content for brands, or clip viral videos — your choice.",
    gradient: "from-[#f587c8] to-[#9b87f5]",
  },
  {
    step: "03",
    icon: IndianRupee,
    title: "Post & Earn",
    desc: "Submit your content. Earn ₹ for every 1,000 views it gets.",
    gradient: "from-[#87f5c8] to-[#5c87f5]",
  },
];

const EARN_TIERS = [
  { views: "1K", earn: "₹30+", icon: Smartphone },
  { views: "10K", earn: "₹300+", icon: TrendingUp },
  { views: "1L", earn: "₹3,000+", icon: Flame },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut", delay: i * 0.1 },
  }),
};

export default function Home() {
  return (
    <PublicLayout dark>
      {/* ── HERO ── */}
      <section
        className="relative w-full overflow-hidden pb-16 pt-20 sm:pt-24 md:pb-24 md:pt-28 font-light text-white antialiased"
        style={{ background: "linear-gradient(135deg, #0a0613 0%, #150d27 100%)" }}
      >
        {/* Glow blobs */}
        <div
          className="pointer-events-none absolute right-0 top-0 h-1/2 w-1/2"
          style={{ background: "radial-gradient(circle at 70% 30%, rgba(155,135,245,0.18) 0%, transparent 60%)" }}
        />
        <div
          className="pointer-events-none absolute left-0 top-0 h-1/2 w-1/2 -scale-x-100"
          style={{ background: "radial-gradient(circle at 70% 30%, rgba(155,135,245,0.12) 0%, transparent 60%)" }}
        />
        <div
          className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px]"
          style={{ background: "radial-gradient(ellipse at center, rgba(155,135,245,0.1) 0%, transparent 70%)" }}
        />

        <div className="container relative z-10 mx-auto max-w-5xl px-4 text-center md:px-6">
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.12 } } }}
          >
            {/* Badge */}
            <motion.div variants={fadeUp}>
              <span className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#9b87f5]/30 bg-[#9b87f5]/8 px-4 py-1.5 text-xs font-semibold tracking-widest text-[#9b87f5] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                India's #1 Performance Creator Marketplace
              </span>
            </motion.div>

            {/* Heading */}
            <motion.h1
              variants={fadeUp}
              className="mx-auto mb-6 max-w-4xl text-5xl font-light leading-[1.1] md:text-6xl lg:text-7xl"
            >
              Turn Your Content Into{" "}
              <span className="font-semibold text-[#9b87f5]">Real Earnings</span>
            </motion.h1>

            {/* Subheading */}
            <motion.p
              variants={fadeUp}
              className="mx-auto mb-10 max-w-xl text-lg text-white/55 md:text-xl leading-relaxed"
            >
              Earn ₹ per 1,000 views on YouTube Shorts & Instagram Reels.
              No negotiations. No delays. Just results.
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={fadeUp}
              className="flex flex-col items-center justify-center gap-4 sm:flex-row"
            >
              <Link href="/signup">
                <button className="neumorphic-button relative overflow-hidden rounded-full border border-white/10 bg-gradient-to-b from-white/10 to-white/5 px-8 py-4 font-semibold text-white shadow-lg transition-all duration-300 hover:border-[#9b87f5]/40 hover:shadow-[0_0_24px_rgba(155,135,245,0.35)] flex items-center gap-2">
                  Start Earning
                  <ArrowRight className="h-4 w-4" />
                </button>
              </Link>
              <a
                href="#how-it-works"
                className="flex items-center gap-2 text-white/55 transition-colors hover:text-white text-sm"
              >
                See how it works
                <ChevronDown className="h-4 w-4" />
              </a>
            </motion.div>

            {/* Trust pills */}
            <motion.div
              variants={fadeUp}
              className="mt-10 flex flex-wrap items-center justify-center gap-4 text-sm text-white/40"
            >
              {["Free to join", "No minimum followers", "Paid in INR"].map(t => (
                <span key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#9b87f5]" />
                  {t}
                </span>
              ))}
            </motion.div>
          </motion.div>

          {/* ── Dashboard mockup card ── */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut", delay: 0.4 }}
            className="relative mt-16 mx-auto max-w-lg"
          >
            <div className="relative rounded-3xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 shadow-[0_0_60px_rgba(155,135,245,0.18)]">
              {/* Header row */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-xs text-white/40 font-medium">This Month</p>
                  <p className="text-4xl font-bold text-[#9b87f5]">₹14,280</p>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#9b87f5] to-[#7c5cbf] flex items-center justify-center shadow-lg shadow-[#9b87f5]/30">
                  <IndianRupee className="h-6 w-6 text-white" />
                </div>
              </div>

              <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold mb-5">
                <TrendingUp className="h-4 w-4" />
                +34% vs last month
              </div>

              <div className="border-t border-white/8 mb-5" />

              <div className="rounded-2xl bg-white/5 border border-white/8 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-white/40">Active Campaign</p>
                    <p className="font-bold text-sm text-white">Summer Tech Launch</p>
                  </div>
                  <span className="text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 rounded-full px-2.5 py-0.5">Live</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white/5 border border-white/8 p-3">
                    <p className="text-xs text-white/40">Views</p>
                    <p className="font-bold text-white flex items-center gap-1 mt-0.5">
                      <Eye className="h-3.5 w-3.5 text-[#9b87f5]" />
                      47.6K
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/8 p-3">
                    <p className="text-xs text-white/40">Earned</p>
                    <p className="font-bold text-[#9b87f5] mt-0.5">₹1,428</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-4">
                <div className="flex-1 h-1.5 bg-white/8 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#9b87f5] to-[#f587c8]" style={{ width: "68%" }} />
                </div>
                <span className="text-xs text-white/40 whitespace-nowrap">68% to payout</span>
              </div>
            </div>

            {/* Floating badges */}
            <div className="absolute -top-3 -right-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-xs font-bold px-3 py-2 shadow-lg whitespace-nowrap">
              ₹30+ per 1K views
            </div>
            <div className="absolute -bottom-3 -left-4 rounded-2xl border border-white/10 bg-white/8 backdrop-blur-sm px-3 py-2 shadow-lg text-xs font-medium flex items-center gap-2 text-white/80">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Payout processing...
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── STATS STRIP ── */}
      <section
        className="border-y border-white/8 py-8"
        style={{ background: "#0d0a1f" }}
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-3 divide-x divide-white/8">
            {[
              { value: "50+", label: "Creators" },
              { value: "100+", label: "Campaigns" },
              { value: "₹10L+", label: "Paid Out" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center py-3 px-2 sm:px-8">
                <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#9b87f5]">{value}</p>
                <p className="text-xs sm:text-sm text-white/40 font-medium mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── UGC vs CLIPPING ── */}
      <section
        className="py-20 md:py-28"
        style={{ background: "linear-gradient(180deg, #0d0a1f 0%, #0a0613 100%)" }}
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <span className="mb-4 inline-block rounded-full border border-[#9b87f5]/30 bg-[#9b87f5]/8 px-3 py-1 text-xs font-semibold tracking-widest text-[#9b87f5] uppercase">Two Ways to Earn</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-light text-white mt-4">Choose How You <span className="text-[#9b87f5] font-semibold">Earn</span></h2>
            <p className="text-white/45 mt-4 max-w-xl mx-auto text-base md:text-lg leading-relaxed">Whether you're an established creator or just starting — there's a path for you.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* UGC */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="group rounded-3xl border border-white/10 bg-white/4 backdrop-blur-sm p-8 space-y-5 hover:border-[#9b87f5]/40 hover:bg-white/6 transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#9b87f5] to-[#7c5cbf] flex items-center justify-center shadow-lg shadow-[#9b87f5]/25">
                  <Video className="h-7 w-7 text-white" />
                </div>
                <span className="text-xs font-bold tracking-widest border border-[#9b87f5]/30 text-[#9b87f5] rounded-full px-3 py-1 bg-[#9b87f5]/8">UGC</span>
              </div>
              <div>
                <h3 className="text-2xl font-semibold text-white mb-2">Create Original Content</h3>
                <p className="text-white/45 leading-relaxed text-sm">Shoot your own reels or shorts for brands. Express your creativity and earn more per view.</p>
              </div>
              <ul className="space-y-2.5">
                {["Full creative control", "Higher payouts", "Direct brand collaboration"].map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-white/70 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-[#9b87f5] shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup">
                <button className="neumorphic-button relative overflow-hidden w-full rounded-xl border border-[#9b87f5]/30 bg-gradient-to-b from-[#9b87f5]/15 to-[#9b87f5]/5 px-6 py-3 font-semibold text-[#9b87f5] transition-all duration-300 hover:border-[#9b87f5]/50 hover:shadow-[0_0_20px_rgba(155,135,245,0.25)] mt-2">
                  Start as UGC Creator →
                </button>
              </Link>
            </motion.div>

            {/* Clipping */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="group rounded-3xl border border-white/10 bg-white/4 backdrop-blur-sm p-8 space-y-5 hover:border-[#f587c8]/40 hover:bg-white/6 transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#f587c8] to-[#c55ba0] flex items-center justify-center shadow-lg shadow-[#f587c8]/25">
                  <Scissors className="h-7 w-7 text-white" />
                </div>
                <span className="text-xs font-bold tracking-widest border border-[#f587c8]/30 text-[#f587c8] rounded-full px-3 py-1 bg-[#f587c8]/8">CLIPPING</span>
              </div>
              <div>
                <h3 className="text-2xl font-semibold text-white mb-2">Clip Viral Content</h3>
                <p className="text-white/45 leading-relaxed text-sm">Use provided brand videos and create short viral clips. No shooting required — just editing skills.</p>
              </div>
              <ul className="space-y-2.5">
                {["No shooting required", "Faster earning cycles", "Beginner friendly"].map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-white/70 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-[#f587c8] shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup">
                <button className="neumorphic-button relative overflow-hidden w-full rounded-xl border border-[#f587c8]/30 bg-gradient-to-b from-[#f587c8]/15 to-[#f587c8]/5 px-6 py-3 font-semibold text-[#f587c8] transition-all duration-300 hover:border-[#f587c8]/50 hover:shadow-[0_0_20px_rgba(245,135,200,0.25)] mt-2">
                  Start Clipping →
                </button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section
        id="how-it-works"
        className="py-20 md:py-28 border-y border-white/8"
        style={{ background: "#0d0a1f" }}
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <span className="mb-4 inline-block rounded-full border border-[#9b87f5]/30 bg-[#9b87f5]/8 px-3 py-1 text-xs font-semibold tracking-widest text-[#9b87f5] uppercase">Simple Process</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-light text-white mt-4">How It <span className="text-[#9b87f5] font-semibold">Works</span></h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="rounded-2xl border border-white/10 bg-white/4 p-7 space-y-4 hover:border-white/20 hover:bg-white/6 transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${step.gradient} flex items-center justify-center shadow-lg`}>
                    <step.icon className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-5xl font-bold text-white/6 tabular-nums">{step.step}</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">{step.title}</h3>
                  <p className="text-white/45 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW YOU EARN ── */}
      <section
        className="py-20 md:py-28"
        style={{ background: "linear-gradient(180deg, #0a0613 0%, #0d0a1f 100%)" }}
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <span className="mb-4 inline-block rounded-full border border-[#f587c8]/30 bg-[#f587c8]/8 px-3 py-1 text-xs font-semibold tracking-widest text-[#f587c8] uppercase">Transparent Earnings</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-light text-white mt-4">How You <span className="text-[#9b87f5] font-semibold">Earn</span></h2>
            <p className="text-white/45 mt-4 text-base md:text-lg">More views = more money. Simple.</p>
          </div>

          <div className="grid grid-cols-3 gap-3 md:gap-5 max-w-3xl mx-auto mb-8">
            {EARN_TIERS.map(({ views, earn, icon: Icon }, i) => (
              <motion.div
                key={views}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-2xl border border-white/10 bg-white/4 p-6 text-center hover:border-[#9b87f5]/30 hover:bg-white/6 transition-all duration-300"
              >
                <div className="h-11 w-11 rounded-xl bg-[#9b87f5]/12 flex items-center justify-center mx-auto mb-4">
                  <Icon className="h-5 w-5 text-[#9b87f5]" />
                </div>
                <p className="text-white/45 font-medium text-sm mb-1">{views} views</p>
                <p className="text-3xl font-bold text-[#9b87f5]">{earn}</p>
              </motion.div>
            ))}
          </div>

          <p className="text-center text-sm text-white/35 flex items-center justify-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Updated within 24 hours · Minimum ₹30 per 1K views guaranteed
          </p>
        </div>
      </section>

      {/* ── WHY OGVNIC ── */}
      <section
        className="py-20 md:py-28 border-y border-white/8"
        style={{ background: "#0d0a1f" }}
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <span className="mb-4 inline-block rounded-full border border-[#9b87f5]/30 bg-[#9b87f5]/8 px-3 py-1 text-xs font-semibold tracking-widest text-[#9b87f5] uppercase">Why OGVNIC</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-light text-white mt-4">Built for <span className="text-[#9b87f5] font-semibold">real creators</span></h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_OGVNIC.map((f, i) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="rounded-2xl border border-white/10 bg-white/4 p-6 space-y-3 hover:border-[#9b87f5]/30 hover:bg-white/6 transition-all duration-300"
              >
                <div className={`h-11 w-11 rounded-xl bg-gradient-to-br ${f.gradient} flex items-center justify-center shadow-md`}>
                  <f.icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="font-semibold text-white">{f.label}</h3>
                <p className="text-white/45 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BUILT FOR BOTH SIDES ── */}
      <section
        className="py-20 md:py-28"
        style={{ background: "linear-gradient(180deg, #0a0613 0%, #0d0a1f 100%)" }}
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-light text-white">Built for <span className="text-[#9b87f5] font-semibold">both sides</span></h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Creators */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="rounded-3xl border border-white/10 bg-white/4 p-8 md:p-10 space-y-6 hover:border-[#9b87f5]/30 transition-all duration-300"
            >
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#9b87f5] to-[#5c87f5] flex items-center justify-center shadow-lg shadow-[#9b87f5]/20">
                <Star className="h-7 w-7 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#9b87f5] uppercase tracking-widest mb-2">For Creators</p>
                <h3 className="text-2xl font-semibold text-white mb-4">Turn content into income</h3>
                <ul className="space-y-3">
                  {[
                    "Earn per view — not per follower count",
                    "No minimum subscriber requirement",
                    "YouTube Shorts + Instagram Reels",
                    "Direct UPI / bank payouts",
                  ].map(item => (
                    <li key={item} className="flex items-center gap-3 text-white/50 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-[#9b87f5] shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <Link href="/signup">
                <button className="neumorphic-button relative overflow-hidden rounded-full border border-[#9b87f5]/30 bg-gradient-to-b from-[#9b87f5]/15 to-[#9b87f5]/5 px-6 py-3 font-semibold text-[#9b87f5] transition-all duration-300 hover:border-[#9b87f5]/50 hover:shadow-[0_0_20px_rgba(155,135,245,0.25)]">
                  Join as Creator →
                </button>
              </Link>
            </motion.div>

            {/* Brands */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="rounded-3xl border border-white/10 bg-white/4 p-8 md:p-10 space-y-6 hover:border-[#f587c8]/30 transition-all duration-300"
            >
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#f587c8] to-[#c55ba0] flex items-center justify-center shadow-lg shadow-[#f587c8]/20">
                <Target className="h-7 w-7 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#f587c8] uppercase tracking-widest mb-2">For Brands</p>
                <h3 className="text-2xl font-semibold text-white mb-4">Pay only for results</h3>
                <ul className="space-y-3">
                  {[
                    "Pay per 1K views — no upfront risks",
                    "Access 10,000+ Indian creators",
                    "Real-time view tracking & analytics",
                    "Full control over creator selection",
                  ].map(item => (
                    <li key={item} className="flex items-center gap-3 text-white/50 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-[#f587c8] shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <Link href="/signup">
                <button className="neumorphic-button relative overflow-hidden rounded-full border border-[#f587c8]/30 bg-gradient-to-b from-[#f587c8]/15 to-[#f587c8]/5 px-6 py-3 font-semibold text-[#f587c8] transition-all duration-300 hover:border-[#f587c8]/50 hover:shadow-[0_0_20px_rgba(245,135,200,0.25)]">
                  Launch Campaign →
                </button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section
        className="py-20 md:py-28 border-t border-white/8"
        style={{ background: "#0d0a1f" }}
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <span className="mb-4 inline-block rounded-full border border-emerald-500/30 bg-emerald-500/8 px-3 py-1 text-xs font-semibold tracking-widest text-emerald-400 uppercase">Real People, Real Results</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-light text-white mt-4">Creators <span className="text-[#9b87f5] font-semibold">love OGVNIC</span></h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="rounded-2xl border border-white/10 bg-white/4 p-7 space-y-5 hover:border-[#9b87f5]/30 hover:bg-white/6 transition-all duration-300"
              >
                <p className="text-white/60 text-sm leading-relaxed italic">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                    {t.initials}
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{t.name}</p>
                    <p className="text-white/40 text-xs">{t.niche}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section
        className="relative py-24 md:py-36 overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0a0613 0%, #150d27 100%)" }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(ellipse at center, rgba(155,135,245,0.15) 0%, transparent 65%)" }}
        />
        <div className="container relative z-10 mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span className="mb-6 inline-block rounded-full border border-[#9b87f5]/30 bg-[#9b87f5]/8 px-3 py-1 text-xs font-semibold tracking-widest text-[#9b87f5] uppercase">Get Started Today</span>
            <h2 className="mx-auto mb-6 max-w-3xl text-4xl md:text-5xl lg:text-6xl font-light text-white leading-tight">
              Ready to turn views into <span className="text-[#9b87f5] font-semibold">₹ earnings?</span>
            </h2>
            <p className="mx-auto mb-10 max-w-lg text-base md:text-lg text-white/45 leading-relaxed">
              Join thousands of Indian creators and brands already earning on OGVNIC.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup">
                <button className="neumorphic-button relative overflow-hidden rounded-full border border-white/10 bg-gradient-to-b from-white/10 to-white/5 px-10 py-4 font-semibold text-white shadow-lg transition-all duration-300 hover:border-[#9b87f5]/40 hover:shadow-[0_0_28px_rgba(155,135,245,0.4)] flex items-center gap-2 text-base">
                  Start Earning Free
                  <ArrowRight className="h-5 w-5" />
                </button>
              </Link>
              <Link href="/login">
                <button className="text-white/50 hover:text-white text-sm transition-colors">
                  Already have an account? Log in →
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
}
