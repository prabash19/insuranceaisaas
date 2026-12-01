-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "validationResults" JSONB,
ADD COLUMN     "verifiedValidationResults" JSONB;
