import { Link } from "wouter";
import { PublicLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, IndianRupee, Zap, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32 lg:pt-32 lg:pb-48">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/5 -z-10" />
        
        <div className="container mx-auto px-4 md:px-6 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              <Zap className="h-4 w-4" />
              <span>India's fastest growing creator network</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-foreground">
              Where <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Creators</span> meet <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Brands</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Monetize your shorts and reels instantly. Brands pay ₹ per 1000 views. 
              No negotiations, no delays. Just pure growth.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/signup">
                <Button size="lg" className="rounded-full text-lg h-14 px-8 w-full sm:w-auto shadow-lg shadow-primary/25 group">
                  Start Earning Now
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/signup">
                <Button variant="outline" size="lg" className="rounded-full text-lg h-14 px-8 w-full sm:w-auto">
                  I'm a Brand
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card border-y">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How it works</h2>
            <p className="text-lg text-muted-foreground">The most transparent marketplace for short-form content</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
            {[
              {
                icon: <TrendingUp className="h-8 w-8 text-primary" />,
                title: "Post & Grow",
                description: "Link your YouTube Shorts or Instagram Reels. We track your views automatically."
              },
              {
                icon: <IndianRupee className="h-8 w-8 text-accent" />,
                title: "Earn per 1K Views",
                description: "Get paid a fixed CPM (Cost Per Mille) in Rupees. Transparent pricing, no hidden fees."
              },
              {
                icon: <ShieldCheck className="h-8 w-8 text-emerald-500" />,
                title: "Guaranteed Payouts",
                description: "Funds are secured upfront by brands. Withdraw directly to your UPI or bank account."
              }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="bg-background rounded-2xl p-8 shadow-sm border border-border/50 hover:shadow-md transition-shadow"
              >
                <div className="h-16 w-16 bg-primary/5 rounded-xl flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 -z-10" />
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to take control?</h2>
          <p className="text-xl text-muted-foreground mb-10">
            Join thousands of Indian creators and brands already building the future of content commerce.
          </p>
          <Link href="/signup">
            <Button size="lg" className="rounded-full text-lg h-14 px-10 shadow-xl shadow-primary/20">
              Create your account
            </Button>
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
