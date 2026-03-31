import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetSocialAccounts,
  getGetSocialAccountsQueryKey,
  useAddSocialAccount,
  useDeleteSocialAccount,
} from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Instagram, Youtube, Plus, Trash2, CheckCircle2, XCircle, Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const MAX_PER_PLATFORM = 5;

type Platform = "instagram" | "youtube";

function PlatformIcon({ platform }: { platform: string }) {
  if (platform === "instagram") return <Instagram className="h-4 w-4 text-pink-500" />;
  return <Youtube className="h-4 w-4 text-red-500" />;
}

function AccountCard({
  account,
  onDelete,
}: {
  account: {
    id: number;
    platform: string;
    username: string;
    profileLink: string;
    verificationCode?: string | null;
    verified: boolean;
  };
  onDelete: (id: number) => void;
}) {
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    if (account.verificationCode) {
      navigator.clipboard.writeText(account.verificationCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border bg-card hover:bg-muted/30 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center shrink-0">
          <PlatformIcon platform={account.platform} />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">@{account.username}</p>
          <a
            href={account.profileLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground hover:text-primary transition-colors truncate block"
          >
            {account.profileLink}
          </a>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {account.verified ? (
          <Badge className="bg-green-500/10 text-green-600 border-green-500/20 gap-1">
            <CheckCircle2 className="h-3 w-3" />
            Verified
          </Badge>
        ) : (
          <Badge variant="outline" className="text-amber-600 border-amber-500/30 gap-1">
            <XCircle className="h-3 w-3" />
            Not Verified
          </Badge>
        )}

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={() => onDelete(account.id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {!account.verified && account.verificationCode && (
        <div className="w-full sm:col-span-2 mt-1 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg px-4 py-3">
          <p className="text-xs text-amber-700 dark:text-amber-400 mb-2">
            Add this code to your {account.platform === "instagram" ? "Instagram bio" : "YouTube channel description"} so our team can verify you:
          </p>
          <div className="flex items-center gap-2">
            <code className="text-sm font-bold tracking-widest text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/40 px-3 py-1 rounded">
              {account.verificationCode}
            </code>
            <button
              onClick={copyCode}
              className="text-amber-600 hover:text-amber-800 transition-colors"
              title="Copy code"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PlatformSection({
  platform,
  accounts,
  onAdd,
  onDelete,
  isAdding,
}: {
  platform: Platform;
  accounts: ReturnType<typeof useGetSocialAccounts>["data"];
  onAdd: (platform: Platform) => void;
  onDelete: (id: number) => void;
  isAdding: boolean;
}) {
  const filtered = (accounts ?? []).filter(a => a.platform === platform);
  const atLimit = filtered.length >= MAX_PER_PLATFORM;
  const label = platform === "instagram" ? "Instagram" : "YouTube";
  const Icon = platform === "instagram" ? Instagram : Youtube;
  const iconColor = platform === "instagram" ? "text-pink-500" : "text-red-500";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`h-5 w-5 ${iconColor}`} />
          <h3 className="font-semibold text-base">{label} Accounts</h3>
          <span className="text-xs text-muted-foreground">({filtered.length}/{MAX_PER_PLATFORM})</span>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="gap-1 h-8"
          onClick={() => onAdd(platform)}
          disabled={atLimit || isAdding}
          title={atLimit ? `You can add up to ${MAX_PER_PLATFORM} accounts only` : undefined}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Account
        </Button>
      </div>

      {atLimit && (
        <p className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2">
          You can add up to {MAX_PER_PLATFORM} accounts only
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-8 rounded-xl border border-dashed text-muted-foreground text-sm">
          No {label} accounts added yet
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(account => (
            <AccountCard key={account.id} account={account} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Accounts() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>("instagram");
  const [profileLink, setProfileLink] = useState("");
  const [linkError, setLinkError] = useState("");

  const { data: accounts, isLoading } = useGetSocialAccounts({
    query: { queryKey: getGetSocialAccountsQueryKey() },
  });

  const { mutate: addAccount, isPending: isAdding } = useAddSocialAccount({
    mutation: {
      onSuccess: (newAccount) => {
        queryClient.invalidateQueries({ queryKey: getGetSocialAccountsQueryKey() });
        setDialogOpen(false);
        setProfileLink("");
        setLinkError("");
        toast({
          title: "Account added",
          description: `Add code ${newAccount.verificationCode} to your ${newAccount.platform === "instagram" ? "Instagram bio" : "YouTube channel description"} to get verified.`,
        });
      },
      onError: (err: unknown) => {
        const message = (err as { message?: string })?.message ?? "Something went wrong.";
        setLinkError(message);
      },
    },
  });

  const { mutate: deleteAccount } = useDeleteSocialAccount({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSocialAccountsQueryKey() });
        toast({ title: "Account removed" });
      },
    },
  });

  const openAdd = (platform: Platform) => {
    setSelectedPlatform(platform);
    setProfileLink("");
    setLinkError("");
    setDialogOpen(true);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setLinkError("");
    if (!profileLink.trim()) {
      setLinkError("Please enter a profile link.");
      return;
    }
    addAccount({ data: { platform: selectedPlatform, profileLink: profileLink.trim() } });
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Social Accounts</h1>
          <p className="text-muted-foreground mt-1">
            Connect and verify your accounts so brands can trust you.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            {[0, 1].map(i => (
              <div key={i} className="h-32 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            <PlatformSection
              platform="instagram"
              accounts={accounts}
              onAdd={openAdd}
              onDelete={(id) => deleteAccount({ id })}
              isAdding={isAdding}
            />
            <PlatformSection
              platform="youtube"
              accounts={accounts}
              onAdd={openAdd}
              onDelete={(id) => deleteAccount({ id })}
              isAdding={isAdding}
            />
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedPlatform === "instagram" ? (
                <Instagram className="h-5 w-5 text-pink-500" />
              ) : (
                <Youtube className="h-5 w-5 text-red-500" />
              )}
              Add {selectedPlatform === "instagram" ? "Instagram" : "YouTube"} Account
            </DialogTitle>
            <DialogDescription>
              Enter your {selectedPlatform === "instagram" ? "Instagram profile" : "YouTube channel"} link.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAdd} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label htmlFor="profileLink">Profile Link</Label>
              <Input
                id="profileLink"
                placeholder={
                  selectedPlatform === "instagram"
                    ? "https://instagram.com/yourhandle"
                    : "https://youtube.com/@yourchannel"
                }
                value={profileLink}
                onChange={e => setProfileLink(e.target.value)}
                disabled={isAdding}
                autoComplete="off"
              />
              {linkError && (
                <p className="text-xs text-destructive">{linkError}</p>
              )}
            </div>

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={isAdding}>
                Cancel
              </Button>
              <Button type="submit" disabled={isAdding}>
                {isAdding ? "Adding..." : "Add Account"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
