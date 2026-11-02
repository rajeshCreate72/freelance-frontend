import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

const navLinks = [
  { label: "How it works", href: "#how-it-works" },
  { label: "For clients", href: "#for-clients" },
  { label: "For freelancers", href: "#for-freelancers" },
];

export default function SiteHeader() {
  return (
    <header className="relative z-10 w-full px-4 pt-4 sm:px-6 sm:pt-6">
      <div className="mx-auto flex flex-row items-center justify-between w-full max-w-7xl rounded-md border border-primary/20 bg-card/85 px-4 py-3 shadow-xl shadow-black/20 backdrop-blur-xl sm:px-5">
        <a className="flex items-center gap-3" href="/">
          <span className="text-sm font-bold tracking-[0.08em] text-[#f0a500]">
            FREELANCE<span className="text-foreground">/ESCROW</span>
          </span>
        </a>

        {/* <nav
          aria-label="Primary navigation"
          className="hidden items-center justify-between gap-1 rounded-sm border border-border bg-background/65 p-1 lg:flex"
        >
          {navLinks.map((link) => (
            <a
              className="rounded-sm px-4 py-2 text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              href={link.href}
              key={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav> */}

        <div className="flex items-center justify-self-end gap-2">
          <ThemeToggle />
          <Link
            className="rounded-sm border border-[#f0a500]/60 px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffcc44] transition-colors hover:border-[#ffcc44] hover:bg-[#f0a500]/10 sm:px-4"
            href="/login"
          >
            Login
          </Link>
        </div>
      </div>
    </header>
  );
}
