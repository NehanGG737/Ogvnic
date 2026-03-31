import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  IndianRupee,
  CheckCircle,
  XCircle,
  Banknote,
  User,
  ArrowLeft,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { customFetch } from "@workspace/api-client-react";

type WithdrawalRequest = {
  id: number;
  userId: number;
  creatorName: string;
  creatorEmail: string;
  amount: number;
  upiId: string | null;
  bankName: string | null;
  accountNumber: string | null;
  ifscCode: string | null;
  status: string;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    approved: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    rejected: "bg-red-500/10 text-red-600 border-red-500/20",
    paid: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  };
  return (
    <Badge variant="outline" className={`capitalize ${map[status] ?? ""}`}>
      {status}
    </Badge>
  );
}

export default function AdminWithdrawals() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectNote, setRejectNote] = useState("");

  const { data: withdrawals, isLoading, isError } = useQuery<WithdrawalRequest[]>({
    queryKey: ["admin-withdrawals"],
    queryFn: () => customFetch<WithdrawalRequest[]>("/api/admin/withdrawals"),
    retry: 1,
  });

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ["admin-withdrawals"] });
  }

  const { mutate: approve, isPending: approving } = useMutation({
    mutationFn: (id: number) => customFetch(`/api/admin/withdrawals/${id}/approve`, { method: "POST" }),
    onSuccess: () => { toast({ title: "Approved!" }); invalidate(); },
    onError: (err: unknown) => toast({ title: "Error", description: (err as { message?: string })?.message, variant: "destructive" }),
  });

  const { mutate: reject, isPending: rejecting } = useMutation({
    mutationFn: ({ id, note }: { id: number; note: string }) =>
      customFetch(`/api/admin/withdrawals/${id}/reject`, {
        method: "POST",
        body: JSON.stringify({ note }),
      }),
    onSuccess: () => {
      toast({ title: "Rejected. Funds returned to creator." });
      setRejectId(null);
      setRejectNote("");
      invalidate();
    },
    onError: (err: unknown) => toast({ title: "Error", description: (err as { message?: string })?.message, variant: "destructive" }),
  });

  const { mutate: markPaid, isPending: paying } = useMutation({
    mutationFn: (id: number) => customFetch(`/api/admin/withdrawals/${id}/mark-paid`, { method: "POST" }),
    onSuccess: () => { toast({ title: "Marked as paid!" }); invalidate(); },
    onError: (err: unknown) => toast({ title: "Error", description: (err as { message?: string })?.message, variant: "destructive" }),
  });

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/admin/verifications")} className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Withdrawal Requests</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Review and process creator payout requests.</p>
          </div>
        </div>

        {isError ? (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
            <XCircle className="h-4 w-4 shrink-0" />
            Could not load withdrawal requests. Please refresh the page.
          </div>
        ) : isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-36 rounded-xl" />)}
          </div>
        ) : !withdrawals?.length ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <Banknote className="h-7 w-7" />
              </div>
              <div>
                <p className="font-semibold text-lg">No withdrawal requests</p>
                <p className="text-muted-foreground text-sm">Creator withdrawal requests will appear here.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {withdrawals.map(w => (
              <Card key={w.id} className="border-border/60">
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <p className="font-bold">{w.creatorName}</p>
                            <StatusBadge status={w.status} />
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{w.creatorEmail}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">{fmt(w.amount)}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(w.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                      </div>

                      <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
                        {w.upiId ? (
                          <p><span className="text-muted-foreground">UPI ID:</span> <strong>{w.upiId}</strong></p>
                        ) : (
                          <>
                            <p><span className="text-muted-foreground">Bank:</span> <strong>{w.bankName}</strong></p>
                            <p><span className="text-muted-foreground">Account:</span> <strong>{w.accountNumber}</strong></p>
                            <p><span className="text-muted-foreground">IFSC:</span> <strong>{w.ifscCode}</strong></p>
                          </>
                        )}
                        {w.adminNote && (
                          <p className="text-amber-600 mt-1"><span className="text-muted-foreground">Note:</span> {w.adminNote}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {w.status === "pending" && (
                    <div className="flex gap-2 mt-4">
                      <Button
                        size="sm"
                        className="flex-1 gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => approve(w.id)}
                        disabled={approving}
                      >
                        <CheckCircle className="h-4 w-4" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 gap-1 border-red-500/30 text-red-500 hover:bg-red-500/10"
                        onClick={() => { setRejectId(w.id); setRejectNote(""); }}
                      >
                        <XCircle className="h-4 w-4" /> Reject
                      </Button>
                    </div>
                  )}

                  {w.status === "approved" && (
                    <Button
                      size="sm"
                      className="w-full mt-4 gap-1"
                      onClick={() => markPaid(w.id)}
                      disabled={paying}
                    >
                      <IndianRupee className="h-4 w-4" /> Mark as Paid
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectId !== null} onOpenChange={() => setRejectId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Reject Withdrawal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Optional: provide a reason for rejection.</p>
              <Input
                placeholder="Reason (optional)"
                value={rejectNote}
                onChange={e => setRejectNote(e.target.value)}
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setRejectId(null)}>Cancel</Button>
              <Button
                className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                onClick={() => rejectId && reject({ id: rejectId, note: rejectNote })}
                disabled={rejecting}
              >
                {rejecting ? "Rejecting..." : "Confirm Reject"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
