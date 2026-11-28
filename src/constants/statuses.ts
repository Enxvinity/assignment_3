// The status list lives in one place so the schema, the filter bar, the
// colour map and the form selector can never drift out of sync.
export const STATUSES = ["Applied", "Interview", "Offer", "Rejected"] as const;
export type Status = (typeof STATUSES)[number];

// "All" is only a filter choice and no application can have it as a status,
// so it stays out of STATUSES where the schema's z.enum would accept it.
export const FILTERS = ["All", ...STATUSES] as const;
export type StatusFilter = (typeof FILTERS)[number];
