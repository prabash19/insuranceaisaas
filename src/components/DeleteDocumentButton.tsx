"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, AlertTriangle, Loader2, X } from "lucide-react";

interface Props {
  documentId: string;
  documentName: string;
  status: string;
}

export default function DeleteDocumentButton({
  documentId,
  documentName,
  status,
}: Props) {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canDelete = !["PROCESSING", "VERIFIED"].includes(status);

  async function handleDelete() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete document");
      }

      if (data.cleanupRequired) {
        window.alert(data.message);
      }

      setIsOpen(false);
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function closeDialog() {
    if (loading) return;

    setIsOpen(false);
    setError("");
  }

  return (
    <>
      {/* Delete button */}
      <button
        type="button"
        disabled={!canDelete}
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-40 dark:text-red-400"
      >
        <Trash2 size={17} />
        Delete Document
      </button>

      {/* Confirmation dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-400">
                <AlertTriangle size={25} />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={closeDialog}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X size={19} />
              </button>
            </div>

            {/* Content */}
            <div className="px-6 pb-6">
              <h2
                id="delete-dialog-title"
                className="text-lg font-semibold text-foreground"
              >
                Delete document?
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Are you sure you want to permanently delete this document?
              </p>

              <div className="mt-4 rounded-lg border border-border bg-muted/50 p-3">
                <p className="break-words text-sm font-medium">
                  {documentName}
                </p>
              </div>

              <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                <p>The following data will be removed:</p>

                <ul className="list-inside list-disc space-y-1">
                  <li>Original PDF file</li>
                  <li>Extracted raw text</li>
                  <li>AI-generated JSON</li>
                  <li>Document database record</li>
                </ul>
              </div>

              <p className="mt-4 text-xs font-medium text-red-600 dark:text-red-400">
                This action cannot be undone.
              </p>

              {error && (
                <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400">
                  {error}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 border-t border-border bg-muted/30 p-5">
              <button
                type="button"
                disabled={loading}
                onClick={closeDialog}
                className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleDelete}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete Document
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
