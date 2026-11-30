"use client";

import { useRouter } from "next/navigation";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";

export default function ForbiddenPage() {
  const router = useRouter();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert size={32} />
        </div>

        <p className="mb-3 text-sm font-medium tracking-widest text-muted-foreground">
          ERROR 403
        </p>

        <h1 className="mb-3 text-3xl font-bold tracking-tight">
          Access denied
        </h1>

        <p className="mb-8 text-muted-foreground">
          You don&apos;t have permission to access this resource. Your account
          doesn&apos;t have the required privileges to view this page.
        </p>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
          >
            <ArrowLeft size={16} />
            Go back
          </button>

          <button
            onClick={() => router.push("/")}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Home size={16} />
            Go home
          </button>
        </div>
      </div>
    </main>
  );
}
