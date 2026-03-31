import { useQueryClient } from "@tanstack/react-query";
import {
  useGetAdminVerifications,
  getGetAdminVerificationsQueryKey,
  useAdminVerifyAccount,
} from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, ExternalLink, Instagram, Youtube } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function PlatformIcon({ platform }: { platform: string }) {
  if (platform === "instagram") return <Instagram className="h-4 w-4 text-pink-500" />;
  return <Youtube className="h-4 w-4 text-red-500" />;
}

export default function AdminVerifications() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: accounts, isLoading, error } = useGetAdminVerifications({
    query: { queryKey: getGetAdminVerificationsQueryKey() },
  });

  const { mutate: verifyAccount, isPending: isVerifying } = useAdminVerifyAccount({
    mutation: {
      onSuccess: (account) => {
        queryClient.invalidateQueries({ queryKey: getGetAdminVerificationsQueryKey() });
        toast({
          title: "Account verified ✅",
          description: `@${account.username} on ${account.platform} has been verified.`,
        });
      },
      onError: (err: unknown) => {
        const message = (err as { message?: string })?.message ?? "Something went wrong.";
        toast({ title: "Error", description: message, variant: "destructive" });
      },
    },
  });

  if (error) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto">
          <div className="text-center py-16 text-destructive">
            <p className="text-lg font-semibold">Access Denied</p>
            <p className="text-sm text-muted-foreground mt-1">Admin access required to view this page.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Verification Panel</h1>
          <p className="text-muted-foreground mt-1">
            Review creator accounts and verify them once the code is confirmed.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map(i => (
              <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : !accounts || accounts.length === 0 ? (
          <div className="text-center py-16 rounded-xl border border-dashed text-muted-foreground">
            <CheckCircle2 className="h-10 w-10 mx-auto mb-3 text-green-500 opacity-50" />
            <p className="font-medium">All accounts verified</p>
            <p className="text-sm mt-1">No pending verifications right now.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {accounts.map(account => (
              <div
                key={account.id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border bg-card"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                    <PlatformIcon platform={account.platform} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">
                      {account.userName}
                      <span className="text-muted-foreground font-normal ml-2">@{account.username}</span>
                    </p>
                    <a
                      href={account.profileLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline flex items-center gap-1 mt-0.5"
                    >
                      {account.profileLink}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {account.verificationCode && (
                    <code className="text-sm font-bold tracking-widest bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 px-3 py-1 rounded">
                      {account.verificationCode}
                    </code>
                  )}

                  {account.verified ? (
                    <Badge className="bg-green-500/10 text-green-600 border-green-500/20 gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      className="gap-1"
                      onClick={() => verifyAccount({ id: account.id })}
                      disabled={isVerifying}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Verify
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
