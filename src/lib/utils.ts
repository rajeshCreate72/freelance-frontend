import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatLamports(value: string): string {
  const digits = value.trim();

  if (!/^\d+$/.test(digits)) {
    throw new Error("Invalid lamports value");
  }

  const padded = digits.padStart(10, "0");
  const whole = padded.slice(0, -9);
  const fraction = padded.slice(-9).replace(/0+$/, "");

  return fraction ? `${whole}.${fraction}` : whole;
}

export function solToLamports(value: string): string {
  const match = value.trim().match(/^(\d+)(?:\.(\d{1,9}))?$/);

  if (!match) {
    throw new Error("Enter a valid SOL amount with up to 9 decimal places.");
  }

  const whole = match[1].replace(/^0+(?=\d)/, "");
  const fraction = (match[2] ?? "").padEnd(9, "0");
  const lamports = `${whole}${fraction}`.replace(/^0+(?=\d)/, "");

  if (lamports === "0") {
    throw new Error("The budget must be greater than zero.");
  }

  const maxInt64 = "9223372036854775807";
  if (
    lamports.length > maxInt64.length ||
    (lamports.length === maxInt64.length && lamports > maxInt64)
  ) {
    throw new Error("The budget exceeds the backend’s supported range.");
  }

  return lamports;
}