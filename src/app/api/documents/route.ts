import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { saveDocument, deleteDocument } from "@/lib/storage";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_FILES = 5;

export async function GET() {
  try {
    const documents = await prisma.document.findMany({
      include: {
        insurer: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(documents);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Failed to retrieve documents" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const insurerId = formData.get("insurerId");

    const files = formData
      .getAll("files")
      .filter((file): file is File => file instanceof File);

    if (typeof insurerId !== "string" || !insurerId) {
      return NextResponse.json(
        { message: "Insurer is required" },
        { status: 400 },
      );
    }

    if (files.length === 0 || files.length > MAX_FILES) {
      return NextResponse.json(
        { message: "Upload between 1 and 5 files" },
        { status: 400 },
      );
    }

    const insurer = await prisma.insurer.findUnique({
      where: { id: insurerId },
    });

    if (!insurer) {
      return NextResponse.json({ message: "Invalid insurer" }, { status: 400 });
    }

    const results = [];

    for (const file of files) {
      let storedFileName: string | undefined;

      try {
        if (file.size === 0 || file.size > MAX_FILE_SIZE) {
          throw new Error("File must be between 1 byte and 20 MB");
        }

        if (!file.name.toLowerCase().endsWith(".pdf")) {
          throw new Error("Only PDF files are allowed");
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        const signature = buffer.subarray(0, 5).toString();

        if (signature !== "%PDF-") {
          throw new Error("Invalid PDF signature");
        }

        const fileHash = createHash("sha256").update(buffer).digest("hex");

        const existingDocument = await prisma.document.findUnique({
          where: {
            insurerId_fileHash: {
              insurerId,
              fileHash,
            },
          },
        });

        if (existingDocument) {
          throw new Error("This document has already been uploaded");
        }

        const storedFile = await saveDocument(buffer);
        storedFileName = storedFile.fileName;

        const document = await prisma.document.create({
          data: {
            originalName: file.name,
            fileName: storedFile.fileName,
            filePath: storedFile.filePath,
            fileSize: file.size,
            fileHash,
            mimeType: "application/pdf",
            insurerId,
            status: "UPLOADED",
            documentType: "UNKNOWN",
          },
        });

        results.push({
          fileName: file.name,
          success: true,
          documentId: document.id,
        });
      } catch (error) {
        if (storedFileName) {
          await deleteDocument(storedFileName).catch(console.error);
        }

        results.push({
          fileName: file.name,
          success: false,
          message: error instanceof Error ? error.message : "Upload failed",
        });
      }
    }

    return NextResponse.json({
      results,
      uploaded: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Document upload failed" },
      { status: 500 },
    );
  }
}
