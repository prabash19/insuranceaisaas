import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readDocument } from "@/lib/storage";
import { extractPDFText } from "@/lib/extraction/pdf";
import { extractInsuranceData } from "@/lib/extraction/llm";
import { validateRequiredFields } from "@/lib/validation/requiredFields";
export const runtime = "nodejs";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let claimed = false;
  let currentStep = "Initialisation";

  try {
    const startTime = Date.now();

    // 1. Find the document
    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      return NextResponse.json(
        {
          success: false,
          message: "Document not found",
        },
        { status: 404 },
      );
    }

    // 2. Claim the document for processing
    currentStep = "Claiming document";

    const result = await prisma.document.updateMany({
      where: {
        id,
        status: {
          in: ["UPLOADED", "FAILED", "EXTRACTED"],
        },
      },
      data: {
        status: "PROCESSING",
        errorMessage: null,
      },
    });

    if (result.count === 0) {
      const latestDocument = await prisma.document.findUnique({
        where: { id },
        select: { status: true },
      });

      return NextResponse.json(
        {
          success: false,
          message: "Document cannot be processed",
          currentStatus: latestDocument?.status,
        },
        { status: 409 },
      );
    }

    claimed = true;

    // 3. Retrieve PDF
    currentStep = "Reading PDF";

    const buffer = await readDocument(document.filePath);

    // 4. Extract raw text
    currentStep = "Extracting PDF text";

    const pdfStartTime = Date.now();

    const pdfResult = await extractPDFText(buffer);

    const pdfProcessingTime = Date.now() - pdfStartTime;

    console.log("PDF extraction time:", pdfProcessingTime);
    console.log("Page count:", pdfResult.pageCount);
    console.log("Text length:", pdfResult.text.length);

    // 5. Save raw text
    currentStep = "Saving raw text";

    await prisma.document.update({
      where: { id },
      data: {
        rawText: pdfResult.text,
        pageCount: pdfResult.pageCount,
        documentType: pdfResult.documentType,
      },
    });

    // 6. Detect scanned documents
    if (pdfResult.requiresOCR) {
      await prisma.document.update({
        where: { id },
        data: {
          status: "OCR_REQUIRED",
          errorMessage: "Document contains pages requiring OCR.",
        },
      });

      return NextResponse.json({
        success: false,
        requiresOCR: true,
        message: "Document requires OCR processing",
      });
    }

    // 7. Extract structured JSON using OpenAI
    currentStep = "OpenAI extraction";

    const llmStartTime = Date.now();

    const extractedData = await extractInsuranceData(pdfResult.text);

    const finalExtractedData = {
      ...extractedData,
      warnings: [
        ...new Set([...extractedData.warnings, ...pdfResult.warnings]),
      ],
    };

    // Validate required fields
    const validationResults = validateRequiredFields(finalExtractedData);
    const llmProcessingTime = Date.now() - llmStartTime;

    // 8. Save extracted JSON
    currentStep = "Saving extracted JSON";

    await prisma.document.update({
      where: { id },
      data: {
        extractedData: finalExtractedData,
        extractedAt: new Date(),
        extractionModel: process.env.OPENAI_MODEL,
        validationResults,
        status:
          !validationResults.isValid || finalExtractedData.warnings.length > 0
            ? "REQUIRES_REVIEW"
            : "EXTRACTED",
        errorMessage: null,
      },
    });

    // 9. Return result
    return NextResponse.json({
      success: true,
      message: "Document processed successfully",
      documentId: id,
      extractedData: finalExtractedData,
      validationResults,
      metrics: {
        pdfProcessingTime,
        llmProcessingTime,
        totalProcessingTime: Date.now() - startTime,
      },
    });
  } catch (error) {
    console.error("Processing failed at step:", currentStep, error);

    if (claimed) {
      await prisma.document
        .update({
          where: { id },
          data: {
            status: "FAILED",
            errorMessage: `Processing failed at: ${currentStep}`,
          },
        })
        .catch(console.error);
    }

    return NextResponse.json(
      {
        success: false,
        message: "Document processing failed",
        failedAt: currentStep,
      },
      { status: 500 },
    );
  }
}
