import "server-only";

import { PDFParse } from "pdf-parse";
import { createOCRService } from "./ocr";

export interface ExtractedPage {
  pageNumber: number;
  text: string;
  requiresOCR: boolean;

  extractionMethod: "DIGITAL" | "OCR";

  ocrConfidence: number | null;

  warnings: string[];
}

export interface PDFExtractionResult {
  text: string;
  pageCount: number;
  pages: ExtractedPage[];
  requiresOCR: boolean;
  documentType: "DIGITAL" | "SCANNED" | "MIXED";

  ocrUsed: boolean;
  ocrPageCount: number;
  averageOCRConfidence: number | null;

  warnings: string[];
}

export async function extractPDFText(
  buffer: Buffer,
): Promise<PDFExtractionResult> {
  const parser = new PDFParse({
    data: new Uint8Array(buffer),
  });

  const ocrEnabled = "true";

  const minTextLength = 50;

  const minConfidence = 80;

  const imageWidth = 2480;

  let ocrService: Awaited<ReturnType<typeof createOCRService>> | undefined;

  try {
    // STEP 1: Extract available digital text
    const result = await parser.getText();

    if (result.pages.length === 0) {
      throw new Error("PDF does not contain any pages");
    }

    const pages: ExtractedPage[] = [];

    let scannedPageCount = 0;
    let ocrPageCount = 0;

    // STEP 2: Process each page individually
    for (const page of result.pages) {
      const digitalText = page.text.trim();

      const isScanned = digitalText.replace(/\s/g, "").length < minTextLength;

      console.log(
        `Processing page ${page.num}:`,
        isScanned ? "Scanned candidate" : "Digital",
      );

      // Digital page: no OCR required
      if (!isScanned) {
        pages.push({
          pageNumber: page.num,
          text: digitalText,
          requiresOCR: false,
          extractionMethod: "DIGITAL",
          ocrConfidence: null,
          warnings: [],
        });

        continue;
      }

      scannedPageCount++;

      // OCR disabled
      if (!ocrEnabled) {
        pages.push({
          pageNumber: page.num,
          text: digitalText,
          requiresOCR: true,
          extractionMethod: "DIGITAL",
          ocrConfidence: null,
          warnings: ["Insufficient digital text. OCR required."],
        });

        continue;
      }

      // STEP 3: Initialise OCR worker only when needed
      if (!ocrService) {
        console.log("Initialising OCR worker");

        ocrService = await createOCRService();
      }

      // STEP 4: Render PDF page as an image
      const screenshot = await parser.getScreenshot({
        partial: [page.num],
        desiredWidth: imageWidth,
        imageBuffer: true,
        imageDataUrl: false,
      });

      const image = screenshot.pages[0];

      if (!image?.data?.length) {
        throw new Error(`Unable to render page ${page.num}`);
      }

      const imageBuffer = Buffer.from(image.data);

      // STEP 5: Perform OCR
      const ocrResult = await ocrService.recognizeImage(imageBuffer);

      ocrPageCount++;

      const warnings: string[] = [];

      if (ocrResult.confidence < minConfidence) {
        warnings.push(
          `Low OCR confidence on page ${page.num}: ` +
            `${ocrResult.confidence.toFixed(2)}%`,
        );
      }

      const insufficientText =
        ocrResult.text.replace(/\s/g, "").length < minTextLength;

      if (insufficientText) {
        warnings.push(`Insufficient text extracted from page ${page.num}`);
      }

      pages.push({
        pageNumber: page.num,

        text: ocrResult.text || digitalText,

        requiresOCR: insufficientText,

        extractionMethod: "OCR",

        ocrConfidence: ocrResult.confidence,

        warnings,
      });
    }

    // STEP 6: Determine document type
    let documentType: "DIGITAL" | "SCANNED" | "MIXED";

    if (scannedPageCount === 0) {
      documentType = "DIGITAL";
    } else if (scannedPageCount === result.pages.length) {
      documentType = "SCANNED";
    } else {
      documentType = "MIXED";
    }

    // STEP 7: Calculate OCR confidence metrics
    const confidenceScores = pages
      .map((page) => page.ocrConfidence)
      .filter((value): value is number => value !== null);

    const averageOCRConfidence =
      confidenceScores.length > 0
        ? confidenceScores.reduce((sum, value) => sum + value, 0) /
          confidenceScores.length
        : null;

    // STEP 8: Combine text while preserving page numbers
    const combinedText = pages
      .map((page) => `--- PAGE ${page.pageNumber} ---\n${page.text}`)
      .join("\n\n");

    return {
      text: combinedText,

      pageCount: result.total,

      pages,

      requiresOCR: pages.some((page) => page.requiresOCR),

      documentType,

      ocrUsed: ocrPageCount > 0,

      ocrPageCount,

      averageOCRConfidence,

      warnings: pages.flatMap((page) => page.warnings),
    };
  } finally {
    try {
      if (ocrService) {
        await ocrService.terminate();
      }
    } finally {
      await parser.destroy();
    }
  }
}
