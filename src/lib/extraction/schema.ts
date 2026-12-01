import { z } from "zod";

export const renewalSchema = z.object({
  insurer: z.string().nullable(),

  policyNumber: z.string().nullable(),

  insuredName: z.string().nullable(),

  insuredAddress: z.string().nullable(),

  policyType: z.string().nullable(),

  inceptionDate: z.string().nullable(),

  expiryDate: z.string().nullable(),

  renewalDate: z.string().nullable(),

  currency: z.string().nullable(),

  basePremium: z.number().nullable(),

  tax: z.number().nullable(),

  fees: z.number().nullable(),

  totalPremium: z.number().nullable(),

  previousPremium: z.number().nullable(),

  sumInsured: z.number().nullable(),

  excess: z.number().nullable(),

  coverages: z.array(
    z.object({
      name: z.string(),
      description: z.string().nullable(),
      sumInsured: z.number().nullable(),
      excess: z.number().nullable(),
    }),
  ),

  exclusions: z.array(z.string()),

  evidence: z.array(
    z.object({
      field: z.string(),
      pageNumber: z.number().int().positive(),
      sourceText: z.string(),
    }),
  ),

  warnings: z.array(z.string()),
});

export type RenewalData = z.infer<typeof renewalSchema>;
