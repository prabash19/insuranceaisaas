import path from "node:path";
import { mkdir, writeFile, readFile, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const STORAGE_DIRECTORY = path.join(process.cwd(), "storage", "documents");

export async function saveDocument(buffer: Buffer) {
  await mkdir(STORAGE_DIRECTORY, {
    recursive: true,
  });

  const fileName = `${randomUUID()}.pdf`;

  const filePath = path.join(STORAGE_DIRECTORY, fileName);

  await writeFile(filePath, buffer, {
    flag: "wx",
  });

  return {
    fileName,
    filePath: fileName,
  };
}

export async function readDocument(fileName: string) {
  return readFile(path.join(STORAGE_DIRECTORY, path.basename(fileName)));
}

export async function deleteDocument(fileName: string) {
  await unlink(path.join(STORAGE_DIRECTORY, path.basename(fileName)));
}
