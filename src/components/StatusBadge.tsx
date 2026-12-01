const statusStyles: Record<
  string,
  { container: string; dot: string; label: string }
> = {
  UPLOADED: {
    container:
      "bg-blue-500/10 text-blue-700 dark:text-blue-400 ring-blue-500/20",
    dot: "bg-blue-500",
    label: "Uploaded",
  },

  PROCESSING: {
    container:
      "bg-purple-500/10 text-purple-700 dark:text-purple-400 ring-purple-500/20",
    dot: "bg-purple-500",
    label: "Processing",
  },

  EXTRACTED: {
    container:
      "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 ring-cyan-500/20",
    dot: "bg-cyan-500",
    label: "Extracted",
  },

  REQUIRES_REVIEW: {
    container:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 ring-amber-500/20",
    dot: "bg-amber-500",
    label: "Requires review",
  },

  VERIFIED: {
    container:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-500/20",
    dot: "bg-emerald-500",
    label: "Verified",
  },

  FAILED: {
    container: "bg-red-500/10 text-red-700 dark:text-red-400 ring-red-500/20",
    dot: "bg-red-500",
    label: "Failed",
  },
  OCR_REQUIRED: {
    container:
      "bg-orange-500/10 text-orange-700 dark:text-orange-400 ring-orange-500/20",
    dot: "bg-orange-500",
    label: "OCR required",
  },
};

export default function StatusBadge({ status }: { status: string }) {
  const style = statusStyles[status] ?? {
    container: "bg-muted text-muted-foreground ring-border",
    dot: "bg-slate-500",
    label: status,
  };

  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style.container}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />

      {style.label}
    </span>
  );
}
