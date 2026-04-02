import { useState } from "react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";
import { MailCheck, RefreshCw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function VerifyPending() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const email = params.get("email") ?? "";
  const { toast } = useToast();
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  const handleResend = async () => {
    if (!email || resending) return;
    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setResent(true);
        toast({ title: "Email sent!", description: "Check your inbox for a new verification link." });
      } else {
        toast({ title: "Failed to resend", description: "Please try again.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Network error", description: "Please try again.", variant: "destructive" });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md text-center"
      >
        <div className="flex justify-center mb-6">
          <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
            <MailCheck className="h-10 w-10 text-primary" />
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mb-6">
          <img src="/ogvnic-logo.png" alt="OGVNIC" className="h-7 w-7 object-contain" />
          <span className="font-bold text-xl tracking-tight text-primary">OGVNIC</span>
        </div>

        <h1 className="text-2xl font-extrabold text-foreground mb-3">
          Check your inbox
        </h1>

        <p className="text-muted-foreground mb-2 leading-relaxed">
          We've sent a verification email to
        </p>
        {email && (
          <p className="font-semibold text-foreground mb-6 text-lg">{email}</p>
        )}

        <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
          Click the link in the email to activate your account. If you don't see it, check your spam folder.
        </p>

        <div className="space-y-3">
          {!resent ? (
            <Button
              variant="outline"
              className="w-full h-11 font-semibold"
              onClick={handleResend}
              disabled={resending || !email}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${resending ? "animate-spin" : ""}`} />
              {resending ? "Sending..." : "Resend verification email"}
            </Button>
          ) : (
            <div className="h-11 flex items-center justify-center rounded-lg bg-green-50 text-green-700 font-semibold text-sm border border-green-200">
              Email resent — check your inbox!
            </div>
          )}

          <Link href="/login">
            <Button variant="ghost" className="w-full h-11 font-semibold text-muted-foreground">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to login
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
