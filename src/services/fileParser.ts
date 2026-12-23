import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import mammoth from "mammoth";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const MAX_UPLOAD_BYTES = 6 * 1024 * 1024; // 6 MB

export interface ParsedFileResult {
  fileName: string;
  fileType: "pdf" | "docx" | "txt";
  fileSize: number;
  text: string;
  pageCount?: number;
}

export function validateCvFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const isPdf = file.type === "application/pdf" || lower.endsWith(".pdf");
  const isDocx =
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    lower.endsWith(".docx");
  const isTxt = file.type === "text/plain" || lower.endsWith(".txt");

  if (!isPdf && !isDocx && !isTxt) {
    return "Unsupported file type. Please upload a PDF (.pdf) or Word (.docx) CV file.";
  }

  if (file.size === 0) {
    return "This file appears to be empty. Please choose another document.";
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return "File size exceeds 6 MB. Please upload a smaller PDF or DOCX file.";
  }

  return null;
}

export async function extractTextFromFile(file: File): Promise<ParsedFileResult> {
  const validationError = validateCvFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const lower = file.name.toLowerCase();

  try {
    if (lower.endsWith(".pdf") || file.type === "application/pdf") {
      const buffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
      const pdf = await loadingTask.promise;
      const pages: string[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageLines: string[] = [];
        let lastY: number | null = null;
        let line = "";

        for (const rawItem of content.items) {
          if (!("str" in rawItem)) continue;
          const item = rawItem as { str: string; transform?: number[] };
          const y = item.transform ? Math.round(item.transform[5]) : null;
          if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
            if (line.trim()) pageLines.push(line.trim());
            line = item.str;
          } else {
            line += (line && !line.endsWith(" ") && !item.str.startsWith(" ") ? " " : "") + item.str;
          }
          lastY = y;
        }
        if (line.trim()) pageLines.push(line.trim());
        pages.push(pageLines.join("\n"));
      }

      const fullText = pages.join("\n\n").trim();
      if (!fullText || fullText.length < 20) {
        throw new Error(
          "Could not extract readable text from this PDF. If it is a scanned image PDF, please upload a text-based PDF/DOCX or paste your CV text manually."
        );
      }

      return {
        fileName: file.name,
        fileType: "pdf",
        fileSize: file.size,
        text: fullText,
        pageCount: pdf.numPages,
      };
    }

    if (
      lower.endsWith(".docx") ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      const buffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer: buffer });
      const fullText = (result.value || "").trim();
      if (!fullText || fullText.length < 20) {
        throw new Error(
          "This DOCX file did not contain enough readable text. Please check the file or paste your CV text."
        );
      }
      return {
        fileName: file.name,
        fileType: "docx",
        fileSize: file.size,
        text: fullText,
      };
    }

    // Fallback plain text
    const text = (await file.text()).trim();
    if (text.length < 20) {
      throw new Error("This text file does not contain enough content.");
    }
    return {
      fileName: file.name,
      fileType: "txt",
      fileSize: file.size,
      text,
    };
  } catch (err) {
    if (err instanceof Error && err.message.length > 0 && !err.message.includes("Invalid PDF")) {
      throw err;
    }
    throw new Error(
      "This file could not be opened or appears corrupted. Please upload a valid PDF or DOCX document."
    );
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function sanitizeUrl(url?: string): string | null {
  if (!url || !url.trim()) return null;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return null;
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) return `https://${trimmed}`;
  return null;
}

export function isValidEmail(email: string): boolean {
  if (!email.trim()) return true; // optional check handled separately
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
