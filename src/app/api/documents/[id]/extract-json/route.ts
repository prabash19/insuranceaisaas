import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractInsuranceData } from "@/lib/extraction/llm";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      return NextResponse.json(
        { message: "Document not found" },
        { status: 404 },
      );
    }

    if (!document.rawText?.trim()) {
      return NextResponse.json(
        { message: "Document has no extracted text" },
        { status: 400 },
      );
    }

    if (document.documentType !== "DIGITAL") {
      return NextResponse.json(
        { message: "Document requires further text extraction" },
        { status: 400 },
      );
    }
    const startTime = Date.now();
    console.log("document", document.rawText);

    const extractedData = await extractInsuranceData(document.rawText);

    const processingTime = Date.now() - startTime;

    console.log("LLM extraction completed");
    console.log("Processing time:", processingTime, "ms");
    await prisma.document.update({
      where: { id },
      data: {
        extractedData,
        extractedAt: new Date(),
        extractionModel: process.env.OPENAI_MODEL,
        status: "EXTRACTED",
        errorMessage: null,
      },
    });
    return NextResponse.json({
      success: true,
      processingTime,
      extractedData,
    });
  } catch (error) {
    console.error("LLM extraction failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
