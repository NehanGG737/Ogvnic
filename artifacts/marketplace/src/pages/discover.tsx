import { DashboardLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Search } from "lucide-react";

export default function Discover() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Browse Campaigns</h1>
          <p className="text-muted-foreground mt-1">Find brand campaigns that match your content style.</p>
        </div>
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <Search className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold">Campaigns coming soon</h2>
            <p className="text-muted-foreground max-w-sm">
              Brand campaigns will appear here once they go live. Check back soon.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
