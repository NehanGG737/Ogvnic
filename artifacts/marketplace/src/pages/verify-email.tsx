import { useEffect, useRef } from "react";
import { useSearch, useLocation } from "wouter";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { setToken } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";

export default function VerifyEmail() {
  const search = useSearch();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const params = new URLSearchParams(search);

  const success = params.get("success") === "1";
  const error = params.get("error");
  const token = params.get("token");
  const role = params.get("role");
  const handledRef = useRef(false);

  useEffect(() => {
    if (success && token && !handledRef.current) {
      handledRef.current = true;
      setToken(token);
      queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      setTimeout(() => {
        if (role === "brand") {
          setLocation("/dashboard/brand");
        } else if (role === "creator") {
          setLocation("/dashboard/creator");
        } else {
          setLocation("/dashboard/creator");
        }
      }, 2000);
    }
  }, [success, token, role, setLocation, queryClient]);

  if (success && token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md text-center"
        >
          <div className="flex justify-center mb-6">
            <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 mb-6">
            <img src="/ogvnic-logo.png" alt="OGVNIC" className="h-7 w-7 object-contain" />
            <span className="font-bold text-xl tracking-tight text-primary">OGVNIC</span>
          </div>

          <h1 className="text-2xl font-extrabold text-foreground mb-3">
            Email verified!
          </h1>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            Your account is now active. Redirecting you to your dashboard...
          </p>

          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Redirecting...</span>
          </div>
        </motion.div>
      </div>
    );
  }

  const errorMessage = error === "invalid_token"
    ? "This verification link is invalid or has expired."
    : error === "missing_token"
    ? "No verification token found. Please check your email link."
    : "Something went wrong. Please try again.";

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md text-center"
      >
        <div className="flex justify-center mb-6">
          <div className="h-20 w-20 rounded-full bg-red-100 flex items-center justify-center">
            <XCircle className="h-10 w-10 text-red-500" />
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mb-6">
          <img src="/ogvnic-logo.png" alt="OGVNIC" className="h-7 w-7 object-contain" />
          <span className="font-bold text-xl tracking-tight text-primary">OGVNIC</span>
        </div>

        <h1 className="text-2xl font-extrabold text-foreground mb-3">
          Verification failed
        </h1>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          {errorMessage}
        </p>

        <div className="space-y-3">
          <Link href="/login">
            <Button className="w-full h-11 font-bold rounded-xl">
              Back to login
            </Button>
          </Link>
          <Link href="/signup">
            <Button variant="outline" className="w-full h-11 font-semibold">
              Create a new account
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
