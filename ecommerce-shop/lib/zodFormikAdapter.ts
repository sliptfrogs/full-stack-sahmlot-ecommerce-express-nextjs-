import { z } from "zod";

/**
 * Validates Formik values against a Zod schema.
 * Returns an error object formatted specifically for Formik.
 */
export function validateWithZod<T extends z.ZodTypeAny>(schema: T) {
  return (values: unknown) => {
    const result = schema.safeParse(values);
    if (result.success) return {};

    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const path = issue.path.join(".");
      if (path && !errors[path]) {
        errors[path] = issue.message;
      }
    }
    return errors;
  };
}
