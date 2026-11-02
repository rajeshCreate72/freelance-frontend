"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useClientJobs, useClientProfile } from "@/hooks/queries/useClient";
import { useCreateJob } from "@/hooks/mutations/useCreateJob";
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
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggle";

export default function ClientDashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const profileQuery = useClientProfile(token);
  const jobsQuery = useClientJobs(token);
  const createJobMutation = useCreateJob(token ?? "");

  useEffect(() => {
    const storedToken = localStorage.getItem("token");

    if (!storedToken) {
      router.replace("/login");
      return;
    }

    setToken(storedToken);
  }, [router]);

  async function handleCreateJob(event: any) {
    event.preventDefault();

    if (!token) {
      toast.error("Please log in to create a job.");
      return;
    }

    try {
      await createJobMutation.mutateAsync({
        title: title.trim(),
        description: description.trim(),
      });
      setTitle("");
      setDescription("");
      toast.success("Job created successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to create the job.",
      );
    }
  }

  if (!token) {
    return <p className="p-6">Redirecting to login...</p>;
  }

  const profile = profileQuery.data;
  const jobs = jobsQuery.data ?? [];

  return (
    <main className="min-h-screen bg-background text-foreground transition-colors">
      <div className="mx-auto w-full max-w-5xl space-y-8 p-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Manage your profile and job postings.
            </p>
          </div>
          <ThemeToggle />
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Your client account information.</CardDescription>
          </CardHeader>

          <CardContent>
            {profileQuery.isPending ? (
              <div className="space-y-3">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-5 w-56" />
                <Skeleton className="h-5 w-64" />
              </div>
            ) : profileQuery.isError ? (
              <p className="text-sm text-destructive">
                {profileQuery.error instanceof Error
                  ? profileQuery.error.message
                  : "Unable to load profile."}
              </p>
            ) : profile ? (
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Username:</span>{" "}
                  {profile.username}
                </p>
                <p>
                  <span className="font-medium">Email:</span> {profile.email}
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground">
                No profile information available.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Create a Job</CardTitle>
            <CardDescription>
              Publish a new job for freelancers.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleCreateJob} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="job-title" className="text-sm font-medium">
                  Job title
                </label>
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
                <label
                  htmlFor="job-description"
                  className="text-sm font-medium"
                >
                  Description
                </label>
                <Textarea
                  id="job-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe the work and requirements..."
                  required
                  rows={5}
                />
              </div>

              <Button
                type="submit"
                disabled={
                  createJobMutation.isPending ||
                  !title.trim() ||
                  !description.trim()
                }
              >
                {createJobMutation.isPending ? "Creating..." : "Create Job"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Your Jobs</h2>
            <p className="text-sm text-muted-foreground">
              Jobs you have posted.
            </p>
          </div>

          {jobsQuery.isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          ) : jobsQuery.isError ? (
            <Card>
              <CardContent className="py-6">
                <p className="text-sm text-destructive">
                  {jobsQuery.error instanceof Error
                    ? jobsQuery.error.message
                    : "Unable to load your jobs."}
                </p>
                <Button
                  className="mt-3"
                  variant="outline"
                  disabled={jobsQuery.isFetching}
                  onClick={() => void jobsQuery.refetch()}
                >
                  {jobsQuery.isFetching ? "Retrying..." : "Retry"}
                </Button>
              </CardContent>
            </Card>
          ) : jobs.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="font-medium">No jobs yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Create your first job using the form above.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {jobs.map((job) => (
                <Card key={job.id}>
                  <CardHeader>
                    <CardTitle>{job.title}</CardTitle>
                    {job.status && (
                      <CardDescription>Status: {job.status}</CardDescription>
                    )}
                  </CardHeader>

                  <CardContent>
                    <p className="whitespace-pre-wrap text-sm">
                      {job.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
