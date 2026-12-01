import { ScanText, AlertTriangle, FileText } from "lucide-react";

import { renewalSchema } from "@/lib/extraction/schema";

interface Props {
  data: unknown;
  isVerified?: boolean;
}

export default function ExtractedInformation({
  data,
  isVerified = false,
}: Props) {
  const result = renewalSchema.safeParse(data);

  if (!result.success) {
    return (
      <div className="rounded-xl border border-border bg-muted/30 p-8 text-center">
        <ScanText size={32} className="mx-auto mb-4 text-muted-foreground" />

        <p className="text-sm font-medium">No valid extracted information</p>

        <p className="mt-2 text-xs text-muted-foreground">
          Process the document to extract its information.
        </p>
      </div>
    );
  }

  const renewal = result.data;

  function formatMoney(value: number | null) {
    if (value === null) {
      return "Not found";
    }

    return (
      new Intl.NumberFormat("en-NZ", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value) + (renewal.currency ? ` ${renewal.currency}` : "")
    );
  }

  const sections = [
    {
      title: "Policy Information",

      fields: [
        ["Insurer", renewal.insurer],
        ["Policy number", renewal.policyNumber],
        ["Insured name", renewal.insuredName],
        ["Insured address", renewal.insuredAddress],
        ["Policy type", renewal.policyType],
      ],
    },

    {
      title: "Policy Period",

      fields: [
        ["Inception date", renewal.inceptionDate],
        ["Expiry date", renewal.expiryDate],
        ["Renewal date", renewal.renewalDate],
      ],
    },

    {
      title: "Financial Information",

      fields: [
        ["Currency", renewal.currency],
        ["Base premium", formatMoney(renewal.basePremium)],
        ["Tax", formatMoney(renewal.tax)],
        ["Fees", formatMoney(renewal.fees)],
        ["Total premium", formatMoney(renewal.totalPremium)],
        ["Previous premium", formatMoney(renewal.previousPremium)],
        ["Sum insured", formatMoney(renewal.sumInsured)],
        ["Excess", formatMoney(renewal.excess)],
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {isVerified ? (
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-700 dark:text-emerald-400">
          Information manually verified by the broker.
        </div>
      ) : (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-700 dark:text-amber-400">
          AI-extracted information. Not yet verified.
        </div>
      )}
      {sections.map((section) => (
        <div key={section.title}>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {section.title}
          </h3>

          <div className="overflow-hidden rounded-xl border border-border">
            {section.fields.map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-2 gap-4 border-b border-border px-4 py-3 last:border-b-0"
              >
                <p className="text-sm text-muted-foreground">{label}</p>

                <p
                  className={`wrap-break-words text-sm font-medium ${
                    value === null || value === "Not found"
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-foreground"
                  }`}
                >
                  {value ?? "Not found"}
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}

      {renewal.coverages.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold">Coverages</h3>

          <div className="space-y-3">
            {renewal.coverages.map((coverage, index) => (
              <div
                key={index}
                className="rounded-xl border border-border bg-muted/30 p-4"
              >
                <p className="font-medium">{coverage.name}</p>

                <p className="mt-2 text-sm text-muted-foreground">
                  {coverage.description}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Sum insured</p>
                    <p className="mt-1 text-sm font-medium">
                      {formatMoney(coverage.sumInsured)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Excess</p>
                    <p className="mt-1 text-sm font-medium">
                      {formatMoney(coverage.excess)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {renewal.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <div className="mb-3 flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <AlertTriangle size={18} />
            <h3 className="text-sm font-semibold">Extraction warnings</h3>
          </div>

          {renewal.warnings.map((warning, index) => (
            <p key={index} className="mt-2 text-sm text-muted-foreground">
              • {warning}
            </p>
          ))}
        </div>
      )}

      <details className="rounded-xl border border-border p-4">
        <summary className="cursor-pointer text-sm font-medium">
          Source evidence ({renewal.evidence.length})
        </summary>

        <div className="mt-4 space-y-3">
          {renewal.evidence.map((evidence, index) => (
            <div key={index} className="rounded-lg bg-muted p-3">
              <div className="flex items-center gap-2">
                <FileText size={14} className="text-muted-foreground" />

                <span className="text-xs font-semibold">{evidence.field}</span>

                <span className="ml-auto text-xs text-muted-foreground">
                  Page {evidence.pageNumber}
                </span>
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                {evidence.sourceText}
              </p>
            </div>
          ))}
        </div>
      </details>

      <details className="rounded-xl border border-border p-4">
        <summary className="cursor-pointer text-sm font-medium">
          View raw JSON
        </summary>

        <pre className="mt-4 max-h-96 overflow-auto rounded-lg bg-muted p-4 text-xs text-foreground">
          {JSON.stringify(renewal, null, 2)}
        </pre>
      </details>
    </div>
  );
}
