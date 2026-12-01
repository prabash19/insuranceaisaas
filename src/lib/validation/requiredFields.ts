import type { RenewalData } from "@/lib/extraction/schema";

export const REQUIRED_FIELDS = [
  { key: "insurer", label: "Insurer" },
  { key: "policyNumber", label: "Policy number" },
  { key: "insuredName", label: "Insured name" },
  { key: "renewalDate", label: "Renewal date" },
  { key: "totalPremium", label: "Total premium" },
  { key: "currency", label: "Currency" },
] as const satisfies readonly {
  key: keyof RenewalData;
  label: string;
}[];

export type FieldValidationResult = {
  field: keyof RenewalData;
  label: string;
  passed: boolean;
  message: string;
};

export type RequiredFieldValidationResult = {
  isValid: boolean;
  totalFields: number;
  passedFields: number;
  failedFields: number;
  missingFields: string[];
  results: FieldValidationResult[];
};
export function validateRequiredFields(
  data: RenewalData,
): RequiredFieldValidationResult {
  const results: FieldValidationResult[] = REQUIRED_FIELDS.map(
    ({ key, label }) => {
      const value = data[key];

      let passed = false;

      if (typeof value === "string") {
        passed = value.trim().length > 0;
      } else if (typeof value === "number") {
        passed = Number.isFinite(value);
      }

      return {
        field: key,
        label,
        passed,
        message: passed
          ? `${label} is present`
          : `${label} is missing or empty`,
      };
    },
  );

  const failedResults = results.filter((result) => !result.passed);

  return {
    isValid: failedResults.length === 0,

    totalFields: results.length,

    passedFields: results.length - failedResults.length,

    failedFields: failedResults.length,

    missingFields: failedResults.map((result) => result.field),

    results,
  };
}
