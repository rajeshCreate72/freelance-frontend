"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateJobSubmission } from "@/hooks/mutations/useCreateJobSubmission";
import { useAuthToken } from "@/hooks/useAuthToken";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;
const ACCEPTED_FILE_TYPES =
  ".pdf,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md,.jpg,.jpeg,.png,.webp,.gif";

interface JobSubmissionFormProps {
  jobId: string;
}

export default function JobSubmissionForm({ jobId }: JobSubmissionFormProps) {
  const token = useAuthToken();
  const submissionMutation = useCreateJobSubmission(token);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const text = String(formData.get("submission_text") ?? "").trim();
    const deliverableUrl = String(formData.get("deliverable_url") ?? "").trim();
    const selectedFile = formData.get("file");
    const file = selectedFile instanceof File && selectedFile.size > 0
      ? selectedFile
      : null;

    if (!text && !deliverableUrl && !file) {
      setValidationError("Add a note, a link, or a file before submitting.");
      return;
    }

    if (file && file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError("The file must be 50 MB or smaller.");
      return;
    }

    const submissionData = new FormData();
    if (text) submissionData.append("submission_text", text);
    if (deliverableUrl) submissionData.append("deliverable_url", deliverableUrl);
    if (file) submissionData.append("file", file);

    submissionMutation.mutate(
      { jobId, body: submissionData },
      {
        onSuccess: () => {
          setSubmitted(true);
          form.reset();
        },
      },
    );
  }

  if (submitted) {
    return (
      <p className="rounded-md bg-muted px-3 py-2 text-sm" role="status">
        Your work was submitted successfully.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border p-4">
      <div>
        <h3 className="font-semibold">Submit your work</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Add a message, a deliverable link, or attach one file (up to 50 MB).
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor={`submission-text-${jobId}`} className="text-sm font-medium">
          Message
        </label>
        <Textarea
          id={`submission-text-${jobId}`}
          name="submission_text"
          maxLength={10000}
          rows={4}
          placeholder="Summarize the work you completed..."
          disabled={submissionMutation.isPending}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor={`submission-link-${jobId}`} className="text-sm font-medium">
          Deliverable link (optional)
        </label>
        <Input
          id={`submission-link-${jobId}`}
          name="deliverable_url"
          type="url"
          maxLength={2048}
          placeholder="https://..."
          disabled={submissionMutation.isPending}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor={`submission-file-${jobId}`} className="text-sm font-medium">
          Attach a file (optional)
        </label>
        <Input
          id={`submission-file-${jobId}`}
          name="file"
          type="file"
          accept={ACCEPTED_FILE_TYPES}
          disabled={submissionMutation.isPending}
          className="h-auto py-2"
        />
        <p className="text-xs text-muted-foreground">
          PDF, ZIP, Office documents, text, or common image files.
        </p>
      </div>

      {(validationError || submissionMutation.isError) && (
        <p className="text-sm text-destructive" role="alert">
          {validationError ??
            submissionMutation.error?.message ??
            "Unable to submit your work. Please try again."}
        </p>
      )}

      <Button type="submit" disabled={!token || submissionMutation.isPending}>
        {submissionMutation.isPending ? "Submitting..." : "Submit work"}
      </Button>
    </form>
  );
}
