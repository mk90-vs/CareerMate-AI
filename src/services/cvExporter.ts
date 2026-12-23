import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { jsPDF } from "jspdf";
import {
  CvAnalysisResult,
  CvData,
  CvDesignConfig,
  CvSectionKey,
  JobMatchResult,
  ProjectConversionResult,
} from "../types";
import { CV_SECTION_LABELS } from "../data/defaults";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [23, 37, 84];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function cleanHexNoHash(hex: string): string {
  const clean = hex.replace("#", "").trim().toUpperCase();
  return /^[0-9A-F]{6}$/.test(clean) ? clean : "172554";
}

function makeSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "") || "careermate_cv"
  );
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function mapDocxFont(fontFamily: CvDesignConfig["fontFamily"]): string {
  switch (fontFamily) {
    case "Georgia":
      return "Georgia";
    case "Arial":
      return "Arial";
    case "Calibri":
      return "Calibri";
    case "Lato":
      return "Calibri";
    case "Inter":
    default:
      return "Arial";
  }
}

function mapPdfFont(fontFamily: CvDesignConfig["fontFamily"]): "helvetica" | "times" {
  return fontFamily === "Georgia" ? "times" : "helvetica";
}

function splitBullets(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

function formatContactLine(cv: CvData): string {
  const parts: string[] = [];
  if (cv.personal.email) parts.push(cv.personal.email);
  if (cv.personal.phone) parts.push(cv.personal.phone);
  const loc = [cv.personal.city, cv.personal.country].filter(Boolean).join(", ");
  if (loc) parts.push(loc);
  if (cv.personal.linkedinUrl) parts.push(cv.personal.linkedinUrl.replace(/^https?:\/\//i, ""));
  if (cv.personal.githubUrl) parts.push(cv.personal.githubUrl.replace(/^https?:\/\//i, ""));
  if (cv.personal.portfolioUrl) parts.push(cv.personal.portfolioUrl.replace(/^https?:\/\//i, ""));
  return parts.join("  |  ");
}

function buildDocxSectionBlocks(
  key: CvSectionKey,
  cv: CvData,
  design: CvDesignConfig,
  font: string,
  accentHex: string,
  isInSidebar = false
): Paragraph[] {
  if (!design.visibleSections[key]) return [];

  const textHex = isInSidebar ? "FFFFFF" : cleanHexNoHash(design.textColor);
  const mutedHex = isInSidebar ? "E2E8F0" : "475569";
  const headingHex = isInSidebar ? "FFFFFF" : accentHex;
  const bodySize = Math.round(design.fontSize * 2); // half-points
  const headingSize = Math.round(design.headingSize * 2);
  const spacingAfterSection = Math.round(design.sectionSpacing * 10);

  const heading = (title: string) =>
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: spacingAfterSection, after: 80 },
      border: isInSidebar
        ? { bottom: { color: "FFFFFF", size: 4, style: BorderStyle.SINGLE } }
        : { bottom: { color: accentHex, size: 8, style: BorderStyle.SINGLE } },
      children: [
        new TextRun({
          text: title.toUpperCase(),
          font,
          bold: true,
          size: Math.max(18, headingSize - 2),
          color: headingHex,
        }),
      ],
    });

  const blocks: Paragraph[] = [];

  if (key === "summary" && cv.summary.summaryText.trim()) {
    blocks.push(heading(CV_SECTION_LABELS.summary));
    blocks.push(
      new Paragraph({
        spacing: { after: 80, line: Math.round(design.lineHeight * 240) },
        children: [
          new TextRun({
            text: cv.summary.summaryText.trim(),
            font,
            size: bodySize,
            color: textHex,
          }),
        ],
      })
    );
  }

  if (key === "education" && cv.education.length > 0) {
    blocks.push(heading(CV_SECTION_LABELS.education));
    cv.education.forEach((edu) => {
      blocks.push(
        new Paragraph({
          spacing: { before: 40, after: 20 },
          children: [
            new TextRun({ text: edu.degree || "Degree", font, bold: true, size: bodySize + 1, color: textHex }),
            new TextRun({
              text: edu.startDate || edu.graduationDate ? `   (${[edu.startDate, edu.graduationDate].filter(Boolean).join(" – ")})` : "",
              font,
              size: bodySize - 1,
              color: mutedHex,
            }),
          ],
        })
      );
      blocks.push(
        new Paragraph({
          spacing: { after: 20 },
          children: [
            new TextRun({
              text: [edu.institution, edu.city, edu.cgpa ? `CGPA/Grade: ${edu.cgpa}` : ""].filter(Boolean).join("  ·  "),
              font,
              italics: true,
              size: bodySize - 1,
              color: mutedHex,
            }),
          ],
        })
      );
      if (edu.coursework) {
        blocks.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: "Relevant Coursework: ", font, bold: true, size: bodySize - 1, color: textHex }),
              new TextRun({ text: edu.coursework, font, size: bodySize - 1, color: textHex }),
            ],
          })
        );
      }
    });
  }

  if (key === "experience" && cv.experience.length > 0) {
    blocks.push(heading(CV_SECTION_LABELS.experience));
    cv.experience.forEach((exp) => {
      blocks.push(
        new Paragraph({
          spacing: { before: 60, after: 20 },
          children: [
            new TextRun({ text: exp.jobTitle || "Role", font, bold: true, size: bodySize + 1, color: textHex }),
            new TextRun({
              text: exp.dates ? `   (${exp.dates})` : "",
              font,
              size: bodySize - 1,
              color: mutedHex,
            }),
          ],
        })
      );
      blocks.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: [exp.organization, exp.city].filter(Boolean).join("  ·  "),
              font,
              italics: true,
              size: bodySize - 1,
              color: mutedHex,
            }),
          ],
        })
      );
      [...splitBullets(exp.responsibilities), ...splitBullets(exp.achievements)].forEach((b) => {
        blocks.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 30, line: Math.round(design.lineHeight * 230) },
            children: [new TextRun({ text: b, font, size: bodySize, color: textHex })],
          })
        );
      });
    });
  }

  if (key === "projects" && cv.projects.length > 0) {
    blocks.push(heading(CV_SECTION_LABELS.projects));
    cv.projects.forEach((proj) => {
      blocks.push(
        new Paragraph({
          spacing: { before: 60, after: 20 },
          children: [
            new TextRun({ text: proj.name || "Project", font, bold: true, size: bodySize + 1, color: textHex }),
            new TextRun({
              text: proj.technologies ? `  —  ${proj.technologies}` : "",
              font,
              italics: true,
              size: bodySize - 1,
              color: mutedHex,
            }),
          ],
        })
      );
      if (proj.description) {
        blocks.push(
          new Paragraph({
            spacing: { after: 30, line: Math.round(design.lineHeight * 230) },
            children: [new TextRun({ text: proj.description, font, size: bodySize, color: textHex })],
          })
        );
      }
      if (proj.contribution) {
        splitBullets(proj.contribution).forEach((b) => {
          blocks.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 25 },
              children: [new TextRun({ text: b, font, size: bodySize, color: textHex })],
            })
          );
        });
      }
      if (proj.outcomes) {
        blocks.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 40 },
            children: [
              new TextRun({ text: "Outcome: ", font, bold: true, size: bodySize, color: textHex }),
              new TextRun({ text: proj.outcomes, font, size: bodySize, color: textHex }),
            ],
          })
        );
      }
    });
  }

  if (key === "skills") {
    const groups = [
      { label: "Technical", items: cv.skills.technical },
      { label: "Tools & Software", items: cv.skills.tools },
      { label: "Soft Skills", items: cv.skills.soft },
      { label: "Languages", items: cv.skills.languages },
    ].filter((g) => g.items.length > 0);
    if (groups.length > 0) {
      blocks.push(heading(CV_SECTION_LABELS.skills));
      groups.forEach((g) => {
        blocks.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: `${g.label}: `, font, bold: true, size: bodySize, color: textHex }),
              new TextRun({ text: g.items.join(", "), font, size: bodySize, color: textHex }),
            ],
          })
        );
      });
    }
  }

  const extraMap: Partial<Record<CvSectionKey, typeof cv.certifications>> = {
    certifications: cv.certifications,
    workshops: cv.workshops,
    volunteering: cv.volunteering,
    awards: cv.awards,
    activities: cv.activities,
  };
  const extras = extraMap[key];
  if (extras && extras.length > 0) {
    blocks.push(heading(CV_SECTION_LABELS[key]));
    extras.forEach((item) => {
      blocks.push(
        new Paragraph({
          spacing: { before: 30, after: 15 },
          children: [
            new TextRun({ text: item.title, font, bold: true, size: bodySize, color: textHex }),
            new TextRun({
              text: [item.issuerOrOrg, item.date].filter(Boolean).length
                ? `  ·  ${[item.issuerOrOrg, item.date].filter(Boolean).join(" · ")}`
                : "",
              font,
              size: bodySize - 1,
              color: mutedHex,
            }),
          ],
        })
      );
      if (item.detail) {
        blocks.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [new TextRun({ text: item.detail, font, size: bodySize - 1, color: textHex })],
          })
        );
      }
    });
  }

  return blocks;
}

/* ============================================================================
 * 1. EDITABLE WORD (.DOCX) EXPORT
 * ============================================================================ */
export async function exportCvToDocx(cv: CvData, design: CvDesignConfig): Promise<string> {
  const font = mapDocxFont(design.fontFamily);
  const accentHex = cleanHexNoHash(design.accentColor);
  const sidebarHex = cleanHexNoHash(design.sidebarColor || design.accentColor);
  const textHex = cleanHexNoHash(design.textColor);
  const marginTwip = Math.round(design.marginMm * 56.7);
  const isTwoCol =
    design.layoutColumns === "two-column" ||
    design.templateId === "modern-professional" ||
    design.templateId === "creative-portfolio";
  const isExec = design.templateId === "executive-professional";
  const nameAlign =
    design.headerAlignment === "center" ? AlignmentType.CENTER : AlignmentType.LEFT;

  const headerParagraphs = [
    new Paragraph({
      alignment: nameAlign,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: (cv.personal.fullName || "Your Name").toUpperCase(),
          font,
          bold: true,
          size: 40,
          color: isExec ? "FFFFFF" : accentHex,
        }),
      ],
    }),
    new Paragraph({
      alignment: nameAlign,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: cv.personal.professionalTitle || "",
          font,
          size: 22,
          color: isExec ? "E2E8F0" : "475569",
        }),
      ],
    }),
    new Paragraph({
      alignment: nameAlign,
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: formatContactLine(cv),
          font,
          size: 18,
          color: isExec ? "CBD5E1" : "64748B",
        }),
      ],
    }),
  ];

  let children: (Paragraph | Table)[] = [];

  if (isTwoCol) {
    const sidebarKeys: CvSectionKey[] = ["skills", "certifications", "awards", "volunteering", "activities"];
    const mainKeys = design.sectionOrder.filter((k) => !sidebarKeys.includes(k));
    const orderedSidebar = design.sectionOrder.filter((k) => sidebarKeys.includes(k));

    const leftBlocks: Paragraph[] = [
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: (cv.personal.fullName || "Your Name"),
            font,
            bold: true,
            size: 32,
            color: "FFFFFF",
          }),
        ],
      }),
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: cv.personal.professionalTitle || "",
            font,
            size: 19,
            color: "E2E8F0",
          }),
        ],
      }),
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: [
              cv.personal.email,
              cv.personal.phone,
              [cv.personal.city, cv.personal.country].filter(Boolean).join(", "),
              cv.personal.linkedinUrl?.replace(/^https?:\/\//i, ""),
              cv.personal.githubUrl?.replace(/^https?:\/\//i, ""),
            ]
              .filter(Boolean)
              .join("\n"),
            font,
            size: 17,
            color: "F1F5F9",
          }),
        ],
      }),
      ...orderedSidebar.flatMap((k) => buildDocxSectionBlocks(k, cv, design, font, accentHex, true)),
    ];

    const rightBlocks = mainKeys.flatMap((k) =>
      buildDocxSectionBlocks(k, cv, design, font, accentHex, false)
    );

    children = [
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 33, type: WidthType.PERCENTAGE },
                shading: { fill: sidebarHex, type: ShadingType.CLEAR, color: "auto" },
                margins: { top: 260, bottom: 260, left: 220, right: 200 },
                children: leftBlocks.length ? leftBlocks : [new Paragraph("")],
              }),
              new TableCell({
                width: { size: 67, type: WidthType.PERCENTAGE },
                margins: { top: 240, bottom: 240, left: 280, right: 220 },
                children: rightBlocks.length ? rightBlocks : [new Paragraph("")],
              }),
            ],
          }),
        ],
      }),
    ];
  } else if (isExec) {
    children = [
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
          insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                shading: { fill: accentHex, type: ShadingType.CLEAR, color: "auto" },
                margins: { top: 240, bottom: 200, left: 280, right: 280 },
                children: headerParagraphs,
              }),
            ],
          }),
        ],
      }),
      ...design.sectionOrder.flatMap((k) =>
        buildDocxSectionBlocks(k, cv, design, font, accentHex, false)
      ),
    ];
  } else {
    children = [
      ...headerParagraphs,
      new Paragraph({
        border: { bottom: { color: accentHex, size: 12, style: BorderStyle.SINGLE } },
        spacing: { after: 100 },
        children: [new TextRun({ text: "", size: 2, color: textHex })],
      }),
      ...design.sectionOrder.flatMap((k) =>
        buildDocxSectionBlocks(k, cv, design, font, accentHex, false)
      ),
    ];
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4 in twips
            margin: isTwoCol
              ? { top: 360, right: 360, bottom: 360, left: 360 }
              : {
                  top: marginTwip,
                  right: marginTwip,
                  bottom: marginTwip,
                  left: marginTwip,
                },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const filename = `${makeSlug(cv.personal.fullName)}_${design.templateId}.docx`;
  triggerDownload(blob, filename);
  return filename;
}

/* ============================================================================
 * 2. DESIGNED A4 PDF EXPORT (jsPDF)
 * ============================================================================ */
export function exportCvToPdf(cv: CvData, design: CvDesignConfig): string {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = 210;
  const pageH = 297;
  const margin = Math.max(10, Math.min(22, design.marginMm));
  const pdfFont = mapPdfFont(design.fontFamily);
  const [ar, ag, ab] = hexToRgb(design.accentColor);
  const [sr, sg, sb] = hexToRgb(design.sidebarColor || design.accentColor);
  const [tr, tg, tb] = hexToRgb(design.textColor);
  const bodyPt = Math.max(8.5, Math.min(11.5, design.fontSize));
  const lineMm = bodyPt * 0.3528 * design.lineHeight;
  const sectionGap = Math.max(3.5, design.sectionSpacing * 0.32);

  const isTwoCol =
    design.layoutColumns === "two-column" ||
    design.templateId === "modern-professional" ||
    design.templateId === "creative-portfolio";
  const isExec = design.templateId === "executive-professional";

  const drawWrapped = (
    text: string,
    x: number,
    y: number,
    maxW: number,
    opts?: {
      pt?: number;
      bold?: boolean;
      italic?: boolean;
      color?: [number, number, number];
      bullet?: boolean;
      minY?: number;
      onPageBreak?: () => number;
    }
  ): number => {
    const pt = opts?.pt ?? bodyPt;
    const style = opts?.bold && opts?.italic ? "bolditalic" : opts?.bold ? "bold" : opts?.italic ? "italic" : "normal";
    doc.setFont(pdfFont, style);
    doc.setFontSize(pt);
    const [cr, cg, cb] = opts?.color ?? [tr, tg, tb];
    doc.setTextColor(cr, cg, cb);

    const effectiveX = opts?.bullet ? x + 3.2 : x;
    const effectiveW = opts?.bullet ? maxW - 3.2 : maxW;
    const step = pt * 0.3528 * design.lineHeight;
    const lines = doc.splitTextToSize(text, effectiveW) as string[];
    let cursorY = y;

    lines.forEach((line, idx) => {
      if (cursorY > pageH - margin) {
        if (opts?.onPageBreak) {
          cursorY = opts.onPageBreak();
        } else {
          doc.addPage();
          cursorY = margin + 4;
        }
        doc.setFont(pdfFont, style);
        doc.setFontSize(pt);
        doc.setTextColor(cr, cg, cb);
      }
      if (opts?.bullet && idx === 0) {
        doc.text("•", x + 0.5, cursorY);
      }
      doc.text(line, effectiveX, cursorY);
      cursorY += step;
    });
    return cursorY;
  };

  const renderSection = (
    key: CvSectionKey,
    x: number,
    startY: number,
    w: number,
    isSidebar: boolean,
    onPageBreak: () => number
  ): number => {
    if (!design.visibleSections[key]) return startY;
    let y = startY;

    const hasContent =
      (key === "summary" && cv.summary.summaryText.trim().length > 0) ||
      (key === "education" && cv.education.length > 0) ||
      (key === "experience" && cv.experience.length > 0) ||
      (key === "projects" && cv.projects.length > 0) ||
      (key === "skills" &&
        (cv.skills.technical.length > 0 ||
          cv.skills.tools.length > 0 ||
          cv.skills.soft.length > 0 ||
          cv.skills.languages.length > 0)) ||
      (key === "certifications" && cv.certifications.length > 0) ||
      (key === "workshops" && cv.workshops.length > 0) ||
      (key === "volunteering" && cv.volunteering.length > 0) ||
      (key === "awards" && cv.awards.length > 0) ||
      (key === "activities" && cv.activities.length > 0);

    if (!hasContent) return startY;

    if (y > pageH - margin - 14) {
      y = onPageBreak();
    }

    // Heading
    doc.setFont(pdfFont, "bold");
    doc.setFontSize(Math.max(9.5, design.headingSize - 1.5));
    if (isSidebar) {
      doc.setTextColor(255, 255, 255);
    } else {
      doc.setTextColor(ar, ag, ab);
    }
    doc.text(CV_SECTION_LABELS[key].toUpperCase(), x, y);
    y += 1.6;
    doc.setDrawColor(isSidebar ? 255 : ar, isSidebar ? 255 : ag, isSidebar ? 255 : ab);
    doc.setLineWidth(isSidebar ? 0.25 : design.templateId === "modern-minimal" ? 0.2 : 0.45);
    doc.line(x, y, x + w, y);
    y += lineMm * 0.95;

    const fg: [number, number, number] = isSidebar ? [248, 250, 252] : [tr, tg, tb];
    const muted: [number, number, number] = isSidebar ? [203, 213, 225] : [100, 116, 139];

    if (key === "summary") {
      y = drawWrapped(cv.summary.summaryText.trim(), x, y, w, { color: fg, onPageBreak });
    }

    if (key === "education") {
      cv.education.forEach((edu) => {
        y = drawWrapped(edu.degree || "Degree", x, y, w, { bold: true, color: fg, onPageBreak });
        const meta = [
          edu.institution,
          edu.city,
          [edu.startDate, edu.graduationDate].filter(Boolean).join(" – "),
          edu.cgpa ? `CGPA: ${edu.cgpa}` : "",
        ]
          .filter(Boolean)
          .join(" · ");
        if (meta) {
          y = drawWrapped(meta, x, y, w, { pt: bodyPt - 0.7, italic: true, color: muted, onPageBreak });
        }
        if (edu.coursework) {
          y = drawWrapped(`Coursework: ${edu.coursework}`, x, y, w, { pt: bodyPt - 0.5, color: fg, onPageBreak });
        }
        y += 1.8;
      });
    }

    if (key === "experience") {
      cv.experience.forEach((exp) => {
        y = drawWrapped(exp.jobTitle || "Role", x, y, w, { bold: true, color: fg, onPageBreak });
        const meta = [exp.organization, exp.city, exp.dates].filter(Boolean).join(" · ");
        if (meta) {
          y = drawWrapped(meta, x, y, w, { pt: bodyPt - 0.7, italic: true, color: muted, onPageBreak });
        }
        [...splitBullets(exp.responsibilities), ...splitBullets(exp.achievements)].forEach((b) => {
          y = drawWrapped(b, x, y, w, { bullet: true, color: fg, onPageBreak });
        });
        y += 1.8;
      });
    }

    if (key === "projects") {
      cv.projects.forEach((proj) => {
        y = drawWrapped(proj.name || "Project", x, y, w, { bold: true, color: fg, onPageBreak });
        if (proj.technologies) {
          y = drawWrapped(proj.technologies, x, y, w, { pt: bodyPt - 0.7, italic: true, color: muted, onPageBreak });
        }
        if (proj.description) {
          y = drawWrapped(proj.description, x, y, w, { color: fg, onPageBreak });
        }
        splitBullets(proj.contribution).forEach((b) => {
          y = drawWrapped(b, x, y, w, { bullet: true, color: fg, onPageBreak });
        });
        if (proj.outcomes) {
          y = drawWrapped(`Outcome: ${proj.outcomes}`, x, y, w, { bullet: true, color: fg, onPageBreak });
        }
        y += 1.8;
      });
    }

    if (key === "skills") {
      const groups = [
        { label: "Technical", items: cv.skills.technical },
        { label: "Tools", items: cv.skills.tools },
        { label: "Soft Skills", items: cv.skills.soft },
        { label: "Languages", items: cv.skills.languages },
      ].filter((g) => g.items.length > 0);
      groups.forEach((g) => {
        y = drawWrapped(`${g.label}: ${g.items.join(", ")}`, x, y, w, {
          pt: bodyPt - 0.3,
          color: fg,
          onPageBreak,
        });
        y += 0.8;
      });
    }

    const extraMap: Partial<Record<CvSectionKey, typeof cv.certifications>> = {
      certifications: cv.certifications,
      workshops: cv.workshops,
      volunteering: cv.volunteering,
      awards: cv.awards,
      activities: cv.activities,
    };
    const extras = extraMap[key];
    if (extras) {
      extras.forEach((item) => {
        y = drawWrapped(item.title, x, y, w, { bold: true, pt: bodyPt - 0.2, color: fg, onPageBreak });
        const meta = [item.issuerOrOrg, item.date].filter(Boolean).join(" · ");
        if (meta) {
          y = drawWrapped(meta, x, y, w, { pt: bodyPt - 0.9, italic: true, color: muted, onPageBreak });
        }
        if (item.detail) {
          y = drawWrapped(item.detail, x, y, w, { pt: bodyPt - 0.5, color: fg, onPageBreak });
        }
        y += 1.4;
      });
    }

    return y + sectionGap;
  };

  if (isTwoCol) {
    const sidebarW = 68;
    const drawSidebarBg = () => {
      doc.setFillColor(sr, sg, sb);
      doc.rect(0, 0, sidebarW, pageH, "F");
    };
    drawSidebarBg();

    let sideY = 18;
    const sidePad = 8;
    sideY = drawWrapped(cv.personal.fullName || "Your Name", sidePad, sideY, sidebarW - sidePad * 2, {
      pt: 16,
      bold: true,
      color: [255, 255, 255],
    });
    if (cv.personal.professionalTitle) {
      sideY = drawWrapped(cv.personal.professionalTitle, sidePad, sideY + 1, sidebarW - sidePad * 2, {
        pt: 9.5,
        color: [226, 232, 240],
      });
    }
    sideY += 4;
    const contactItems = [
      cv.personal.email,
      cv.personal.phone,
      [cv.personal.city, cv.personal.country].filter(Boolean).join(", "),
      cv.personal.linkedinUrl?.replace(/^https?:\/\//i, ""),
      cv.personal.githubUrl?.replace(/^https?:\/\//i, ""),
    ].filter(Boolean);
    contactItems.forEach((line) => {
      sideY = drawWrapped(line, sidePad, sideY, sidebarW - sidePad * 2, {
        pt: 8.2,
        color: [241, 245, 249],
      });
    });
    sideY += 6;

    const sidebarKeys: CvSectionKey[] = ["skills", "certifications", "awards", "volunteering", "activities"];
    const mainKeys = design.sectionOrder.filter((k) => !sidebarKeys.includes(k));
    const orderedSidebar = design.sectionOrder.filter((k) => sidebarKeys.includes(k));

    orderedSidebar.forEach((k) => {
      sideY = renderSection(k, sidePad, sideY, sidebarW - sidePad * 2, true, () => {
        doc.addPage();
        drawSidebarBg();
        return 16;
      });
    });

    // Main column on page 1 (reset to page 1 first!)
    const totalPagesAfterSide = doc.getNumberOfPages();
    doc.setPage(1);
    let currentMainPage = 1;
    let mainY = 18;
    const mainX = sidebarW + 10;
    const mainW = pageW - mainX - margin;

    const mainPageBreak = () => {
      currentMainPage += 1;
      if (currentMainPage <= doc.getNumberOfPages()) {
        doc.setPage(currentMainPage);
      } else {
        doc.addPage();
        drawSidebarBg();
      }
      return 16;
    };

    mainKeys.forEach((k) => {
      mainY = renderSection(k, mainX, mainY, mainW, false, mainPageBreak);
    });
    doc.setPage(Math.max(totalPagesAfterSide, doc.getNumberOfPages()));
  } else {
    let y = margin + 4;
    const contentW = pageW - margin * 2;
    const align = design.headerAlignment === "center" ? "center" : "left";
    const anchorX = align === "center" ? pageW / 2 : margin;

    if (isExec) {
      doc.setFillColor(ar, ag, ab);
      doc.rect(0, 0, pageW, 38, "F");
      doc.setFont(pdfFont, "bold");
      doc.setFontSize(22);
      doc.setTextColor(255, 255, 255);
      doc.text((cv.personal.fullName || "Your Name").toUpperCase(), anchorX, 16, { align });
      if (cv.personal.professionalTitle) {
        doc.setFont(pdfFont, "normal");
        doc.setFontSize(11);
        doc.setTextColor(226, 232, 240);
        doc.text(cv.personal.professionalTitle, anchorX, 23, { align });
      }
      doc.setFontSize(8.5);
      doc.setTextColor(203, 213, 225);
      doc.text(formatContactLine(cv), anchorX, 30, { align, maxWidth: contentW });
      y = 48;
    } else {
      doc.setFont(pdfFont, "bold");
      doc.setFontSize(design.templateId === "fresh-graduate" ? 21 : 20);
      doc.setTextColor(ar, ag, ab);
      doc.text(cv.personal.fullName || "Your Name", anchorX, y, { align });
      y += 6;
      if (cv.personal.professionalTitle) {
        doc.setFont(pdfFont, "normal");
        doc.setFontSize(10.5);
        doc.setTextColor(71, 85, 105);
        doc.text(cv.personal.professionalTitle, anchorX, y, { align });
        y += 5;
      }
      const contactLines = doc.splitTextToSize(formatContactLine(cv), contentW) as string[];
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      contactLines.forEach((cl) => {
        doc.text(cl, anchorX, y, { align });
        y += 3.8;
      });
      y += 1.5;
      doc.setDrawColor(ar, ag, ab);
      doc.setLineWidth(design.templateId === "classic-professional" ? 0.6 : 0.3);
      doc.line(margin, y, pageW - margin, y);
      y += 7;
    }

    const onPageBreak = () => {
      doc.addPage();
      return margin + 4;
    };

    design.sectionOrder.forEach((k) => {
      y = renderSection(k, margin, y, contentW, false, onPageBreak);
    });
  }

  const filename = `${makeSlug(cv.personal.fullName)}_${design.templateId}.pdf`;
  doc.save(filename);
  return filename;
}

/* ============================================================================
 * 3. REPORT PDF EXPORTS (CV Analysis, Job Match, Project Conversion)
 * ============================================================================ */
export function exportAnalysisReportPdf(result: CvAnalysisResult, fileName?: string) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = 18;
  const maxW = 176;
  const addLine = (text: string, pt = 10, bold = false, color: [number, number, number] = [30, 41, 59]) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(pt);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxW) as string[];
    lines.forEach((l) => {
      if (y > 278) {
        doc.addPage();
        y = 18;
      }
      doc.text(l, 17, y);
      y += pt * 0.48;
    });
    y += 1.5;
  };

  addLine("CareerMate AI — CV Analysis Report", 16, true, [23, 37, 84]);
  addLine(`Document: ${fileName || result.fileName || "Uploaded CV"}   |   Overall Score: ${result.overallScore}/100`, 10, false, [100, 116, 139]);
  y += 3;
  addLine(result.summaryNote, 10, false);

  addLine("Strengths", 12, true, [22, 163, 74]);
  result.strengths.forEach((s) => addLine(`• ${s}`, 9.5));

  addLine("Weaknesses", 12, true, [220, 38, 38]);
  result.weaknesses.forEach((w) => addLine(`• ${w}`, 9.5));

  addLine("ATS & Formatting Suggestions", 12, true, [118, 85, 217]);
  [...result.atsSuggestions, ...result.formattingRecommendations].forEach((a) => addLine(`• ${a}`, 9.5));

  if (result.improvedSummary) {
    addLine("Improved Professional Summary", 12, true, [23, 37, 84]);
    addLine(result.improvedSummary, 9.5);
  }

  doc.save("careermate_cv_analysis_report.pdf");
}

export function exportJobMatchReportPdf(result: JobMatchResult) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = 18;
  const maxW = 176;
  const addLine = (text: string, pt = 10, bold = false, color: [number, number, number] = [30, 41, 59]) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(pt);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxW) as string[];
    lines.forEach((l) => {
      if (y > 278) {
        doc.addPage();
        y = 18;
      }
      doc.text(l, 17, y);
      y += pt * 0.48;
    });
    y += 1.5;
  };

  addLine("CareerMate AI — Job Compatibility Report", 16, true, [23, 37, 84]);
  addLine(`Role: ${result.jobTitle || "Target Role"}   |   Estimated Match: ${result.overallScore}%`, 10, false, [100, 116, 139]);
  addLine("Note: Compatibility score is an AI-generated estimate and does not guarantee hiring.", 8.5, false, [100, 116, 139]);
  y += 2;
  addLine(result.scoreExplanation, 9.5);
  addLine("Matching Skills", 12, true, [22, 163, 74]);
  addLine(result.matchingSkills.join(", ") || "None identified", 9.5);
  addLine("Missing Skills", 12, true, [220, 38, 38]);
  addLine(result.missingSkills.join(", ") || "None identified", 9.5);
  addLine("Recommended CV Improvements", 12, true, [118, 85, 217]);
  result.cvImprovements.forEach((c) => addLine(`• ${c}`, 9.5));

  doc.save("careermate_job_match_report.pdf");
}

export function exportProjectConversionPdf(result: ProjectConversionResult) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = 18;
  const maxW = 176;
  const addLine = (text: string, pt = 10, bold = false, color: [number, number, number] = [30, 41, 59]) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(pt);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxW) as string[];
    lines.forEach((l) => {
      if (y > 278) {
        doc.addPage();
        y = 18;
      }
      doc.text(l, 17, y);
      y += pt * 0.48;
    });
    y += 1.5;
  };

  addLine(`Project Experience — ${result.projectName || "Project"}`, 15, true, [23, 37, 84]);
  addLine("CV Bullet Points", 12, true, [118, 85, 217]);
  result.cvBullets.forEach((b) => addLine(`• ${b}`, 9.5));
  addLine("Short Description", 12, true, [23, 37, 84]);
  addLine(result.shortDescription, 9.5);
  addLine("Detailed Description", 12, true, [23, 37, 84]);
  addLine(result.detailedDescription, 9.5);
  addLine("Skills Demonstrated", 12, true, [23, 37, 84]);
  addLine(result.skillsDemonstrated.join(", "), 9.5);
  addLine("Interview Explanation", 12, true, [23, 37, 84]);
  addLine(result.interviewExplanation, 9.5);

  doc.save(`${makeSlug(result.projectName || "project")}_experience.pdf`);
}
