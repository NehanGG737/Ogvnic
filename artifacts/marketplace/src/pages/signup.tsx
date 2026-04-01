import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useSignup, getGetMeQueryKey } from "@workspace/api-client-react";
import { setToken } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Rocket, ArrowLeft, Video, Building2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const signupSchema = z.object({
  name: z.string().min(2, { message: "Name is required" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  role: z.enum(["creator", "brand"]),
  niche: z.string().optional(),
  businessType: z.string().optional(),
});

type SignupFormValues = z.infer<typeof signupSchema>;

export default function Signup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "creator",
      niche: "",
      businessType: "",
    },
  });

  const selectedRole = form.watch("role");

  const { mutate: signup, isPending } = useSignup({
    mutation: {
      onSuccess: (data) => {
        setToken(data.token);
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        
        toast({
          title: "Account created!",
          description: "Welcome to OGVNIC.",
        });
        
        if (data.user.role === "creator") {
          setLocation("/dashboard/creator");
        } else {
          setLocation("/dashboard/brand");
        }
      },
      onError: (error) => {
        toast({
          title: "Signup failed",
          description: error.data?.message || "Something went wrong. Please try again.",
          variant: "destructive",
        });
      },
    },
  });

  const onSubmit = (values: SignupFormValues) => {
    signup({ data: values });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left side - Form */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24 bg-background py-12">
        <div className="absolute top-6 left-6">
          <Link href="/" className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
        </div>

        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mx-auto w-full max-w-md"
        >
          <div className="flex items-center gap-2 mb-8">
            <img src="/ogvnic-logo.png" alt="OGVNIC" className="h-9 w-9 object-contain" />
            <span className="font-bold text-2xl tracking-tight text-primary">OGVNIC</span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-foreground mb-2">
            Create an account
          </h2>
          <p className="text-muted-foreground mb-8">
            Join the platform that pays you for your reach.
          </p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem className="space-y-3 mb-6">
                    <FormLabel className="font-semibold text-foreground">I am a...</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="grid grid-cols-2 gap-4"
                      >
                        <Label
                          htmlFor="role-creator"
                          className={`flex flex-col items-center justify-center rounded-xl border-2 p-4 cursor-pointer transition-all hover:bg-muted ${
                            field.value === "creator" ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground"
                          }`}
                        >
                          <RadioGroupItem value="creator" id="role-creator" className="sr-only" />
                          <Video className="h-8 w-8 mb-2" />
                          <span className="font-bold">Creator</span>
                        </Label>
                        
                        <Label
                          htmlFor="role-brand"
                          className={`flex flex-col items-center justify-center rounded-xl border-2 p-4 cursor-pointer transition-all hover:bg-muted ${
                            field.value === "brand" ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground"
                          }`}
                        >
                          <RadioGroupItem value="brand" id="role-brand" className="sr-only" />
                          <Building2 className="h-8 w-8 mb-2" />
                          <span className="font-bold">Brand</span>
                        </Label>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" className="h-11 bg-muted/50 border-transparent focus:border-primary" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Email</FormLabel>
                      <FormControl>
                        <Input placeholder="you@example.com" className="h-11 bg-muted/50 border-transparent focus:border-primary" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold">Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" className="h-11 bg-muted/50 border-transparent focus:border-primary" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <AnimatePresence mode="wait">
                {selectedRole === "creator" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <FormField
                      control={form.control}
                      name="niche"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold">Content Niche</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-11 bg-muted/50 border-transparent focus:border-primary">
                                <SelectValue placeholder="Select a niche" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="comedy">Comedy & Entertainment</SelectItem>
                              <SelectItem value="tech">Tech & Gadgets</SelectItem>
                              <SelectItem value="finance">Finance & Crypto</SelectItem>
                              <SelectItem value="fashion">Fashion & Lifestyle</SelectItem>
                              <SelectItem value="education">Education</SelectItem>
                              <SelectItem value="gaming">Gaming</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </motion.div>
                )}

                {selectedRole === "brand" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <FormField
                      control={form.control}
                      name="businessType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold">Industry</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-11 bg-muted/50 border-transparent focus:border-primary">
                                <SelectValue placeholder="Select an industry" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="ecommerce">E-commerce / D2C</SelectItem>
                              <SelectItem value="fintech">Fintech</SelectItem>
                              <SelectItem value="edtech">EdTech</SelectItem>
                              <SelectItem value="saas">SaaS / Software</SelectItem>
                              <SelectItem value="fmcg">FMCG</SelectItem>
                              <SelectItem value="agency">Agency</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <Button type="submit" className="w-full h-12 text-lg font-bold rounded-xl mt-4" disabled={isPending}>
                {isPending ? "Creating account..." : "Sign up"}
              </Button>
            </form>
          </Form>

          <div className="mt-8 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Log in
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Right side - Visual */}
      <div className="hidden lg:flex flex-1 bg-accent relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-tr from-accent via-primary to-accent opacity-90 mix-blend-multiply" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150" />
        
        <div className="relative z-10 max-w-lg text-center px-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-4xl font-bold text-white mb-6 leading-tight">
              Turn your views into guaranteed income.
            </h2>
            <p className="text-white/80 text-lg">
              Brands are looking for engaged audiences. We connect them with you instantly.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
