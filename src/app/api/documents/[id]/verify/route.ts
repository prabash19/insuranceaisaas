import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { renewalSchema } from "@/lib/extraction/schema";

export const runtime = "nodejs";

const verificationSchema = z.object({
  verifiedData: renewalSchema,
  confirmed: z.literal(true),
  updatedAt: z.iso.datetime(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    // 1. Find the document
    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      return NextResponse.json(
        { message: "Document not found" },
        { status: 404 },
      );
    }

    // 2. Check document status
    if (!["EXTRACTED", "REQUIRES_REVIEW"].includes(document.status)) {
      return NextResponse.json(
        {
          message: "Document is not available for verification",
        },
        { status: 409 },
      );
    }

    if (!document.extractedData) {
      return NextResponse.json(
        { message: "Document has no extracted data" },
        { status: 400 },
      );
    }

    // 3. Validate request body
    const body = await request.json().catch(() => null);

    const result = verificationSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid verification data",
          errors: result.error.issues,
        },
        { status: 400 },
      );
    }

    // Preserve the original AI evidence and warnings
    const originalData = renewalSchema.parse(document.extractedData);

    const verifiedData = {
      ...result.data.verifiedData,
      evidence: originalData.evidence,
      warnings: originalData.warnings,
    };

    // 4. Prevent outdated edits and concurrent processing
    const updated = await prisma.document.updateMany({
      where: {
        id,
        updatedAt: new Date(result.data.updatedAt),
        status: {
          in: ["EXTRACTED", "REQUIRES_REVIEW"],
        },
      },

      data: {
        verifiedData,
        verifiedAt: new Date(),
        status: "VERIFIED",
        errorMessage: null,
      },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        {
          message: "Document has changed. Refresh before verifying.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Document verified successfully",
      documentId: id,
      status: "VERIFIED",
    });
  } catch (error) {
    console.error("Document verification failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to verify document",
      },
      { status: 500 },
    );
  }
}
