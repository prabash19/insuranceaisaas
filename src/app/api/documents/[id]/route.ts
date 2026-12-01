import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { deleteDocument } from "@/lib/storage";

export const runtime = "nodejs";

export async function DELETE(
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

    // Prevent deletion while processing
    if (document.status === "PROCESSING") {
      return NextResponse.json(
        {
          message: "Cannot delete a document while processing",
        },
        { status: 409 },
      );
    }

    // Prevent deletion of verified documents
    if (document.status === "VERIFIED") {
      return NextResponse.json(
        {
          message: "Cannot delete a verified document",
        },
        { status: 409 },
      );
    }

    // Delete database record with an atomic status check
    const deleted = await prisma.document.deleteMany({
      where: {
        id,
        status: {
          notIn: ["PROCESSING", "VERIFIED"],
        },
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json(
        { message: "Document cannot be deleted in its current state" },
        { status: 409 },
      );
    }

    // Delete original PDF from local storage
    try {
      await deleteDocument(document.filePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        console.error("PDF deletion failed:", error);

        return NextResponse.json({
          success: true,
          message: "Database record deleted, but PDF cleanup failed",
          cleanupRequired: true,
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    console.error("Document deletion failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete document",
      },
      { status: 500 },
    );
  }
}
