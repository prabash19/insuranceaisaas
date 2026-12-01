-- AlterEnum
ALTER TYPE "DocumentStatus" ADD VALUE 'OCR_REQUIRED';

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "extractedAt" TIMESTAMP(3),
ADD COLUMN     "extractedData" JSONB,
ADD COLUMN     "extractionModel" TEXT,
ADD COLUMN     "pageCount" INTEGER,
ADD COLUMN     "rawText" TEXT;
