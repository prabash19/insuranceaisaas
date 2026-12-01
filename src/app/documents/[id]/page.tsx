import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import ProcessDocumentButton from "@/components/ProcessDocumentButton";
import ExtractedInformation from "@/components/ExtractedInformation";
import DeleteDocumentButton from "@/components/DeleteDocumentButton";
import {
  ArrowLeft,
  FileText,
  ExternalLink,
  Info,
  ScanText,
  Clock3,
  ShieldCheck,
  AlertCircle,
  LockKeyhole,
} from "lucide-react";
import EditExtractedInformation from "@/components/EditExtractedInformation";
import { renewalSchema } from "@/lib/extraction/schema";
export const dynamic = "force-dynamic";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const document = await prisma.document.findUnique({
    where: { id },
    include: {
      insurer: true,
    },
  });
  console.log("Requested document ID:", id);

  if (!document) {
    notFound();
  }
  const extractedResult = renewalSchema.safeParse(document.extractedData);

  const isVerified = document.status === "VERIFIED";

  const canEdit =
    extractedResult.success &&
    ["EXTRACTED", "REQUIRES_REVIEW"].includes(document.status);
  const details = [
    {
      label: "Original file name",
      value: document.originalName,
    },
    {
      label: "Insurer",
      value: document.insurer.name,
    },
    {
      label: "Document type",
      value: document.documentType,
    },
    {
      label: "File size",
      value: `${(document.fileSize / 1024 / 1024).toFixed(2)} MB`,
    },
    {
      label: "Uploaded",
      value: document.createdAt.toLocaleString("en-NZ", {
        timeZone: "Pacific/Auckland",
      }),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <ArrowLeft size={16} />
        Back to dashboard
      </Link>

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            Document management
          </p>

          <h1 className="break-words text-2xl font-semibold tracking-tight text-foreground">
            {document.originalName}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            View, analyse and verify the insurance renewal schedule.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={document.status} />

          <DeleteDocumentButton
            documentId={document.id}
            documentName={document.originalName}
            status={document.status}
          />
        </div>
      </div>
      {/* Main content */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        {/* PDF viewer */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-border p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <FileText size={21} strokeWidth={1.8} />
              </div>

              <div>
                <h2 className="font-semibold text-foreground">
                  Original Document
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  Uploaded renewal schedule
                </p>
              </div>
            </div>

            <a
              href={`/api/documents/${id}/file`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-muted"
            >
              Open PDF
              <ExternalLink size={14} />
            </a>
          </div>

          <div className="bg-muted/50 p-2">
            <iframe
              title="Original renewal schedule"
              src={`/api/documents/${id}/file`}
              className="h-[750px] w-full rounded-lg border border-border bg-muted"
            />
          </div>
        </div>

        {/* Right panel */}
        <div className="min-w-0 space-y-6">
          {/* Document information */}
          <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="flex items-center gap-3 border-b border-border p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Info size={21} strokeWidth={1.8} />
              </div>

              <div>
                <h2 className="font-semibold text-foreground">
                  Document Information
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  General details about the uploaded document
                </p>
              </div>
            </div>

            <div className="divide-y divide-border px-5">
              {details.map((detail) => (
                <div
                  key={detail.label}
                  className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[140px_minmax(0,1fr)]"
                >
                  <p className="text-sm text-muted-foreground">
                    {detail.label}
                  </p>

                  <p className="break-words text-sm font-medium text-foreground">
                    {detail.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Extracted information */}

          <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {/* Section header */}
            <div className="flex items-center gap-3 border-b border-border p-5">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  isVerified
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-purple-500/10 text-purple-600 dark:text-purple-400"
                }`}
              >
                {isVerified ? (
                  <ShieldCheck size={21} />
                ) : (
                  <ScanText size={21} />
                )}
              </div>

              <div>
                <h2 className="font-semibold text-foreground">
                  {isVerified
                    ? "Verified Information"
                    : "Extracted Information"}
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  {isVerified
                    ? "Information reviewed and confirmed by the broker"
                    : "Review and correct the extracted information"}
                </p>
              </div>
            </div>

            <div className="space-y-5 p-5">
              {/* Verified document */}
              {isVerified ? (
                <>
                  <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                    <ShieldCheck
                      size={23}
                      className="shrink-0 text-emerald-600 dark:text-emerald-400"
                    />

                    <div>
                      <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                        Document verified
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Verified on{" "}
                        {document.verifiedAt?.toLocaleString("en-NZ", {
                          timeZone: "Pacific/Auckland",
                        })}
                      </p>
                    </div>
                  </div>

                  <ExtractedInformation
                    data={document.verifiedData}
                    isVerified={true}
                  />

                  <details className="rounded-xl border border-border p-4">
                    <summary className="cursor-pointer text-sm font-medium">
                      View Original AI Extraction
                    </summary>

                    <div className="mt-5">
                      <ExtractedInformation data={document.extractedData} />
                    </div>
                  </details>
                </>
              ) : canEdit && extractedResult.success ? (
                /* Editable document */
                <EditExtractedInformation
                  key={document.updatedAt.toISOString()}
                  documentId={document.id}
                  data={extractedResult.data}
                  updatedAt={document.updatedAt.toISOString()}
                />
              ) : (
                /* Unprocessed document */
                <div className="rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center">
                  <ScanText
                    size={32}
                    className="mx-auto mb-4 text-muted-foreground"
                  />

                  <h3 className="text-sm font-semibold">
                    {document.status === "OCR_REQUIRED"
                      ? "OCR processing required"
                      : "Awaiting document extraction"}
                  </h3>

                  <p className="mt-2 text-xs text-muted-foreground">
                    Process the document to retrieve structured insurance
                    information.
                  </p>
                </div>
              )}

              {document.errorMessage && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-600 dark:text-red-400">
                  {document.errorMessage}
                </div>
              )}

              {/* Hide processing after verification */}
              {!isVerified && (
                <ProcessDocumentButton
                  documentId={document.id}
                  status={document.status}
                />
              )}

              {document.extractedAt && (
                <div className="border-t border-border pt-4 text-xs text-muted-foreground">
                  <p>Extraction model: {document.extractionModel}</p>

                  <p className="mt-1">
                    Extracted:{" "}
                    {document.extractedAt.toLocaleString("en-NZ", {
                      timeZone: "Pacific/Auckland",
                    })}
                  </p>
                </div>
              )}
            </div>
          </section>

          {document.rawText && (
            <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <details>
                <summary className="cursor-pointer p-5 font-semibold">
                  Raw Extracted Text
                </summary>

                <div className="border-t border-border p-5">
                  <p className="mb-4 text-xs text-muted-foreground">
                    {document.pageCount} pages ·{" "}
                    {document.rawText.length.toLocaleString()} characters
                  </p>

                  <pre className="max-h-[500px] overflow-auto whitespace-pre-wrap break-words rounded-xl bg-muted p-4 text-xs leading-relaxed text-foreground">
                    {document.rawText}
                  </pre>
                </div>
              </details>
            </section>
          )}

          {/* Validation results */}
          {/* Verification Status */}
          <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="flex items-center gap-3 border-b border-border p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h2 className="font-semibold">Verification Status</h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  Document review and verification
                </p>
              </div>
            </div>

            <div className="space-y-4 p-5">
              {isVerified ? (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck size={20} />

                    <p className="text-sm font-semibold">Manually verified</p>
                  </div>

                  <p className="mt-2 text-xs text-muted-foreground">
                    The corrected information has been saved. Automated
                    validation is not yet implemented.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                    <AlertCircle size={20} />

                    <p className="text-sm font-semibold">
                      Verification required
                    </p>
                  </div>

                  <p className="mt-2 text-xs text-muted-foreground">
                    Review and correct the extracted information before
                    verifying this document.
                  </p>
                </div>
              )}

              <button
                disabled
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-muted px-4 py-3 text-sm font-medium text-muted-foreground opacity-60"
              >
                <LockKeyhole size={16} />
                Approve Renewal
              </button>

              <p className="text-center text-xs text-muted-foreground">
                Renewal approval will be enabled after implementing the complete
                validation and approval workflow.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
