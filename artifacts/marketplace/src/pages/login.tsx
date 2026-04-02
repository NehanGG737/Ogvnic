import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLogin, getGetMeQueryKey } from "@workspace/api-client-react";
import { setToken } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Rocket, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function openGooglePopup(
  role: string,
  onSuccess: (token: string, role: string) => void,
  onError: () => void,
) {
  const width = 500;
  const height = 620;
  const left = window.screen.width / 2 - width / 2;
  const top = window.screen.height / 2 - height / 2;
  const popup = window.open(
    `/api/auth/google?role=${role}`,
    "google-auth",
    `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,resizable=yes`,
  );

  if (!popup) {
    onError();
    return;
  }

  const handleMessage = (event: MessageEvent) => {
    if (event.origin !== window.location.origin) return;
    if (event.data?.type === "google-auth-success") {
      window.removeEventListener("message", handleMessage);
      clearInterval(pollClosed);
      onSuccess(event.data.token, event.data.role);
    }
    if (event.data?.type === "google-auth-error") {
      window.removeEventListener("message", handleMessage);
      clearInterval(pollClosed);
      onError();
    }
  };
  window.addEventListener("message", handleMessage);

  const pollClosed = setInterval(() => {
    if (popup?.closed) {
      clearInterval(pollClosed);
      window.removeEventListener("message", handleMessage);
    }
  }, 500);
}

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { mutate: login, isPending } = useLogin({
    mutation: {
      onSuccess: (data) => {
        setToken(data.token);
        // Force refetch of user data
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        
        toast({
          title: "Welcome back!",
          description: "Successfully logged in.",
        });
        
        // Redirect based on role
        if (data.user.role === "admin") {
          setLocation("/admin");
        } else if (data.user.role === "creator") {
          setLocation("/dashboard/creator");
        } else {
          setLocation("/dashboard/brand");
        }
      },
      onError: (error) => {
        toast({
          title: "Login failed",
          description: error.data?.message || "Invalid credentials. Please try again.",
          variant: "destructive",
        });
      },
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    login({ data: values });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left side - Form */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24 bg-background">
        <div className="absolute top-6 left-6">
          <Link href="/" className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
        </div>

        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mx-auto w-full max-w-sm lg:w-96"
        >
          <div className="flex items-center gap-2 mb-8">
            <img src="/ogvnic-logo.png" alt="OGVNIC" className="h-9 w-9 object-contain" />
            <span className="font-bold text-2xl tracking-tight text-primary">OGVNIC</span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-foreground mb-2">
            Welcome back
          </h2>
          <p className="text-muted-foreground mb-8">
            Enter your credentials to access your dashboard.
          </p>

          {/* Google sign-in */}
          <button
            type="button"
            onClick={() =>
              openGooglePopup(
                "creator",
                (token, role) => {
                  setToken(token);
                  queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
                  toast({ title: "Welcome!", description: "Signed in with Google." });
                  if (role === "brand") setLocation("/dashboard/brand");
                  else setLocation("/dashboard/creator");
                },
                () => toast({ title: "Google sign-in failed", description: "Please try again.", variant: "destructive" }),
              )
            }
            className="flex items-center justify-center gap-3 w-full h-12 rounded-xl border border-border bg-white hover:bg-[#F5F6FA] text-sm font-semibold text-[#2D3436] transition-all shadow-sm mb-6"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-3 text-muted-foreground font-medium">or sign in with email</span>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-foreground">Email</FormLabel>
                    <FormControl>
                      <Input placeholder="you@example.com" className="h-12 bg-muted/50 border-transparent focus:border-primary" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel className="font-semibold text-foreground">Password</FormLabel>
                      <Link href="#" className="text-sm font-medium text-primary hover:underline">
                        Forgot password?
                      </Link>
                    </div>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" className="h-12 bg-muted/50 border-transparent focus:border-primary" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full h-12 text-lg font-bold rounded-xl" disabled={isPending}>
                {isPending ? "Logging in..." : "Log in"}
              </Button>
            </form>
          </Form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link href="/signup" className="font-semibold text-primary hover:underline">
              Sign up
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Right side - Visual */}
      <div className="hidden lg:flex flex-1 bg-primary relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-accent to-primary opacity-90 mix-blend-multiply" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150" />
        
        <div className="relative z-10 max-w-lg text-center px-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-4xl font-bold text-white mb-6 leading-tight">
              The control room for India's creator economy.
            </h2>
            <p className="text-primary-foreground/80 text-lg">
              Thousands of transactions. Millions of views. One seamless platform.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
