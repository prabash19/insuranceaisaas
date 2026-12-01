"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ScanText, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

interface Props {
  documentId: string;
  status: string;
}

export default function ProcessDocumentButton({ documentId, status }: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const canProcess = ["UPLOADED", "FAILED", "EXTRACTED"].includes(status);
  async function processDocument() {
    setLoading(true);
    setMessage("");
    setIsError(false);

    try {
      const response = await fetch(`/api/documents/${documentId}/process`, {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setIsError(true);
        setMessage(data.message || "Processing failed");
        return;
      }

      setMessage("Document processed successfully.");
    } catch {
      setIsError(true);
      setMessage("Unable to process the document.");
    } finally {
      setLoading(false);
      router.refresh();
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={loading || !canProcess}
        onClick={processDocument}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-blue-700 disabled:opacity-50"
      >
        {loading || status === "PROCESSING" ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Processing document...
          </>
        ) : (
          <>
            <ScanText size={18} />

            {status === "FAILED"
              ? "Retry Processing"
              : status === "EXTRACTED"
                ? "Reprocess Document"
                : status === "OCR_REQUIRED"
                  ? "OCR Required"
                  : "Process Document"}
          </>
        )}
      </button>

      {message && (
        <div
          className={`flex items-center gap-2 rounded-lg border p-3 text-sm ${
            isError
              ? "border-red-500/20 bg-red-500/10 text-red-700 dark:text-red-400"
              : "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
          }`}
        >
          {isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}

          {message}
        </div>
      )}
    </div>
  );
}
