import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Search, ShieldOff, ShieldCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { customFetch } from "@workspace/api-client-react";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
};

type UsersResponse = {
  users: User[];
  total: number;
  page: number;
  limit: number;
};

export default function AdminUsers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<UsersResponse>({
    queryKey: ["admin", "users", page],
    queryFn: () => customFetch(`/api/admin/users?page=${page}`).then(r => r.json()),
  });

  const { mutate: blockUser, isPending: isBlocking } = useMutation({
    mutationFn: (id: number) => customFetch(`/api/admin/users/${id}/block`, { method: "POST" }).then(r => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast({ title: "User blocked" });
    },
    onError: () => toast({ title: "Error blocking user", variant: "destructive" }),
  });

  const { mutate: unblockUser, isPending: isUnblocking } = useMutation({
    mutationFn: (id: number) => customFetch(`/api/admin/users/${id}/unblock`, { method: "POST" }).then(r => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast({ title: "User unblocked" });
    },
    onError: () => toast({ title: "Error unblocking user", variant: "destructive" }),
  });

  const filtered = (data?.users ?? []).filter(u =>
    !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil((data?.total ?? 0) / (data?.limit ?? 20));

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-5xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground mt-1">Block or unblock platform users</p>
        </div>

        {isError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive font-medium">
            Failed to load users.
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <Card className="border-border/50">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
            </div>
          ) : filtered.length === 0 ? (
            <CardContent className="flex flex-col items-center py-16 text-center gap-2">
              <p className="font-semibold">No users found</p>
              <p className="text-sm text-muted-foreground">Try adjusting your search.</p>
            </CardContent>
          ) : (
            <div className="divide-y">
              {filtered.map(user => (
                <div key={user.id} className="flex items-center gap-4 p-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20 shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{user.name}</p>
                    <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="outline" className="capitalize">{user.role}</Badge>
                    <Badge
                      className={user.status === "active"
                        ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30"
                        : "bg-red-500/10 text-red-700 border-red-500/30"}
                    >
                      {user.status}
                    </Badge>
                    {user.status === "active" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 text-red-600 border-red-200 hover:bg-red-50"
                        disabled={isBlocking || isUnblocking}
                        onClick={() => blockUser(user.id)}
                      >
                        <ShieldOff className="h-3.5 w-3.5" />
                        Block
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                        disabled={isBlocking || isUnblocking}
                        onClick={() => unblockUser(user.id)}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Unblock
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Page {page} of {totalPages} · {data?.total ?? 0} users</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
