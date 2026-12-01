-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "verifiedAt" TIMESTAMP(3),
ADD COLUMN     "verifiedData" JSONB;
