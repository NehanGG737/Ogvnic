import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  IndianRupee,
  Clock,
  TrendingUp,
  ArrowDownLeft,
  ChevronDown,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Wallet as WalletIcon,
  Pencil,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { customFetch } from "@workspace/api-client-react";

type WalletData = {
  balance: number;
  pendingBalance: number;
  totalEarned: number;
  pendingWithdrawal: number;
  updatedAt: string;
};

type Transaction = {
  id: number;
  amount: number;
  type: string;
  status: string;
  description: string;
  createdAt: string;
};

type TxPage = {
  transactions: Transaction[];
  total: number;
  page: number;
  limit: number;
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);
}

function StatusBadge({ status }: { status: string }) {
  if (status === "completed") return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/10">Completed</Badge>;
  if (status === "pending") return <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 hover:bg-amber-500/10">Pending</Badge>;
  return <Badge className="bg-red-500/10 text-red-600 border-red-500/20 hover:bg-red-500/10">Failed</Badge>;
}

function TypeBadge({ type }: { type: string }) {
  if (type === "earning") return (
    <span className="flex items-center gap-1 text-emerald-600 font-medium text-sm">
      <TrendingUp className="h-3.5 w-3.5" /> Earning
    </span>
  );
  return (
    <span className="flex items-center gap-1 text-red-500 font-medium text-sm">
      <ArrowDownLeft className="h-3.5 w-3.5" /> Withdrawal
    </span>
  );
}

export default function Wallet() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [txPage, setTxPage] = useState(1);
  const [allTx, setAllTx] = useState<Transaction[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "bank">("upi");
  const [form, setForm] = useState({
    amount: "",
    upiId: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
  });
  const [editingUpi, setEditingUpi] = useState(false);
  const [upiInput, setUpiInput] = useState("");

  const { data: creatorProfile } = useQuery<{ upiId: string | null }>({
    queryKey: ["creator-profile-upi"],
    queryFn: () => customFetch("/api/creator/profile"),
    retry: false,
  });

  const { mutate: saveUpi, isPending: savingUpi } = useMutation({
    mutationFn: (upiId: string) =>
      customFetch("/api/creator/upi-id", {
        method: "PATCH",
        body: JSON.stringify({ upiId }),
        headers: { "Content-Type": "application/json" },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["creator-profile-upi"] });
      setEditingUpi(false);
      toast({ title: "UPI ID saved!" });
    },
    onError: (err: unknown) => {
      toast({ title: "Failed to save UPI ID", description: (err as { message?: string })?.message, variant: "destructive" });
    },
  });

  const { data: wallet, isLoading: walletLoading, isError: walletError } = useQuery<WalletData>({
    queryKey: ["wallet"],
    queryFn: () => customFetch<WalletData>("/api/wallet"),
    retry: 1,
  });

  const { data: txData, isLoading: txLoading, isFetching: txFetching } = useQuery<TxPage>({
    queryKey: ["wallet-transactions", txPage],
    queryFn: async () => {
      const data = await customFetch<TxPage>(`/api/wallet/transactions?page=${txPage}&limit=10`);
      setAllTx(prev => {
        const ids = new Set(prev.map(t => t.id));
        const newOnes = data.transactions.filter(t => !ids.has(t.id));
        return [...prev, ...newOnes];
      });
      return data;
    },
    retry: 1,
  });

  const { mutate: requestWithdrawal, isPending: withdrawing } = useMutation({
    mutationFn: (body: Record<string, string | undefined>) =>
      customFetch("/api/wallet/withdraw", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      toast({ title: "Withdrawal requested!", description: "Admin will process your payment within 24-48 hours." });
      setShowWithdraw(false);
      setForm({ amount: "", upiId: "", bankName: "", accountNumber: "", ifscCode: "" });
      queryClient.removeQueries({ queryKey: ["wallet"] });
      queryClient.removeQueries({ queryKey: ["wallet-transactions"] });
      setAllTx([]);
      setTxPage(1);
    },
    onError: (err: unknown) => {
      const msg = (err as { message?: string })?.message ?? "Withdrawal failed. Try again.";
      toast({ title: "Failed", description: msg, variant: "destructive" });
    },
  });

  const savedUpiId = creatorProfile?.upiId ?? null;
  const canWithdraw = wallet ? wallet.balance >= 500 : false;
  const displayTx = allTx.length > 0 ? allTx : (txData?.transactions ?? []);
  const hasMoreTx = txData ? displayTx.length < txData.total : false;

  function openWithdraw() {
    setForm(f => ({ ...f, upiId: savedUpiId ?? "" }));
    setShowWithdraw(true);
  }

  function handleWithdraw() {
    const amount = parseFloat(form.amount);
    if (!form.amount || isNaN(amount) || amount < 500) {
      toast({ title: "Minimum ₹500", description: "Enter at least ₹500 to withdraw.", variant: "destructive" });
      return;
    }
    if (wallet && amount > wallet.balance) {
      toast({ title: "Insufficient balance", description: `Max available: ${fmt(wallet.balance)}`, variant: "destructive" });
      return;
    }
    if (paymentMethod === "upi" && !form.upiId.trim()) {
      toast({ title: "UPI ID required", variant: "destructive" });
      return;
    }
    if (paymentMethod === "upi" && !form.upiId.includes("@")) {
      toast({ title: "Invalid UPI ID", description: "Must contain '@' (e.g. name@upi)", variant: "destructive" });
      return;
    }
    if (paymentMethod === "bank" && (!form.bankName.trim() || !form.accountNumber.trim() || !form.ifscCode.trim())) {
      toast({ title: "Complete bank details required", variant: "destructive" });
      return;
    }

    const body: Record<string, string | undefined> = { amount: String(amount) };
    if (paymentMethod === "upi") {
      body.upiId = form.upiId.trim();
    } else {
      body.bankName = form.bankName.trim();
      body.accountNumber = form.accountNumber.trim();
      body.ifscCode = form.ifscCode.trim().toUpperCase();
    }
    requestWithdrawal(body);
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Wallet</h1>
            <p className="text-muted-foreground mt-1">Track your earnings and request payouts.</p>
          </div>
          <Button
            className="rounded-full font-bold px-6 gap-2"
            onClick={openWithdraw}
            disabled={!canWithdraw || walletLoading}
          >
            <ArrowDownLeft className="h-4 w-4" />
            Withdraw Funds
          </Button>
        </div>

        {!canWithdraw && !walletLoading && (
          <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-500/10 border border-amber-500/20 rounded-lg px-4 py-3">
            <AlertCircle className="h-4 w-4 shrink-0" />
            Minimum withdrawal is ₹500. Keep earning to unlock payouts!
          </div>
        )}

        {walletError && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
            <XCircle className="h-4 w-4 shrink-0" />
            Could not load wallet. Please refresh the page.
          </div>
        )}

        {/* Balance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {walletLoading ? (
            <>
              <Skeleton className="h-32 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
            </>
          ) : (
            <>
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-9 w-9 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-primary/80">Total Earnings</p>
                  </div>
                  <p className="text-3xl font-bold text-primary">{fmt(wallet?.totalEarned ?? 0)}</p>
                </CardContent>
              </Card>

              <Card className="border-emerald-500/20 bg-emerald-500/5">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-9 w-9 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-600">
                      <IndianRupee className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-emerald-700">Available Balance</p>
                  </div>
                  <p className="text-3xl font-bold text-emerald-700">{fmt(wallet?.balance ?? 0)}</p>
                </CardContent>
              </Card>

              <Card className="border-amber-500/20 bg-amber-500/5">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-9 w-9 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-600">
                      <Clock className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-amber-700">Pending Earnings</p>
                  </div>
                  <p className="text-3xl font-bold text-amber-700">{fmt(wallet?.pendingBalance ?? 0)}</p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* UPI ID Section */}
        <Card className="border-border/60">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <WalletIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Payout UPI ID</p>
                  {savedUpiId ? (
                    <p className="text-sm text-muted-foreground mt-0.5">{savedUpiId}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground/70 mt-0.5">Not set — add your UPI ID to withdraw earnings</p>
                  )}
                </div>
              </div>
              <button
                onClick={() => { setUpiInput(savedUpiId ?? ""); setEditingUpi(true); }}
                className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground shrink-0"
                title={savedUpiId ? "Edit UPI ID" : "Add UPI ID"}
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>

            {editingUpi && (
              <div className="mt-4 space-y-3 border-t pt-4">
                <Label htmlFor="upi-input">UPI ID</Label>
                <Input
                  id="upi-input"
                  placeholder="yourname@upi"
                  value={upiInput}
                  onChange={e => setUpiInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter" && upiInput.includes("@")) saveUpi(upiInput);
                  }}
                />
                <p className="text-xs text-muted-foreground">Must contain "@" — e.g. name@ybl, name@paytm</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => saveUpi(upiInput)}
                    disabled={savingUpi || !upiInput.includes("@")}
                  >
                    {savingUpi ? "Saving..." : "Save"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setEditingUpi(false)}>Cancel</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transaction History */}
        <div className="space-y-3">
          <h2 className="text-xl font-bold">Transaction History</h2>
          <Card className="border-border/50">
            {txLoading && displayTx.length === 0 ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : displayTx.length === 0 ? (
              <CardContent className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <IndianRupee className="h-7 w-7" />
                </div>
                <p className="font-semibold">No transactions yet</p>
                <p className="text-muted-foreground text-sm">Your earning and withdrawal history will appear here.</p>
              </CardContent>
            ) : (
              <>
                <div className="divide-y">
                  {displayTx.map(tx => (
                    <div key={tx.id} className="p-4 flex items-center gap-4">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                        tx.type === "earning" ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-500"
                      }`}>
                        {tx.type === "earning" ? <TrendingUp className="h-5 w-5" /> : <ArrowDownLeft className="h-5 w-5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{tx.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(tx.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                      </div>
                      <div className="text-right space-y-1 shrink-0">
                        <p className={`font-bold ${tx.type === "earning" ? "text-emerald-600" : "text-red-500"}`}>
                          {tx.type === "earning" ? "+" : "-"}{fmt(tx.amount)}
                        </p>
                        <StatusBadge status={tx.status} />
                      </div>
                    </div>
                  ))}
                </div>
                {hasMoreTx && (
                  <div className="p-4 flex justify-center border-t">
                    <Button variant="outline" size="sm" className="gap-2 rounded-full" onClick={() => setTxPage(p => p + 1)} disabled={txFetching}>
                      <ChevronDown className="h-4 w-4" />
                      {txFetching ? "Loading..." : "Load More"}
                    </Button>
                  </div>
                )}
              </>
            )}
          </Card>
        </div>
      </div>

      {/* Withdraw Dialog */}
      <Dialog open={showWithdraw} onOpenChange={setShowWithdraw}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Withdraw Funds</DialogTitle>
            <DialogDescription>
              Available: <strong className="text-foreground">{fmt(wallet?.balance ?? 0)}</strong> · Minimum ₹500
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Amount (₹)</Label>
              <Input
                type="number"
                min={500}
                max={wallet?.balance}
                placeholder="Enter amount (min ₹500)"
                value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant={paymentMethod === "upi" ? "default" : "outline"}
                size="sm"
                className="flex-1"
                onClick={() => setPaymentMethod("upi")}
              >UPI</Button>
              <Button
                variant={paymentMethod === "bank" ? "default" : "outline"}
                size="sm"
                className="flex-1"
                onClick={() => setPaymentMethod("bank")}
              >Bank Transfer</Button>
            </div>

            {paymentMethod === "upi" ? (
              <div className="space-y-2">
                <Label>UPI ID</Label>
                <Input
                  placeholder="yourname@upi"
                  value={form.upiId}
                  onChange={e => setForm(f => ({ ...f, upiId: e.target.value }))}
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Bank Name</Label>
                  <Input placeholder="HDFC Bank" value={form.bankName} onChange={e => setForm(f => ({ ...f, bankName: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Account Number</Label>
                  <Input placeholder="Account number" value={form.accountNumber} onChange={e => setForm(f => ({ ...f, accountNumber: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>IFSC Code</Label>
                  <Input placeholder="HDFC0001234" value={form.ifscCode} onChange={e => setForm(f => ({ ...f, ifscCode: e.target.value }))} />
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowWithdraw(false)}>Cancel</Button>
              <Button className="flex-1 font-bold" onClick={handleWithdraw} disabled={withdrawing}>
                {withdrawing ? "Requesting..." : "Request Payout"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
