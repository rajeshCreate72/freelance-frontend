"use client";

import { useRef, useState, type FormEvent } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type CreateJobFormData = {
  title: string;
  description: string;
  amount: string;
};

interface CreateJobFormProps {
  onSubmit: (data: CreateJobFormData) => Promise<void>;
  isPending: boolean;
}

export default function CreateJobForm({ onSubmit, isPending }: CreateJobFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const submitting = useRef(false);

  const parsedAmount = Number(amount);
  const validAmount =
    amount.trim() !== "" &&
    Number.isFinite(parsedAmount) &&
    parsedAmount > 0 &&
    /^\d+(?:\.\d{1,9})?$/.test(amount.trim());

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || isPending || !validAmount) return;

    submitting.current = true;
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        amount: amount.trim(),
      });
      setTitle("");
      setDescription("");
      setAmount("");
    } catch {
      // The dashboard reports the API error; keep the entered values for retry.
    } finally {
      submitting.current = false;
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create a Job</CardTitle>
        <CardDescription>
          This publishes the job immediately. The current API saves only the
          title and description; the budget is not saved or funded.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="job-title" className="text-sm font-medium">Job title</label>
            <Input
              id="job-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Build a landing page"
              required
              maxLength={200}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="job-description" className="text-sm font-medium">Description</label>
            <Textarea
              id="job-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe the work and requirements..."
              required
              rows={5}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="job-amount" className="text-sm font-medium">Planned budget</label>
            <div className="relative">
              <Input
                id="job-amount"
                type="number"
                inputMode="decimal"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
                min="0.000000001"
                step="0.000000001"
                required
                aria-invalid={amount !== "" && !validAmount}
                className="pr-16"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">SOL</span>
            </div>
            {amount !== "" && !validAmount && (
              <p className="text-xs text-destructive" role="alert">
                Enter a positive SOL amount with no more than 9 decimal places.
              </p>
            )}
          </div>
          <Button
            type="submit"
            disabled={isPending || !title.trim() || !description.trim() || !validAmount}
          >
            {isPending ? "Creating..." : "Create Job"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
