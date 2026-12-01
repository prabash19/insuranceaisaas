import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { readDocument } from "@/lib/storage";
import { extractPDFText } from "@/lib/extraction/pdf";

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

    const startTime = Date.now();

    const buffer = await readDocument(document.filePath);

    const result = await extractPDFText(buffer);

    return NextResponse.json({
      success: true,

      processingTime: Date.now() - startTime,

      documentType: result.documentType,

      pageCount: result.pageCount,

      ocrUsed: result.ocrUsed,

      ocrPageCount: result.ocrPageCount,

      averageOCRConfidence: result.averageOCRConfidence,

      requiresOCR: result.requiresOCR,

      warnings: result.warnings,

      text: result.text,

      pages: result.pages,
    });
  } catch (error) {
    console.error("OCR test failed:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "OCR processing failed",
      },
      { status: 500 },
    );
  }
}
