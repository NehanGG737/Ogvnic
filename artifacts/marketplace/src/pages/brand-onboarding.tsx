import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Rocket, Building2, Globe, Linkedin, Phone, User, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { customFetch, getGetMeQueryKey } from "@workspace/api-client-react";

const BUSINESS_TYPES = ["Product", "Service", "Agency", "Other"];
const INDUSTRIES = ["Tech", "Fashion", "Finance", "Education", "Food & Beverage", "Healthcare", "Entertainment", "Other"];

export default function BrandOnboarding() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    companyName: "",
    businessType: "",
    businessTypeOther: "",
    industry: "",
    industryOther: "",
    website: "",
    instagram: "",
    founderName: "",
    linkedinUrl: "",
    phone: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const businessType = form.businessType === "Other" ? form.businessTypeOther.trim() : form.businessType;
    const industry = form.industry === "Other" ? form.industryOther.trim() : form.industry;

    if (!form.companyName.trim() || !businessType || !industry || !form.founderName.trim() || !form.linkedinUrl.trim() || !form.phone.trim()) {
      toast({ title: "Missing fields", description: "Please fill all required fields.", variant: "destructive" });
      return;
    }
    if (form.businessType === "Other" && businessType.length < 5) {
      toast({ title: "Too short", description: "Business type must be at least 5 characters.", variant: "destructive" });
      return;
    }
    if (form.industry === "Other" && industry.length < 5) {
      toast({ title: "Too short", description: "Industry must be at least 5 characters.", variant: "destructive" });
      return;
    }
    if (!form.website.trim() && !form.instagram.trim()) {
      toast({ title: "Contact required", description: "Please provide your website or Instagram.", variant: "destructive" });
      return;
    }
    if (!form.linkedinUrl.includes("linkedin.com")) {
      toast({ title: "Invalid LinkedIn", description: "Please enter a valid linkedin.com URL.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      await customFetch("/api/brand/profile", {
        method: "PUT",
        body: JSON.stringify({
          companyName: form.companyName.trim(),
          businessType,
          industry,
          website: form.website.trim() || undefined,
          instagram: form.instagram.trim() || undefined,
          linkedinUrl: form.linkedinUrl.trim(),
          founderName: form.founderName.trim(),
          phone: form.phone.trim(),
        }),
      });

      // Patch the cache immediately so DashboardLayout sees onboarding as complete
      // before the navigate triggers it to re-check the data.
      queryClient.setQueryData(getGetMeQueryKey(), (old: Record<string, unknown> | undefined) =>
        old ? { ...old, brandOnboardingCompleted: true } : old
      );
      toast({ title: "Profile saved!", description: "Welcome to Ogvin. Your profile is under review." });
      navigate("/dashboard/brand");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-background via-primary/5 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 font-bold text-2xl">
            <img src="/ogvnic-logo.png" alt="Ogvin" className="h-8 w-8 object-contain" />
            <span className="text-white font-bold">OGVNIC</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Set up your brand</h1>
          <p className="text-muted-foreground">Tell us about your business to start running campaigns with Indian creators.</p>
        </div>

        <Card className="border-border/60 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Business Information
            </CardTitle>
            <CardDescription>This information is used to verify your brand and build trust with creators.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Business Name <span className="text-destructive">*</span></Label>
                  <Input
                    id="companyName"
                    placeholder="Acme Pvt. Ltd."
                    value={form.companyName}
                    onChange={e => handleChange("companyName", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Business Type <span className="text-destructive">*</span></Label>
                  <Select value={form.businessType} onValueChange={v => handleChange("businessType", v)}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      {BUSINESS_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {form.businessType === "Other" && (
                    <Input
                      placeholder="Describe your business type (min. 5 chars)"
                      value={form.businessTypeOther}
                      onChange={e => handleChange("businessTypeOther", e.target.value)}
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Industry <span className="text-destructive">*</span></Label>
                  <Select value={form.industry} onValueChange={v => handleChange("industry", v)}>
                    <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                    <SelectContent>
                      {INDUSTRIES.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {form.industry === "Other" && (
                    <Input
                      placeholder="Describe your industry (min. 5 chars)"
                      value={form.industryOther}
                      onChange={e => handleChange("industryOther", e.target.value)}
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="founderName" className="flex items-center gap-1.5">
                    <User className="h-4 w-4" /> Founder / Contact Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="founderName"
                    placeholder="Rahul Sharma"
                    value={form.founderName}
                    onChange={e => handleChange("founderName", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="website" className="flex items-center gap-1.5">
                    <Globe className="h-4 w-4" /> Website
                  </Label>
                  <Input
                    id="website"
                    placeholder="https://yourcompany.com"
                    value={form.website}
                    onChange={e => handleChange("website", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instagram">Instagram Handle</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">@</span>
                    <Input
                      id="instagram"
                      placeholder="yourhandle"
                      className="pl-8"
                      value={form.instagram}
                      onChange={e => handleChange("instagram", e.target.value)}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Website or Instagram is required</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="linkedinUrl" className="flex items-center gap-1.5">
                    <Linkedin className="h-4 w-4" /> Founder LinkedIn <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="linkedinUrl"
                    placeholder="https://linkedin.com/in/rahulsharma"
                    value={form.linkedinUrl}
                    onChange={e => handleChange("linkedinUrl", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-1.5">
                    <Phone className="h-4 w-4" /> Phone Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="phone"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={e => handleChange("phone", e.target.value)}
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full h-12 text-base font-bold rounded-full" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : (
                    <>Continue to Dashboard <ChevronRight className="ml-2 h-5 w-5" /></>
                  )}
                </Button>
                <p className="text-center text-xs text-muted-foreground mt-3">
                  Your information is reviewed by our team. You can create campaigns immediately, but funds will be held until verification.
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
