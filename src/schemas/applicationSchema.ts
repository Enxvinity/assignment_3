import { z } from "zod";
import { STATUSES } from "@/constants/statuses";
import { DATE_PATTERN, isRealDate, today, yearsFromToday } from "@/utils/dates";

// Every value in this form is a string, because a TextInput only ever gives
// text back. Keeping numbers as strings also means an empty optional field is
// "" rather than undefined, which is why the optional rules below allow "".
// Number() is only called after a regex has proved the text is all digits.

const MAX_AMOUNT = 1_000_000;
const WHOLE_NUMBER = /^\d+$/;

// Only judges text that is already all digits. Anything else is reported by the
// whole-number message, so a person never sees two complaints about one box.
const withinAmountLimits = (value: string) =>
  !WHOLE_NUMBER.test(value) ||
  (Number(value) >= 1 && Number(value) <= MAX_AMOUNT);

const emailCheck = z.email();

const amountLimitMessage =
  "Enter a yearly amount between $1 and $1,000,000 CAD.";

const salary = z
  .string()
  .trim()
  .regex(/^\d*$/, "Whole numbers only. Leave out $, commas and decimals.")
  .refine(withinAmountLimits, amountLimitMessage);

export const applicationSchema = z
  .object({
    company: z
      .string()
      .trim()
      .min(1, "Enter the company name.")
      .max(100, "Company name must be 100 characters or fewer."),

    jobTitle: z
      .string()
      .trim()
      .min(1, "Enter the job title.")
      .max(100, "Job title must be 100 characters or fewer."),

    location: z
      .string()
      .trim()
      .min(1, "Enter a city, or type Remote.")
      .max(100, "Location must be 100 characters or fewer."),

    dateApplied: z
      .string()
      .trim()
      .min(1, "Enter the date you applied, as YYYY-MM-DD.")
      .regex(DATE_PATTERN, "Use the format YYYY-MM-DD, for example 2026-09-30.")
      .refine(isRealDate, "That date does not exist. Check the month and day.")
      // A lower bound only makes sense relative to today, and it stops a
      // mistyped year (2206, 1926) from being saved as a real application.
      .refine(
        (value) => !isRealDate(value) || value >= yearsFromToday(-5),
        "Date applied cannot be more than 5 years ago.",
      ),

    status: z.enum(STATUSES, { error: "Choose one of the four statuses." }),

    salaryMin: salary,
    salaryMax: salary,

    interviewDate: z
      .string()
      .trim()
      .regex(
        /^(\d{4}-\d{2}-\d{2})?$/,
        "Use the format YYYY-MM-DD, for example 2026-10-14.",
      )
      .refine(
        (value) => !DATE_PATTERN.test(value) || isRealDate(value),
        "That date does not exist. Check the month and day.",
      )
      .refine(
        (value) => !isRealDate(value) || value <= yearsFromToday(1),
        "Interview date cannot be more than a year from today.",
      ),

    // Whether this is required, empty or a whole number depends on the status,
    // so the status rules live in the .refine() calls below. Only the limit
    // that always applies is checked here.
    offerAmount: z.string().trim().refine(withinAmountLimits, amountLimitMessage),

    // Not written as z.email().or(z.literal("")). A failed union stops Zod from
    // running the whole-object rules below, so one bad email would hide every
    // cross-field message until the email was fixed. A refine keeps them all
    // visible at once, and it also lets the custom message be the one shown.
    contactEmail: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || emailCheck.safeParse(value).success,
        "Enter a valid email address, or leave this empty.",
      ),

    notes: z
      .string()
      .max(500, "Notes can be at most 500 characters. Shorten them to save."),
  })
  // The six rules below each compare two values, or a value with today's date,
  // so they cannot be written on a single field. The path decides which field
  // shows the message.
  .refine((data) => !isRealDate(data.dateApplied) || data.dateApplied <= today(), {
    message: "Date applied cannot be in the future. Use today or an earlier date.",
    path: ["dateApplied"],
  })
  .refine(
    (data) =>
      !WHOLE_NUMBER.test(data.salaryMin) ||
      !WHOLE_NUMBER.test(data.salaryMax) ||
      Number(data.salaryMax) >= Number(data.salaryMin),
    {
      message: "Maximum salary must be at least the minimum salary.",
      path: ["salaryMax"],
    },
  )
  .refine((data) => data.status !== "Interview" || data.interviewDate !== "", {
    message: "Enter the interview date.",
    path: ["interviewDate"],
  })
  // Skipped when either date is malformed: the field's own format message is
  // already on screen, and comparing garbage strings would show a wrong one.
  .refine(
    (data) =>
      data.interviewDate === "" ||
      !isRealDate(data.interviewDate) ||
      !isRealDate(data.dateApplied) ||
      data.interviewDate >= data.dateApplied,
    {
      message: "The interview cannot be before the date you applied.",
      path: ["interviewDate"],
    },
  )
  .refine((data) => data.status !== "Offer" || WHOLE_NUMBER.test(data.offerAmount), {
    message: "Enter the offer amount as a whole number, for example 85000.",
    path: ["offerAmount"],
  })
  .refine((data) => data.status === "Offer" || data.offerAmount === "", {
    message:
      "Offer amount must be empty unless the status is Offer. Clear it, or set the status back to Offer.",
    path: ["offerAmount"],
  });

// The type comes from the schema, so adding a field here updates every
// component that uses the form values.
export type ApplicationFormValues = z.infer<typeof applicationSchema>;

export type Application = ApplicationFormValues & { id: string };

export const emptyFormValues: ApplicationFormValues = {
  company: "",
  jobTitle: "",
  location: "",
  dateApplied: "",
  status: "Applied",
  salaryMin: "",
  salaryMax: "",
  interviewDate: "",
  offerAmount: "",
  contactEmail: "",
  notes: "",
};
