import { describe, expect, it } from "vitest";
import { MAX_RESUME_BYTES, validateResumeFile } from "@/lib/resume";

describe("Resume upload validation", () => {
  it("accepts valid PDF and DOCX files within size limit", () => {
    const pdf = new File(["%PDF-1.4 sample"], "resume.pdf", { type: "application/pdf" });
    const docx = new File(["PK sample"], "resume.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

    expect(validateResumeFile(pdf)).toBe("pdf");
    expect(validateResumeFile(docx)).toBe("docx");
  });

  it("rejects unsupported file types, empty files, and oversized files", () => {
    const txt = new File(["hello"], "resume.txt", { type: "text/plain" });
    expect(() => validateResumeFile(txt)).toThrow(/valid PDF/i);

    const empty = new File([], "empty.pdf", { type: "application/pdf" });
    expect(() => validateResumeFile(empty)).toThrow(/empty/i);

    const big = new File([new Uint8Array(MAX_RESUME_BYTES + 1)], "huge.pdf", {
      type: "application/pdf",
    });
    expect(() => validateResumeFile(big)).toThrow(/5 MB/i);
  });
});
