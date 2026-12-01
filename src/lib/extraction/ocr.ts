import "server-only";

import { createWorker } from "tesseract.js";

export interface OCRResult {
  text: string;
  confidence: number;
}

export async function createOCRService() {
  const language = "eng";

  const worker = await createWorker(language, 1, {
    logger: (message) => {
      if (message.status === "recognizing text") {
        console.log("OCR progress:", Math.round(message.progress * 100) + "%");
      }
    },
  });

  async function recognizeImage(image: Buffer): Promise<OCRResult> {
    const startTime = Date.now();

    const result = await worker.recognize(image);

    console.log("OCR processing time:", Date.now() - startTime, "ms");

    console.log("OCR confidence:", result.data.confidence);

    return {
      text: result.data.text.trim(),
      confidence: result.data.confidence,
    };
  }

  async function terminate() {
    await worker.terminate();
  }

  return {
    recognizeImage,
    terminate,
  };
}
