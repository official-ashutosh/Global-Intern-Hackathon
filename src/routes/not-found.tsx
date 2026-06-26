import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="min-h-screen grid place-items-center bg-bg">
      <div className="text-center">
        <div className="text-7xl font-extrabold text-quantum">404</div>
        <p className="mt-3 text-fg-muted">That route hasn't been mapped yet.</p>
        <Button asChild className="mt-6">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
