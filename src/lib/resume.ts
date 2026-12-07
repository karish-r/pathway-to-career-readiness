import { allKnownSkills, recognizeResumeSkills } from "./career-data";

export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

const PDF_TYPES = new Set(["application/pdf"]);
const DOCX_TYPES = new Set([
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export type ResumeExtractionResult = {
  fileName: string;
  fileType: "pdf" | "docx";
  text: string;
  recognizedSkills: string[];
};

export function validateResumeFile(file: File): "pdf" | "docx" {
  const lower = file.name.toLowerCase();
  const isPdf = lower.endsWith(".pdf") || PDF_TYPES.has(file.type);
  const isDocx = lower.endsWith(".docx") || DOCX_TYPES.has(file.type);

  if (!isPdf && !isDocx) {
    throw new Error("Please select a valid PDF (.pdf) or Word (.docx) resume.");
  }
  if (file.size <= 0) {
    throw new Error("The selected resume file appears to be empty.");
  }
  if (file.size > MAX_RESUME_BYTES) {
    throw new Error("Resume files must be 5 MB or smaller.");
  }
  return isPdf ? "pdf" : "docx";
}

async function extractPdfText(buffer: ArrayBuffer): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();
  }
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
  const pages: string[] = [];
  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .filter(Boolean)
      .join(" ");
    if (pageText.trim()) pages.push(pageText.trim());
  }
  return pages.join("\n");
}

async function extractDocxText(buffer: ArrayBuffer): Promise<string> {
  const mammothModule = (await import("mammoth/mammoth.browser.min.js")) as unknown as {
    default?: {
      extractRawText: (input: { arrayBuffer: ArrayBuffer }) => Promise<{ value: string }>;
    };
    extractRawText?: (input: { arrayBuffer: ArrayBuffer }) => Promise<{ value: string }>;
  };
  const extractor = mammothModule.extractRawText ?? mammothModule.default?.extractRawText;
  if (!extractor) {
    throw new Error("DOCX text extractor could not be initialized.");
  }
  const result = await extractor({ arrayBuffer: buffer });
  return result.value ?? "";
}

export async function extractResumeSkills(
  file: File,
  extraKnownSkills: string[] = [],
): Promise<ResumeExtractionResult> {
  const fileType = validateResumeFile(file);
  const buffer = await file.arrayBuffer();
  const rawText = fileType === "pdf" ? await extractPdfText(buffer) : await extractDocxText(buffer);
  const text = rawText.replace(/\s+/g, " ").trim();

  if (!text) {
    throw new Error(
      "No readable text could be extracted from this file. Try a text-based PDF or DOCX.",
    );
  }

  const catalog = Array.from(new Set([...allKnownSkills, ...extraKnownSkills]));
  const recognizedSkills = recognizeResumeSkills(text, catalog);

  return {
    fileName: file.name,
    fileType,
    text,
    recognizedSkills,
  };
}
