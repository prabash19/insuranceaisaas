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

    console.log("Extracting document:", id);

    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      return NextResponse.json(
        { message: "Document not found" },
        { status: 404 },
      );
    }

    console.log("Reading PDF from:", document.filePath);

    const buffer = await readDocument(document.filePath);

    console.log("PDF buffer size:", buffer.length);

    const result = await extractPDFText(buffer);

    console.log("Page count:", result.pageCount);
    console.log("Text length:", result.text.length);
    console.log("Document type:", result.documentType);
    console.log("Requires OCR:", result.requiresOCR);

    await prisma.document.update({
      where: { id },
      data: {
        rawText: result.text,
        pageCount: result.pageCount,
        documentType: result.documentType,
      },
    });

    return NextResponse.json({
      success: true,
      pageCount: result.pageCount,
      documentType: result.documentType,
      requiresOCR: result.requiresOCR,
      text: result.text,
      pages: result.pages,
    });
  } catch (error) {
    console.error("PDF extraction error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Unknown extraction error",
      },
      { status: 500 },
    );
  }
}
