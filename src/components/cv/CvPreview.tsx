import React from "react";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { CvData, CvDesignConfig, CvSectionKey } from "../../types";
import { CV_SECTION_LABELS } from "../../data/defaults";

function fontStack(f: CvDesignConfig["fontFamily"]): string {
  switch (f) {
    case "Georgia":
      return "Georgia, 'Times New Roman', serif";
    case "Arial":
      return "Arial, Helvetica, sans-serif";
    case "Calibri":
      return "Calibri, 'Lato', sans-serif";
    case "Lato":
      return "'Lato', Arial, sans-serif";
    case "Inter":
    default:
      return "'Inter', Arial, sans-serif";
  }
}

function splitBullets(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

function stripProto(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
}

function hasSectionData(cv: CvData, key: CvSectionKey): boolean {
  switch (key) {
    case "summary":
      return cv.summary.summaryText.trim().length > 0;
    case "education":
      return cv.education.length > 0;
    case "experience":
      return cv.experience.length > 0;
    case "projects":
      return cv.projects.length > 0;
    case "skills":
      return (
        cv.skills.technical.length > 0 ||
        cv.skills.tools.length > 0 ||
        cv.skills.soft.length > 0 ||
        cv.skills.languages.length > 0
      );
    case "certifications":
      return cv.certifications.length > 0;
    case "workshops":
      return cv.workshops.length > 0;
    case "volunteering":
      return cv.volunteering.length > 0;
    case "awards":
      return cv.awards.length > 0;
    case "activities":
      return cv.activities.length > 0;
  }
}

export function CvPreview({
  cv,
  design,
  firstJobMode,
}: {
  cv: CvData;
  design: CvDesignConfig;
  firstJobMode: boolean;
}) {
  const family = fontStack(design.fontFamily);
  const accent = design.accentColor || "#172554";
  const sidebarBg = design.sidebarColor || accent;
  const fg = design.textColor || "#1E293B";
  const bg = design.backgroundColor || "#FFFFFF";
  const bodyPt = `${design.fontSize}pt`;
  const headingPt = `${design.headingSize}pt`;
  const secGap = `${design.sectionSpacing}px`;
  const margin = `${design.marginMm}mm`;

  const isSidebarTemplate =
    design.templateId === "modern-professional" ||
    design.templateId === "creative-portfolio" ||
    (design.layoutColumns === "two-column" &&
      design.templateId !== "classic-professional" &&
      design.templateId !== "executive-professional");

  const effectiveOrder: CvSectionKey[] = firstJobMode
    ? [
        ...design.sectionOrder.filter(
          (k) => k !== "experience" && (k === "summary" || k === "education" || k === "projects" || k === "skills")
        ),
        ...design.sectionOrder.filter(
          (k) => k !== "summary" && k !== "education" && k !== "projects" && k !== "skills"
        ),
      ]
    : design.sectionOrder;

  const renderSectionContent = (
    key: CvSectionKey,
    inSidebar = false
  ): React.ReactNode => {
    const primaryText = inSidebar ? "#FFFFFF" : fg;
    const mutedText = inSidebar ? "rgba(255,255,255,0.78)" : "#475569";
    const subBorder = inSidebar
      ? "rgba(255,255,255,0.28)"
      : design.templateId === "modern-minimal"
      ? "rgba(15,23,42,0.12)"
      : accent;

    const headingStyle: React.CSSProperties = {
      fontSize: headingPt,
      lineHeight: 1.25,
      color: inSidebar
        ? "#FFFFFF"
        : design.templateId === "modern-minimal"
        ? "#334155"
        : accent,
      borderBottom:
        design.templateId === "creative-portfolio" && !inSidebar
          ? "none"
          : `1.5px solid ${subBorder}`,
      paddingBottom: "3px",
      marginBottom: "7px",
      letterSpacing:
        design.templateId === "modern-minimal"
          ? "0.14em"
          : design.templateId === "classic-professional"
          ? "0.08em"
          : "0.06em",
      fontWeight: 700,
      textTransform: "uppercase",
    };

    const headingNode = (
      <h3 style={headingStyle} className="flex items-center gap-2">
        {design.templateId === "creative-portfolio" && !inSidebar && (
          <span
            style={{
              display: "inline-block",
              width: "18px",
              height: "3px",
              backgroundColor: accent,
              borderRadius: "2px",
            }}
          />
        )}
        {CV_SECTION_LABELS[key]}
      </h3>
    );

    if (key === "summary") {
      return (
        <section key={key} style={{ marginBottom: secGap }}>
          {headingNode}
          <p
            style={{
              color: primaryText,
              fontSize: bodyPt,
              lineHeight: design.lineHeight,
            }}
          >
            {cv.summary.summaryText}
          </p>
        </section>
      );
    }

    if (key === "education") {
      return (
        <section key={key} style={{ marginBottom: secGap }}>
          {headingNode}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {cv.education.map((edu) => (
              <div
                key={edu.id}
                style={
                  design.templateId === "fresh-graduate" && !inSidebar
                    ? {
                        padding: "6px 8px",
                        borderRadius: "4px",
                        backgroundColor: "rgba(15,23,42,0.03)",
                      }
                    : undefined
                }
              >
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <strong style={{ color: primaryText, fontSize: bodyPt }}>
                    {edu.degree || "Degree"}
                  </strong>
                  <span
                    style={{
                      color: mutedText,
                      fontSize: `calc(${bodyPt} - 1pt)`,
                    }}
                  >
                    {[edu.startDate, edu.graduationDate].filter(Boolean).join(" – ")}
                  </span>
                </div>
                <div
                  style={{
                    color: mutedText,
                    fontSize: `calc(${bodyPt} - 0.5pt)`,
                    fontStyle: design.templateId === "classic-professional" ? "italic" : "normal",
                  }}
                >
                  {[edu.institution, edu.city, edu.cgpa ? `CGPA: ${edu.cgpa}` : ""]
                    .filter(Boolean)
                    .join("  ·  ")}
                </div>
                {edu.coursework && (
                  <p
                    style={{
                      color: primaryText,
                      fontSize: `calc(${bodyPt} - 0.7pt)`,
                      marginTop: "2px",
                      lineHeight: design.lineHeight,
                    }}
                  >
                    <strong>Coursework:</strong> {edu.coursework}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === "experience") {
      return (
        <section key={key} style={{ marginBottom: secGap }}>
          {headingNode}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {cv.experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <strong style={{ color: primaryText, fontSize: bodyPt }}>
                    {exp.jobTitle || "Role"}
                  </strong>
                  <span
                    style={{
                      color: mutedText,
                      fontSize: `calc(${bodyPt} - 1pt)`,
                    }}
                  >
                    {exp.dates}
                  </span>
                </div>
                <div
                  style={{
                    color: mutedText,
                    fontSize: `calc(${bodyPt} - 0.5pt)`,
                    marginBottom: "3px",
                  }}
                >
                  {[exp.organization, exp.city].filter(Boolean).join("  ·  ")}
                </div>
                <ul
                  style={{
                    color: primaryText,
                    fontSize: bodyPt,
                    lineHeight: design.lineHeight,
                    paddingLeft: "16px",
                    margin: 0,
                    listStyleType: "disc",
                  }}
                >
                  {[...splitBullets(exp.responsibilities), ...splitBullets(exp.achievements)].map(
                    (b, i) => (
                      <li key={i} style={{ marginBottom: "2px" }}>
                        {b}
                      </li>
                    )
                  )}
                </ul>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === "projects") {
      return (
        <section key={key} style={{ marginBottom: secGap }}>
          {headingNode}
          <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
            {cv.projects.map((proj) => (
              <div key={proj.id}>
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <strong style={{ color: primaryText, fontSize: bodyPt }}>
                    {proj.name || "Project"}
                  </strong>
                  {proj.technologies && (
                    <span
                      style={{
                        color: inSidebar ? "rgba(255,255,255,0.85)" : accent,
                        fontSize: `calc(${bodyPt} - 1pt)`,
                        fontWeight: 600,
                      }}
                    >
                      {proj.technologies}
                    </span>
                  )}
                </div>
                {proj.description && (
                  <p
                    style={{
                      color: primaryText,
                      fontSize: bodyPt,
                      lineHeight: design.lineHeight,
                      marginTop: "1px",
                    }}
                  >
                    {proj.description}
                  </p>
                )}
                {(proj.contribution || proj.outcomes) && (
                  <ul
                    style={{
                      color: primaryText,
                      fontSize: `calc(${bodyPt} - 0.3pt)`,
                      lineHeight: design.lineHeight,
                      paddingLeft: "16px",
                      margin: "2px 0 0",
                      listStyleType: "disc",
                    }}
                  >
                    {splitBullets(proj.contribution).map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                    {proj.outcomes && (
                      <li>
                        <strong>Outcome:</strong> {proj.outcomes}
                      </li>
                    )}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === "skills") {
      const groups = [
        { label: "Technical", items: cv.skills.technical },
        { label: "Tools", items: cv.skills.tools },
        { label: "Soft Skills", items: cv.skills.soft },
        { label: "Languages", items: cv.skills.languages },
      ].filter((g) => g.items.length > 0);

      return (
        <section key={key} style={{ marginBottom: secGap }}>
          {headingNode}
          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            {groups.map((g) => (
              <div
                key={g.label}
                style={{
                  fontSize: inSidebar ? `calc(${bodyPt} - 0.8pt)` : bodyPt,
                  lineHeight: design.lineHeight,
                  color: primaryText,
                }}
              >
                <strong style={{ color: inSidebar ? "#FFFFFF" : primaryText }}>
                  {g.label}:{" "}
                </strong>
                <span style={{ color: inSidebar ? "rgba(255,255,255,0.88)" : mutedText }}>
                  {g.items.join(", ")}
                </span>
              </div>
            ))}
          </div>
        </section>
      );
    }

    const extraItems =
      key === "certifications"
        ? cv.certifications
        : key === "workshops"
        ? cv.workshops
        : key === "volunteering"
        ? cv.volunteering
        : key === "awards"
        ? cv.awards
        : cv.activities;

    return (
      <section key={key} style={{ marginBottom: secGap }}>
        {headingNode}
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {extraItems.map((item) => (
            <div key={item.id}>
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <strong
                  style={{
                    color: primaryText,
                    fontSize: inSidebar ? `calc(${bodyPt} - 0.6pt)` : bodyPt,
                  }}
                >
                  {item.title}
                </strong>
                {item.date && (
                  <span
                    style={{
                      color: mutedText,
                      fontSize: `calc(${bodyPt} - 1.2pt)`,
                    }}
                  >
                    {item.date}
                  </span>
                )}
              </div>
              {item.issuerOrOrg && (
                <div
                  style={{
                    color: mutedText,
                    fontSize: `calc(${bodyPt} - 0.9pt)`,
                  }}
                >
                  {item.issuerOrOrg}
                </div>
              )}
              {item.detail && (
                <p
                  style={{
                    color: primaryText,
                    fontSize: `calc(${bodyPt} - 0.9pt)`,
                    lineHeight: design.lineHeight,
                  }}
                >
                  {item.detail}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  };

  const visibleOrder = effectiveOrder.filter(
    (k) => design.visibleSections[k] && hasSectionData(cv, k)
  );

  const contactTokens = [
    cv.personal.email && { icon: <Mail size={10} />, text: cv.personal.email },
    cv.personal.phone && { icon: <Phone size={10} />, text: cv.personal.phone },
    (cv.personal.city || cv.personal.country) && {
      icon: <MapPin size={10} />,
      text: [cv.personal.city, cv.personal.country].filter(Boolean).join(", "),
    },
    cv.personal.linkedinUrl && {
      icon: <Globe size={10} />,
      text: stripProto(cv.personal.linkedinUrl),
    },
    cv.personal.githubUrl && {
      icon: <Globe size={10} />,
      text: stripProto(cv.personal.githubUrl),
    },
    cv.personal.portfolioUrl && {
      icon: <Globe size={10} />,
      text: stripProto(cv.personal.portfolioUrl),
    },
  ].filter(Boolean) as { icon: React.ReactNode; text: string }[];

  /* ---- TWO-COLUMN TEMPLATES: Modern Professional & Creative Portfolio ---- */
  if (isSidebarTemplate) {
    const sidebarKeys: CvSectionKey[] = [
      "skills",
      "certifications",
      "awards",
      "volunteering",
      "activities",
    ];
    const sideSections = visibleOrder.filter((k) => sidebarKeys.includes(k));
    const mainSections = visibleOrder.filter((k) => !sidebarKeys.includes(k));

    return (
      <div
        className="cv-a4-sheet grid"
        style={{
          fontFamily: family,
          backgroundColor: bg,
          color: fg,
          gridTemplateColumns:
            design.templateId === "creative-portfolio" ? "36% 64%" : "32% 68%",
        }}
      >
        <aside
          style={{
            backgroundColor: sidebarBg,
            color: "#FFFFFF",
            padding: "24px 18px",
          }}
        >
          <div style={{ marginBottom: "18px" }}>
            <h1
              style={{
                fontSize: design.templateId === "creative-portfolio" ? "19pt" : "16pt",
                fontWeight: 800,
                lineHeight: 1.12,
                color: "#FFFFFF",
                letterSpacing: "-0.02em",
              }}
            >
              {cv.personal.fullName || "Your Name"}
            </h1>
            {cv.personal.professionalTitle && (
              <p
                style={{
                  fontSize: "9.5pt",
                  color: "rgba(255,255,255,0.86)",
                  marginTop: "6px",
                  lineHeight: 1.35,
                }}
              >
                {cv.personal.professionalTitle}
              </p>
            )}
          </div>

          {contactTokens.length > 0 && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "5px",
                paddingBottom: "14px",
                marginBottom: "14px",
                borderBottom: "1px solid rgba(255,255,255,0.22)",
                fontSize: "8.2pt",
                color: "rgba(255,255,255,0.92)",
              }}
            >
              {contactTokens.map((t, i) => (
                <div key={i} className="flex items-start gap-2 break-all">
                  <span style={{ marginTop: "2px", flexShrink: 0 }}>{t.icon}</span>
                  <span>{t.text}</span>
                </div>
              ))}
            </div>
          )}

          {sideSections.map((k) => renderSectionContent(k, true))}
        </aside>

        <div style={{ padding: "24px 24px" }}>
          {design.templateId === "creative-portfolio" && (
            <div
              style={{
                borderBottom: `3px solid ${accent}`,
                paddingBottom: "10px",
                marginBottom: "16px",
              }}
            >
              <p
                style={{
                  fontSize: "8.5pt",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: accent,
                }}
              >
                {firstJobMode ? "Graduate Portfolio CV" : "Curriculum Vitae"}
              </p>
            </div>
          )}
          {mainSections.map((k) => renderSectionContent(k, false))}
        </div>
      </div>
    );
  }

  /* ---- EXECUTIVE PROFESSIONAL (Dark Full-Width Header Band) ---- */
  if (design.templateId === "executive-professional") {
    return (
      <div
        className="cv-a4-sheet"
        style={{ fontFamily: family, backgroundColor: bg, color: fg }}
      >
        <div
          style={{
            backgroundColor: accent,
            color: "#FFFFFF",
            padding: "24px 28px 20px",
            textAlign: design.headerAlignment,
          }}
        >
          <h1
            style={{
              fontSize: "23pt",
              fontWeight: 700,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              lineHeight: 1.15,
            }}
          >
            {cv.personal.fullName || "Your Name"}
          </h1>
          {cv.personal.professionalTitle && (
            <p
              style={{
                fontSize: "11pt",
                color: "rgba(255,255,255,0.88)",
                marginTop: "4px",
              }}
            >
              {cv.personal.professionalTitle}
            </p>
          )}
          {contactTokens.length > 0 && (
            <div
              style={{
                marginTop: "10px",
                fontSize: "8.4pt",
                color: "rgba(255,255,255,0.82)",
                display: "flex",
                flexWrap: "wrap",
                justifyContent:
                  design.headerAlignment === "center" ? "center" : "flex-start",
                gap: "4px 12px",
              }}
            >
              {contactTokens.map((t, i) => (
                <span key={i}>{t.text}</span>
              ))}
            </div>
          )}
        </div>

        <div style={{ padding: margin }}>
          {visibleOrder.map((k) => renderSectionContent(k, false))}
        </div>
      </div>
    );
  }

  /* ---- SINGLE-COLUMN TEMPLATES: Classic, Modern Minimal, Fresh Graduate ---- */
  return (
    <div
      className="cv-a4-sheet"
      style={{
        fontFamily: family,
        backgroundColor: bg,
        color: fg,
        padding: margin,
      }}
    >
      <header
        style={{
          textAlign: design.headerAlignment,
          paddingBottom: design.templateId === "modern-minimal" ? "14px" : "10px",
          marginBottom: "14px",
          borderBottom:
            design.templateId === "classic-professional"
              ? `2.5px solid ${accent}`
              : design.templateId === "fresh-graduate"
              ? `2px solid ${accent}`
              : "1px solid rgba(15,23,42,0.14)",
        }}
      >
        <h1
          style={{
            fontSize: design.templateId === "modern-minimal" ? "24pt" : "21pt",
            fontWeight: design.templateId === "modern-minimal" ? 600 : 800,
            color: design.templateId === "modern-minimal" ? fg : accent,
            letterSpacing: design.templateId === "modern-minimal" ? "-0.03em" : "-0.01em",
            lineHeight: 1.15,
          }}
        >
          {cv.personal.fullName || "Your Name"}
        </h1>
        {cv.personal.professionalTitle && (
          <p
            style={{
              fontSize: "10.5pt",
              color: "#475569",
              marginTop: "3px",
              fontWeight: 500,
            }}
          >
            {cv.personal.professionalTitle}
          </p>
        )}
        {contactTokens.length > 0 && (
          <div
            style={{
              marginTop: "7px",
              display: "flex",
              flexWrap: "wrap",
              justifyContent:
                design.headerAlignment === "center" ? "center" : "flex-start",
              gap: "3px 12px",
              fontSize: "8.4pt",
              color: "#64748B",
            }}
          >
            {contactTokens.map((t, i) => (
              <span key={i} className="inline-flex items-center gap-1">
                {design.templateId !== "classic-professional" && (
                  <span style={{ color: accent }}>{t.icon}</span>
                )}
                <span>{t.text}</span>
              </span>
            ))}
          </div>
        )}
      </header>

      {visibleOrder.map((k) => renderSectionContent(k, false))}
    </div>
  );
}
