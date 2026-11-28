import { STATUSES, type Status } from "@/constants/statuses";
import type { Application } from "@/schemas/applicationSchema";

// Newest date applied first. Two applications on the same day fall back to the
// id (a creation timestamp) so the one added last stays on top.
export const sortNewestFirst = (applications: Application[]) =>
  [...applications].sort(
    (a, b) =>
      b.dateApplied.localeCompare(a.dateApplied) || Number(b.id) - Number(a.id),
  );

export const countByStatus = (applications: Application[]) => {
  const counts: Record<Status, number> = {
    Applied: 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
  };
  for (const application of applications) {
    counts[application.status] += 1;
  }
  return counts;
};

// Stored JSON is untrusted: it could be from an older build or hand-edited.
// This keeps one bad record from taking the whole list down.
export const isStoredApplication = (value: unknown): value is Application => {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  const textFields = [
    "id",
    "company",
    "jobTitle",
    "location",
    "dateApplied",
    "salaryMin",
    "salaryMax",
    "interviewDate",
    "offerAmount",
    "contactEmail",
    "notes",
  ];
  return (
    textFields.every((key) => typeof record[key] === "string") &&
    STATUSES.includes(record.status as Status)
  );
};
