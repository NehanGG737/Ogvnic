import { DashboardLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { IndianRupee } from "lucide-react";

export default function Wallet() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Wallet</h1>
          <p className="text-muted-foreground mt-1">Manage your earnings and withdrawals.</p>
        </div>
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="h-16 w-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <IndianRupee className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold">Wallet coming soon</h2>
            <p className="text-muted-foreground max-w-sm">
              Earnings tracking and withdrawals will be available here. Your balance is safe.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
