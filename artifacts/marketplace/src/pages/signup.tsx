import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useSignup } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Video, Building2 } from "lucide-react";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

const TOKEN_KEY = "marketplace_token";

const signupSchema = z.object({
  name: z.string().min(2, { message: "Name is required" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  role: z.enum(["creator", "brand"]),
});

type SignupFormValues = z.infer<typeof signupSchema>;

export default function Signup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "creator",
    },
  });

  const selectedRole = form.watch("role");

  const { mutate: signup, isPending } = useSignup({
    mutation: {
      onSuccess: (data) => {
        const token = (data as { token?: string }).token;
        const role = (data as { user?: { role?: string } }).user?.role;
        if (token) {
          localStorage.setItem(TOKEN_KEY, token);
        }
        if (role === "creator") {
          setLocation("/onboarding/creator");
        } else if (role === "brand") {
          setLocation("/dashboard/brand");
        } else {
          setLocation("/dashboard");
        }
      },
      onError: (error) => {
        toast({
          title: "Signup failed",
          description: (error as { data?: { message?: string } }).data?.message || "Something went wrong. Please try again.",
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
          <p className="text-muted-foreground mb-6">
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

              {selectedRole === "creator" && (
                <p className="text-xs text-muted-foreground bg-muted/50 rounded-lg px-4 py-3">
                  You'll pick your content niches in the next step.
                </p>
              )}

              <Button type="submit" className="w-full h-12 text-lg font-bold rounded-xl mt-4" disabled={isPending}>
                {isPending ? "Creating account..." : "Get started →"}
              </Button>
            </form>
          </Form>

          <div className="mt-8 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Log in
            </Link>
          </div>

          <div className="mt-3 text-center text-xs text-muted-foreground/70">
            Need help?{" "}
            <a href="mailto:support@ogvnic.com" className="text-primary hover:underline">
              support@ogvnic.com
            </a>
          </div>
        </motion.div>
      </div>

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
