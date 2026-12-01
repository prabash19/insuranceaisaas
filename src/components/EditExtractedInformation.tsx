"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  Pencil,
  Save,
  RotateCcw,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Plus,
  Trash2,
  X,
} from "lucide-react";

import type { RenewalData } from "@/lib/extraction/schema";

interface Props {
  documentId: string;
  data: RenewalData;
  updatedAt: string;
}

const textFields = [
  { key: "insurer", label: "Insurer" },
  { key: "policyNumber", label: "Policy number" },
  { key: "insuredName", label: "Insured name" },
  { key: "insuredAddress", label: "Insured address" },
  { key: "policyType", label: "Policy type" },
  { key: "currency", label: "Currency" },
] as const;

const dateFields = [
  { key: "inceptionDate", label: "Inception date" },
  { key: "expiryDate", label: "Expiry date" },
  { key: "renewalDate", label: "Renewal date" },
] as const;

const financialFields = [
  { key: "basePremium", label: "Base premium" },
  { key: "tax", label: "Tax" },
  { key: "fees", label: "Fees" },
  { key: "totalPremium", label: "Total premium" },
  { key: "previousPremium", label: "Previous premium" },
  { key: "sumInsured", label: "Sum insured" },
  { key: "excess", label: "Excess" },
] as const;

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50";

export default function EditExtractedInformation({
  documentId,
  data,
  updatedAt,
}: Props) {
  const router = useRouter();

  const [formData, setFormData] = useState<RenewalData>(structuredClone(data));

  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");

  function updateField<K extends keyof RenewalData>(
    field: K,
    value: RenewalData[K],
  ) {
    setConfirmed(false);

    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function updateCoverage<K extends keyof RenewalData["coverages"][number]>(
    index: number,
    field: K,
    value: RenewalData["coverages"][number][K],
  ) {
    setConfirmed(false);

    setFormData((previous) => ({
      ...previous,
      coverages: previous.coverages.map((coverage, i) =>
        i === index ? { ...coverage, [field]: value } : coverage,
      ),
    }));
  }

  function addCoverage() {
    updateField("coverages", [
      ...formData.coverages,
      {
        name: "",
        description: null,
        sumInsured: null,
        excess: null,
      },
    ]);
  }

  function removeCoverage(index: number) {
    updateField(
      "coverages",
      formData.coverages.filter((_, i) => i !== index),
    );
  }

  function resetForm() {
    setFormData(structuredClone(data));
    setConfirmed(false);
    setError("");
  }

  async function handleSave() {
    if (!confirmed || loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/documents/${documentId}/verify`, {
        method: "PATCH",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          verifiedData: formData,
          confirmed,
          updatedAt,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Verification failed");
      }

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to verify document",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Editing notice */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
        <Pencil
          size={19}
          className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400"
        />

        <div>
          <p className="text-sm font-semibold">
            Review and edit extracted information
          </p>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Compare each field against the original PDF and correct any
            inaccurate information.
          </p>
        </div>
      </div>

      <fieldset disabled={loading} className="space-y-6">
        {/* Policy information */}
        <section className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Policy Information
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {textFields.map(({ key, label }) => {
              const changed = formData[key] !== data[key];

              return (
                <div key={key} className="space-y-2">
                  <label htmlFor={key} className="text-sm font-medium">
                    {label}
                  </label>

                  <input
                    id={key}
                    type="text"
                    value={formData[key] ?? ""}
                    onChange={(e) => updateField(key, e.target.value || null)}
                    placeholder="Not found"
                    className={`${inputClass} ${
                      changed ? "border-blue-500" : ""
                    }`}
                  />

                  {changed && (
                    <p className="text-xs text-blue-600 dark:text-blue-400">
                      Original: {data[key] ?? "Not found"}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Policy dates */}
        <section className="space-y-4 border-t border-border pt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Policy Period
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {dateFields.map(({ key, label }) => {
              const changed = formData[key] !== data[key];

              return (
                <div key={key} className="space-y-2">
                  <label htmlFor={key} className="text-sm font-medium">
                    {label}
                  </label>

                  <input
                    id={key}
                    type="date"
                    value={formData[key] ?? ""}
                    onChange={(e) => updateField(key, e.target.value || null)}
                    className={`${inputClass} ${
                      changed ? "border-blue-500" : ""
                    }`}
                  />

                  {changed && (
                    <p className="text-xs text-blue-600 dark:text-blue-400">
                      Original: {data[key] ?? "Not found"}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Financial information */}
        <section className="space-y-4 border-t border-border pt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Financial Information
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {financialFields.map(({ key, label }) => {
              const changed = formData[key] !== data[key];

              return (
                <div key={key} className="space-y-2">
                  <label htmlFor={key} className="text-sm font-medium">
                    {label}
                  </label>

                  <div className="relative">
                    <input
                      id={key}
                      type="number"
                      step="any"
                      value={formData[key] ?? ""}
                      onChange={(e) =>
                        updateField(
                          key,
                          e.target.value === "" ? null : e.target.valueAsNumber,
                        )
                      }
                      placeholder="Not found"
                      className={`${inputClass} ${
                        changed ? "border-blue-500" : ""
                      }`}
                    />
                  </div>

                  {changed && (
                    <p className="text-xs text-blue-600 dark:text-blue-400">
                      Original: {data[key] ?? "Not found"}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Insurance coverages */}
        <section className="space-y-4 border-t border-border pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Insurance Coverages
            </h3>

            <button
              type="button"
              onClick={addCoverage}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted"
            >
              <Plus size={15} />
              Add Coverage
            </button>
          </div>

          {formData.coverages.map((coverage, index) => (
            <div
              key={index}
              className="space-y-4 rounded-xl border border-border bg-muted/20 p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Coverage {index + 1}</p>

                <button
                  type="button"
                  onClick={() => removeCoverage(index)}
                  aria-label={`Remove coverage ${index + 1}`}
                  className="rounded-lg p-2 text-red-600 hover:bg-red-500/10 dark:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-muted-foreground">
                  Coverage name
                </label>

                <input
                  type="text"
                  value={coverage.name}
                  onChange={(e) =>
                    updateCoverage(index, "name", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs text-muted-foreground">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={coverage.description ?? ""}
                  onChange={(e) =>
                    updateCoverage(index, "description", e.target.value || null)
                  }
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">
                    Sum insured
                  </label>

                  <input
                    type="number"
                    step="any"
                    value={coverage.sumInsured ?? ""}
                    onChange={(e) =>
                      updateCoverage(
                        index,
                        "sumInsured",
                        e.target.value === "" ? null : e.target.valueAsNumber,
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">
                    Excess
                  </label>

                  <input
                    type="number"
                    step="any"
                    value={coverage.excess ?? ""}
                    onChange={(e) =>
                      updateCoverage(
                        index,
                        "excess",
                        e.target.value === "" ? null : e.target.valueAsNumber,
                      )
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          ))}

          {formData.coverages.length === 0 && (
            <p className="rounded-lg bg-muted p-4 text-center text-sm text-muted-foreground">
              No coverages available.
            </p>
          )}
        </section>

        {/* Exclusions */}
        <section className="space-y-4 border-t border-border pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Exclusions
            </h3>

            <button
              type="button"
              onClick={() =>
                updateField("exclusions", [...formData.exclusions, ""])
              }
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted"
            >
              <Plus size={15} />
              Add Exclusion
            </button>
          </div>

          {formData.exclusions.map((exclusion, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="text"
                value={exclusion}
                onChange={(e) =>
                  updateField(
                    "exclusions",
                    formData.exclusions.map((value, i) =>
                      i === index ? e.target.value : value,
                    ),
                  )
                }
                className={inputClass}
              />

              <button
                type="button"
                aria-label={`Remove exclusion ${index + 1}`}
                onClick={() =>
                  updateField(
                    "exclusions",
                    formData.exclusions.filter((_, i) => i !== index),
                  )
                }
                className="rounded-lg p-2 text-red-600 hover:bg-red-500/10 dark:text-red-400"
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </section>
      </fieldset>

      {/* Original AI evidence */}
      <details className="rounded-xl border border-border p-4">
        <summary className="cursor-pointer text-sm font-medium">
          Original AI Source Evidence
        </summary>

        <p className="mt-3 text-xs text-muted-foreground">
          This evidence was returned by the AI and may not support manually
          corrected values.
        </p>

        <div className="mt-4 space-y-3">
          {data.evidence.map((evidence, index) => (
            <div key={index} className="rounded-lg bg-muted p-3">
              <div className="flex justify-between gap-2">
                <span className="text-xs font-medium">{evidence.field}</span>

                <span className="text-xs text-muted-foreground">
                  Page {evidence.pageNumber}
                </span>
              </div>

              <p className="mt-2 whitespace-pre-wrap text-xs text-muted-foreground">
                {evidence.sourceText}
              </p>
            </div>
          ))}
        </div>
      </details>

      {/* Extraction warnings */}
      {data.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
            Original extraction warnings
          </p>

          {data.warnings.map((warning, index) => (
            <p key={index} className="mt-2 text-xs text-muted-foreground">
              • {warning}
            </p>
          ))}
        </div>
      )}

      {/* Verification confirmation */}
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck
            size={20}
            className="text-emerald-600 dark:text-emerald-400"
          />

          <h3 className="text-sm font-semibold">Verify Document</h3>
        </div>

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={confirmed}
            disabled={loading}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-1 h-4 w-4 accent-emerald-600"
          />

          <span className="text-sm leading-relaxed text-muted-foreground">
            I have compared the information against the original PDF, reviewed
            all relevant fields, and confirm that the corrected information is
            accurate.
          </span>
        </label>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <button
          type="button"
          disabled={loading}
          onClick={resetForm}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-medium hover:bg-muted disabled:opacity-50"
        >
          <RotateCcw size={16} />
          Reset Changes
        </button>

        <button
          type="button"
          disabled={loading || !confirmed}
          onClick={handleSave}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-40"
        >
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={17} />
              Save & Verify
            </>
          )}
        </button>
      </div>
    </div>
  );
}
