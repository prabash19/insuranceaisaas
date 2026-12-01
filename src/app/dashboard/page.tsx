import { prisma } from "@/lib/prisma";
import Link from "next/link";

import {
  Files,
  Clock3,
  AlertCircle,
  ShieldCheck,
  Plus,
  FileText,
  ArrowUpRight,
  Inbox,
} from "lucide-react";

import StatusBadge from "@/components/StatusBadge";
import StatCard from "@/components/StatCard";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [total, uploaded, review, verified, documents] = await Promise.all([
    prisma.document.count(),

    prisma.document.count({
      where: { status: "UPLOADED" },
    }),

    prisma.document.count({
      where: { status: "REQUIRES_REVIEW" },
    }),

    prisma.document.count({
      where: { status: "VERIFIED" },
    }),

    prisma.document.findMany({
      include: { insurer: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  const stats = [
    {
      title: "Total documents",
      value: total,
      description: "All uploaded renewal schedules",
      icon: Files,
      iconStyle: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      title: "Awaiting processing",
      value: uploaded,
      description: "Pending document extraction",
      icon: Clock3,
      iconStyle: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    },
    {
      title: "Requires review",
      value: review,
      description: "Documents requiring attention",
      icon: AlertCircle,
      iconStyle: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      title: "Verified documents",
      value: verified,
      description: "Successfully verified schedules",
      icon: ShieldCheck,
      iconStyle: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            Renewal management
          </p>

          <h1 className="text-3xl font-semibold tracking-tight">Overview</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage, process and verify insurance renewal schedules.
          </p>
        </div>

        <Link
          href="/upload"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-lg shadow-blue-600/15 hover:bg-blue-700"
        >
          <Plus size={18} />
          Upload Documents
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Document table */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border p-6">
          <div>
            <h2 className="text-lg font-semibold">Recent documents</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Track the status of uploaded renewal schedules.
            </p>
          </div>

          <span className="rounded-lg border border-border bg-muted px-3 py-1.5 text-xs text-muted-foreground">
            {documents.length} displayed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">Document</th>

                <th className="px-6 py-4 font-medium">Insurer</th>

                <th className="px-6 py-4 font-medium">Type</th>

                <th className="px-6 py-4 font-medium">Status</th>

                <th className="px-6 py-4 font-medium">Uploaded</th>

                <th className="px-6 py-4 text-right font-medium">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {documents.map((document) => (
                <tr
                  key={document.id}
                  className="transition-colors hover:bg-muted/50"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <FileText size={20} className="text-muted-foreground" />
                      </div>

                      <div className="min-w-0">
                        <p className="max-w-[230px] truncate font-medium">
                          {document.originalName}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          PDF · {(document.fileSize / 1024 / 1024).toFixed(2)}{" "}
                          MB
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    {document.insurer.name}
                  </td>

                  <td className="px-6 py-4">
                    <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                      {document.documentType}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge status={document.status} />
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">
                    {document.createdAt.toLocaleDateString("en-NZ", {
                      timeZone: "Pacific/Auckland",
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>

                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/documents/${document.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted"
                    >
                      View
                      <ArrowUpRight size={14} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {documents.length === 0 && (
            <div className="flex flex-col items-center justify-center px-6 py-20">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                <Inbox size={30} className="text-muted-foreground" />
              </div>

              <h3 className="text-lg font-semibold">No documents yet</h3>

              <p className="mt-2 max-w-sm text-center text-sm text-muted-foreground">
                Upload your first insurance renewal schedule to start processing
                and verifying documents.
              </p>

              <Link
                href="/upload"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Plus size={17} />
                Upload first document
              </Link>
            </div>
          )}
        </div>

        <div className="border-t border-border px-6 py-4 text-xs text-muted-foreground">
          Showing {documents.length} of {total} documents
        </div>
      </section>
    </div>
  );
}
