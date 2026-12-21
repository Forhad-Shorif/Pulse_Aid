import type { ZodError } from "zod";

// Flattens Zod issues into one message per field for inline form errors.
// Why: dashboard forms render a single message under each input.
// How: keeps the first issue for each top-level field path.
export function toFieldErrors<T extends object>(
  error: ZodError,
): Partial<Record<keyof T, string>> {
  const errors: Partial<Record<keyof T, string>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as keyof T | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

// Returns the first Zod message for forms that show one inline error.
export function firstErrorMessage(error: ZodError): string {
  return error.issues[0]?.message ?? "Please check the form fields.";
}
