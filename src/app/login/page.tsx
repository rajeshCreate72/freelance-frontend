"use client";

import { useEffect, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";

import { ThemeToggle } from "@/components/theme-toggle";
import { useLoginMutation } from "@/hooks/mutations/shared/useAuthMutations";
import { X } from "lucide-react";

const inputClassName =
  "w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring";

export default function LoginPage() {
  const router = useRouter();
  const loginMutation = useLoginMutation();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token) {
      router.replace(
        role === "freelancer" ? "/freelancer/dashboard" : "/client/dashboard",
      );
    }

    const registrationSuccess = sessionStorage.getItem("registrationSuccess");
    if (registrationSuccess) {
      toast.success(registrationSuccess);
      sessionStorage.removeItem("registrationSuccess");
    }
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const result = await loginMutation.mutateAsync({ email, password });

    try {
      await loginMutation.mutateAsync({ email, password });
      toast.success("Login successful");
      router.replace(
        result.role === "freelancer"
          ? "/freelancer/dashboard"
          : "/client/dashboard",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to log in.");
    }
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-background text-foreground transition-colors">
      <div className="absolute left-4 top-4 z-20 hidden md:block sm:right-6 sm:top-6">
        <button
          aria-label="Return to home"
          onClick={() => router.replace("/")}
          type="button"
        >
          <X className="size-6" />
        </button>
      </div>
      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <AnimatePresence>
        <motion.section
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 min-h-screen w-full bg-background transition-colors"
          exit={{ opacity: 0, y: -24 }}
          initial={{ opacity: 0, y: 48 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div className="mx-auto w-full max-w-[480px] px-4 pb-10 pt-12 sm:px-6 sm:pt-16">
            <Link
              className="inline-flex text-sm font-bold tracking-[0.08em] text-[#f0a500] transition-colors hover:text-[#ffcc44]"
              href="/"
            >
              FREELANCE<span className="text-foreground">/ESCROW</span>
            </Link>

            <div className="mt-10">
              <p className="text-[14px] font-bold uppercase tracking-[0.16em] text-[#8c5f00]">
                Welcome back
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Log in to your account.
              </h1>
            </div>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label
                  className="mb-2 block text-xs font-medium uppercase tracking-[0.1em] text-foreground"
                  htmlFor="email"
                >
                  Email address
                </label>
                <input
                  autoComplete="email"
                  className={inputClassName}
                  id="email"
                  name="email"
                  placeholder="you@example.com"
                  required
                  type="email"
                />
              </div>

              <div>
                <label
                  className="mb-2 block text-xs font-medium uppercase tracking-[0.1em] text-foreground"
                  htmlFor="password"
                >
                  Password
                </label>
                <input
                  autoComplete="current-password"
                  className={inputClassName}
                  id="password"
                  name="password"
                  placeholder="Your password"
                  required
                  type="password"
                />
              </div>

              <button
                className="w-full rounded-sm bg-[#f0a500] px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#0a0a0a] transition-all hover:-translate-y-0.5 hover:bg-[#ffcc44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffcc44]"
                disabled={loginMutation.isPending}
                type="submit"
              >
                {loginMutation.isPending ? "Logging in..." : "Log in"}
              </button>
            </form>

            <div className="mt-6 space-y-3 text-center text-sm text-muted-foreground">
              <p>Need an account?</p>

              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  className="inline-flex items-center justify-center rounded-sm border border-[#f0a500]/60 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#ffcc44] transition-all hover:-translate-y-0.5 hover:border-[#ffcc44] hover:bg-[#f0a500]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffcc44]"
                  href="/register-client"
                >
                  Register as a client
                </Link>

                <Link
                  className="inline-flex items-center justify-center rounded-sm border border-[#f0a500]/60 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#ffcc44] transition-all hover:-translate-y-0.5 hover:border-[#ffcc44] hover:bg-[#f0a500]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffcc44]"
                  href="/register-freelancer"
                >
                  Register as a freelancer
                </Link>
              </div>
            </div>
          </div>
        </motion.section>
      </AnimatePresence>
    </main>
  );
}
