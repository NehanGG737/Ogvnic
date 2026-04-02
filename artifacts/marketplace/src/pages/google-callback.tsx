import { useEffect } from "react";
import { useLocation } from "wouter";
import { setToken } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";

export default function GoogleCallback() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const role = params.get("role");
    const name = params.get("name");
    const error = params.get("error");

    if (error || !token) {
      if (window.opener) {
        window.opener.postMessage({ type: "google-auth-error", error: error ?? "unknown" }, window.location.origin);
        window.close();
      } else {
        setLocation("/login?error=google_failed");
      }
      return;
    }

    if (window.opener) {
      window.opener.postMessage({ type: "google-auth-success", token, role, name }, window.location.origin);
      window.close();
      return;
    }

    setToken(token);
    queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });

    if (role === "brand") {
      setLocation("/dashboard/brand");
    } else {
      setLocation("/dashboard/creator");
    }
  }, [setLocation, queryClient]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAFB]">
      <div className="text-center space-y-3">
        <div className="h-10 w-10 rounded-full border-4 border-violet-600 border-t-transparent animate-spin mx-auto" />
        <p className="text-sm text-[#6B7280]">Signing you in with Google...</p>
      </div>
    </div>
  );
}
