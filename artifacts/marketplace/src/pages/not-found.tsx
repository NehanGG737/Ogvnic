import { Link } from "wouter";
import { PublicLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <PublicLayout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <h1 className="text-9xl font-extrabold text-primary/20 tracking-tighter">404</h1>
        <h2 className="text-3xl font-bold mt-4 mb-2">Page not found</h2>
        <p className="text-muted-foreground max-w-md mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link href="/">
          <Button size="lg" className="rounded-full">
            Return to Home
          </Button>
        </Link>
      </div>
    </PublicLayout>
  );
}
