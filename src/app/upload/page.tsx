import { prisma } from "@/lib/prisma";
import UploadForm from "@/components/UploadForm";

export const dynamic = "force-dynamic";

export default async function UploadPage() {
  const insurers = await prisma.insurer.findMany({
    orderBy: {
      name: "asc",
    },
    select: {
      id: true,
      name: true,
    },
  });

  return (
    <div>
      <h1 className="text-3xl font-bold">Upload Documents</h1>

      <p className="text-slate-500 mt-2 mb-8">
        Upload insurance renewal schedules for processing.
      </p>

      <UploadForm insurers={insurers} />
    </div>
  );
}
