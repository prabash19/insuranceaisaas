import "server-only";

import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";

import { renewalSchema, type RenewalData } from "./schema";
import { EXTRACTION_PROMPT } from "./prompt";

export async function extractInsuranceData(
  documentText: string,
): Promise<RenewalData> {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL;

  if (!apiKey) {
    throw new Error("LLM_KEY is missing");
  }

  if (!model) {
    throw new Error("LLM_MODEL is missing");
  }

  if (!documentText.trim()) {
    throw new Error("Document text is empty");
  }

  // Prototype safety limit
  if (documentText.length > 300_000) {
    throw new Error("Document exceeds processing limit");
  }

  const openai = new OpenAI({
    apiKey,
  });

  console.log("Processing with model:", model);
  console.log("Document length:", documentText.length);

  const startTime = Date.now();

  const response = await openai.responses.parse({
    model,

    instructions: EXTRACTION_PROMPT,

    input: JSON.stringify({
      documentText,
    }),

    text: {
      format: zodTextFormat(renewalSchema, "insurance_renewal"),
    },

    store: false,
  });

  console.log("Processing time:", Date.now() - startTime, "ms");

  console.log("Token usage:", response.usage);

  if (response.status !== "completed") {
    throw new Error(`OpenAI response incomplete: ${response.status}`);
  }

  if (!response.output_parsed) {
    throw new Error("OpenAI did not return structured data");
  }

  const validatedData = renewalSchema.parse(response.output_parsed);

  return validatedData;
}
