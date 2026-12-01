"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

interface Insurer {
  id: string;
  name: string;
}

interface UploadResult {
  fileName: string;
  success: boolean;
  message?: string;
  documentId?: string;
}

export default function UploadForm({ insurers }: { insurers: Insurer[] }) {
  const router = useRouter();

  const [insurerId, setInsurerId] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<UploadResult[]>([]);

  function addFiles(selectedFiles: File[]) {
    setError("");

    if (
      selectedFiles.some(
        (file) =>
          !file.name.toLowerCase().endsWith(".pdf") ||
          file.size > 20 * 1024 * 1024 ||
          file.size === 0,
      )
    ) {
      setError("Select valid PDF files under 20 MB.");
      return;
    }

    const combined = [...files, ...selectedFiles];

    if (combined.length > 5) {
      setError("You can upload a maximum of 5 files.");
      return;
    }

    setFiles(combined);
  }

  async function handleUpload() {
    if (!insurerId || files.length === 0) {
      setError("Select an insurer and at least one PDF.");
      return;
    }

    setLoading(true);
    setError("");
    setResults([]);

    try {
      const formData = new FormData();

      formData.append("insurerId", insurerId);

      files.forEach((file) => {
        formData.append("files", file);
      });

      const response = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Upload failed");
      }

      setResults(data.results);

      setFiles(files.filter((_, index) => !data.results[index]?.success));

      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold">Document upload</h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Select the insurer and upload the corresponding renewal schedules.
        </p>
      </div>

      <div className="h-px bg-border" />

      {/* Insurer selection */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Insurance provider</label>

        <select
          value={insurerId}
          disabled={loading}
          onChange={(e) => setInsurerId(e.target.value)}
          className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="">Select an insurance provider</option>

          {insurers.map((insurer) => (
            <option key={insurer.id} value={insurer.id}>
              {insurer.name}
            </option>
          ))}
        </select>
      </div>

      {/* Drop zone */}
      <label
        className="group flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-border bg-muted/30 px-8 py-12 text-center transition-colors hover:border-blue-500/60 hover:bg-blue-500/5"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();

          if (!loading) {
            addFiles(Array.from(e.dataTransfer.files));
          }
        }}
      >
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
          <UploadCloud size={30} strokeWidth={1.7} />
        </div>

        <p className="font-semibold">Drag and drop your documents</p>

        <p className="mt-2 text-sm text-muted-foreground">
          or{" "}
          <span className="font-medium text-blue-600 dark:text-blue-400">
            browse files
          </span>{" "}
          from your computer
        </p>

        <p className="mt-4 text-xs text-muted-foreground">
          PDF files only · Up to 20 MB each · Maximum 5 files
        </p>

        <input
          type="file"
          accept=".pdf,application/pdf"
          multiple
          disabled={loading}
          className="hidden"
          onChange={(e) => {
            addFiles(Array.from(e.target.files || []));
            e.target.value = "";
          }}
        />
      </label>

      {/* Selected documents */}
      {files.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium">
            Selected documents ({files.length})
          </p>

          {files.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center gap-3 rounded-xl border border-border bg-background p-4"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <FileText size={21} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>

              <button
                disabled={loading}
                aria-label={`Remove ${file.name}`}
                onClick={() => setFiles(files.filter((_, i) => i !== index))}
                className="rounded-lg p-2 text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-400">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* Upload results */}
      {results.map((result, index) => (
        <div
          key={`${result.fileName}-${index}`}
          className={`flex items-center gap-3 rounded-lg border p-4 ${
            result.success
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "border-red-500/20 bg-red-500/10 text-red-700 dark:text-red-400"
          }`}
        >
          {result.success ? (
            <CheckCircle size={20} />
          ) : (
            <AlertCircle size={20} />
          )}

          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{result.fileName}</p>

            <p className="mt-1 text-xs">
              {result.success ? "Uploaded successfully" : result.message}
            </p>
          </div>
        </div>
      ))}

      <div className="border-t border-border pt-5">
        <button
          disabled={loading || files.length === 0 || !insurerId}
          onClick={handleUpload}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-blue-700 disabled:opacity-40"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Uploading documents...
            </>
          ) : (
            <>
              <UploadCloud size={18} />
              Upload {files.length} document(s)
            </>
          )}
        </button>
      </div>
    </div>
  );
}
