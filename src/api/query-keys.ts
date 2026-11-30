export const queryKeys = {
  jobs: {
    all: ["jobs"] as const,
    list: () => ["jobs", "list"] as const,
    detail: (id: string) => ["jobs", "detail", id] as const,
  },

  client: {
    profile: (clientId: string) => ["client", clientId, "profile"] as const,

    jobs: (clientId: string) => ["client", clientId, "jobs"] as const,
  },
  
  freelancer: {
    profile: () => ["freelancer", "profile"] as const,
    applications: () => ["freelancer", "applications"] as const,
  },
};
