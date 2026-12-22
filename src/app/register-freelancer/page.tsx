"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import type { FormEvent } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { useRegisterFreelancerMutation } from "@/hooks/mutations/shared/useAuthMutations";

const inputClassName =
  "w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring";

export default function RegisterFreelancerPage() {
  const router = useRouter();
  const registerMutation = useRegisterFreelancerMutation();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const username = String(formData.get("username") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      await toast.promise(
        registerMutation.mutateAsync({ username, email, password }),
        {
          loading: "Creating your freelancer account...",
          success: "Freelancer account created successfully.",
          error: (error) =>
            error instanceof Error
              ? error.message
              : "Unable to create your freelancer account.",
        },
      );
      sessionStorage.setItem(
        "registrationSuccess",
        "Freelancer account created. Please log in.",
      );
      router.replace("/login");
    } catch {
      // toast.promise already displays the error.
    }
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-background text-foreground transition-colors">
      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <div className="absolute left-4 top-4 z-20 hidden md:block sm:right-6 sm:top-6">
        <button
          aria-label="Return to home"
          onClick={() => router.replace("/")}
          type="button"
        >
          <X className="size-6" />
        </button>
      </div>
      <AnimatePresence>
        <motion.section
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 min-h-screen w-full bg-background transition-colors"
          exit={{ opacity: 0, y: -24 }}
          initial={{ opacity: 0, y: 180 }}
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
                Create a freelancer account
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Find work that fits you.
              </h1>
            </div>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label
                  className="mb-2 block text-xs font-medium uppercase tracking-[0.1em] text-foreground"
                  htmlFor="username"
                >
                  Username
                </label>
                <input
                  autoComplete="username"
                  className={inputClassName}
                  id="username"
                  name="username"
                  placeholder="Your username"
                  required
                  type="text"
                />
              </div>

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
                  autoComplete="new-password"
                  className={inputClassName}
                  id="password"
                  name="password"
                  placeholder="Create a password"
                  required
                  type="password"
                />
              </div>

              <button
                className="w-full rounded-sm bg-[#f0a500] px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#0a0a0a]"
                disabled={registerMutation.isPending}
                type="submit"
              >
                {registerMutation.isPending
                  ? "Creating account..."
                  : "Create freelancer account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                className="font-medium text-[#f0a500] transition-colors hover:text-[#ffcc44]"
                href="/login"
              >
                Sign in
              </Link>
            </p>
          </div>
        </motion.section>
      </AnimatePresence>
    </main>
  );
}
