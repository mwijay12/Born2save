import type { Donor } from "./donors";
import { MiniPdf } from "./pdfEngine";
import { receiptNumber } from "./donors";
import type { SiteConfig } from "./siteConfig";
import { money } from "./siteConfig";

/* A4, in points. */
const W = 595.28;
const H = 841.89;
const M = 48;

const NAVY = [6, 17, 44] as const;
const BLUE = [11, 46, 138] as const;
const RED = [224, 55, 47] as const;
const INK = [12, 24, 48] as const;
const MUTED = [92, 106, 130] as const;
const CREAM = [247, 248, 252] as const;
const LINE = [226, 232, 244] as const;
const SOFT = [234, 240, 251] as const;

const AREAS = [
  {
    title: "Community care",
    body: "Practical help and steady company for orphans, widows and elders, so nobody faces hardship alone.",
    color: BLUE,
  },
  {
    title: "Education",
    body: "School support and mentoring that help children and young people build skills and confidence.",
    color: RED,
  },
  {
    title: "Health and empowerment",
    body: "Health support, plus skills and income paths that let young people and women stand on their own.",
    color: [37, 128, 96] as const,
  },
];

/** Standard PDF fonts only cover WinAnsi; swap the typographic characters that break. */
const clean = (text: string) =>
  (text || "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ");

const dateLong = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

type PackKind = "record" | "partnership";

export type PackInput = {
  config: SiteConfig;
  kind: PackKind;
  donor?: Donor;
  /** Shown as "Prepared for" on a partnership pack. */
  recipient?: string;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
async function paint(doc: any, { config, kind, donor, recipient }: PackInput) {
  const org = config.org;
  const contactLine = [org.phone && `Call ${org.phone}`, org.email, org.location].filter(Boolean).join("   ·   ");
  const isRecord = kind === "record";
  const name = donor?.name?.trim() || recipient?.trim() || "friend";
  const first = name.split(/\s+/)[0];
  const issued = new Date().toISOString();
  const ref = donor ? receiptNumber(donor) : `ULF-PARTNER-${issued.slice(0, 4)}`;

  doc.setProperties({
    title: `${isRecord ? "Donor impact record" : "Partnership pack"} — ${config.org.name}`,
    author: config.org.name,
    subject: `${config.org.name} ${config.org.tagline}`,
    creator: "Unconditional Love Foundation",
  });

  /* ---------- Header ---------- */
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, W, 138, "F");
  doc.setFillColor(...BLUE);
  doc.circle(W - 30, 6, 92, "F");
  doc.setFillColor(16, 38, 96);
  doc.circle(W + 6, 128, 64, "F");

  // Badge: white disc, heart in the brand red and blue.
  const bx = M + 26;
  const by = 58;
  doc.setFillColor(255, 255, 255);
  doc.circle(bx, by, 25, "F");
  doc.setFillColor(...BLUE);
  doc.circle(bx - 5.5, by - 4, 7, "F");
  doc.setFillColor(...RED);
  doc.circle(bx + 5.5, by - 4, 7, "F");
  doc.triangle(bx - 11.6, by - 1, bx + 11.6, by - 1, bx, by + 12, "F");
  doc.setFillColor(255, 255, 255);
  doc.circle(bx, by + 12, 2.6, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.text("ULF", bx, by + 20, { align: "center" });

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(clean(org.name), M + 66, 52);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(185, 201, 230);
  doc.text(
    `${clean(org.tagline)}   ·   Care, education and health in ${clean(org.location || "Tanzania")}`,
    M + 66,
    68,
    { maxWidth: 300 }
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(185, 201, 230);
  doc.text(isRecord ? "DONOR IMPACT RECORD" : "PARTNERSHIP PACK", W - M, 44, { align: "right", charSpace: 1.1 });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9.5);
  doc.text(ref, W - M, 59, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(185, 201, 230);
  doc.text(dateLong(issued), W - M, 73, { align: "right" });

  /* ---------- Page ---------- */
  doc.setFillColor(...CREAM);
  doc.rect(0, 138, W, H - 138, "F");
  doc.setFillColor(...RED);
  doc.rect(0, 138, W, 3, "F");

  /* ---------- Title ---------- */
  let y = 196;
  doc.setTextColor(...RED);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text(
    isRecord ? "A RECORD OF YOUR GIVING" : donor?.status === "prospect" || !donor ? "AN INVITATION TO STAND WITH US" : "WITH GRATITUDE",
    M,
    y,
    { charSpace: 1.4 }
  );

  y += 26;
  doc.setTextColor(...INK);
  doc.setFont("times", "bold");
  const headline = isRecord ? `Thank you, ${first}.` : `A partnership that lasts.`;
  doc.setFontSize(headline.length > 26 ? 27 : 32);
  doc.text(clean(headline), M, y, { maxWidth: 360 });

  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  const intro = isRecord
    ? `${clean(config.org.name)} records your gift with thanks. This page keeps the details of your giving in one place.`
    : `${clean(config.org.name)} works with orphans, widows, elders and young people in ${clean(org.location || "Tanzania")}. This pack sets out how a partnership can help.`;
  doc.text(clean(intro), M, y, { maxWidth: 330, lineHeightFactor: 1.5 });

  // Right: small blue stamp
  doc.setFillColor(...SOFT);
  doc.roundedRect(W - M - 138, 168, 138, 74, 9, 9, "F");
  doc.setTextColor(...BLUE);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.text(isRecord ? "AMOUNT RECORDED" : "PREPARED FOR", W - M - 122, 188, { charSpace: 0.9 });
  doc.setTextColor(...NAVY);
  doc.setFont("times", "bold");
  doc.setFontSize(isRecord ? 17 : 12);
  const stampValue = isRecord
    ? donor && donor.amount > 0
      ? money(donor.amount, donor.currency)
      : "No amount yet"
    : clean(recipient || donor?.name || "A prospective partner");
  doc.text(stampValue, W - M - 122, 206, { maxWidth: 114, lineHeightFactor: 1.2 });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(...MUTED);
  doc.text(isRecord ? "Recorded in the foundation's books" : "Issued with the foundation's compliments", W - M - 122, 228, { maxWidth: 114 });

  /* ---------- Details card ---------- */
  const cardY = 286;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.7);
  doc.roundedRect(M, cardY, W - M * 2, 116, 10, 10, "FD");

  const rows: [string, string][][] = [
    [
      [isRecord ? "Donor" : "Prepared for", name],
      ["Contact", donor?.email || donor?.phone || "—"],
      ["Date", dateLong(donor?.date || issued)],
    ],
    [
      ["Status", donor ? donor.status.charAt(0).toUpperCase() + donor.status.slice(1) : "Prospect"],
      ["Area of interest", donor?.designation || "Where it is needed most"],
      ["Reference", ref],
    ],
  ];

  rows.forEach((col, ci) => {
    col.forEach(([label, value], ri) => {
      const x = M + 24 + ci * 246;
      const cy = cardY + 30 + ri * 32;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.6);
      doc.setTextColor(...MUTED);
      doc.text(label.toUpperCase(), x, cy, { charSpace: 0.7 });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.6);
      doc.setTextColor(...INK);
      doc.text(clean(value).slice(0, 68), x, cy + 13, { maxWidth: 210, lineHeightFactor: 1.2 });
    });
  });

  /* ---------- Money / how to give ---------- */
  const boxY = 422;
  doc.setFillColor(...NAVY);
  doc.roundedRect(M, boxY, W - M * 2, 92, 10, 10, "F");
  doc.setTextColor(185, 201, 230);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.text(isRecord ? (donor?.status === "received" || donor?.status === "thanked" ? "GIFT RECEIVED" : donor?.amount ? "PLEDGE RECORDED" : "NO GIFT YET") : "HOW TO GIVE", M + 24, boxY + 25, { charSpace: 1 });
  doc.setTextColor(255, 255, 255);
  doc.setFont("times", "bold");
  doc.setFontSize(isRecord ? 27 : 20);
  const amountLine = isRecord
    ? donor && donor.amount > 0
      ? money(donor.amount, donor.currency)
      : "A gift to be confirmed"
    : org.bankAccount
      ? "Bank transfer or by phone"
      : "Call or message to arrange a gift";
  doc.text(clean(amountLine), M + 24, boxY + 55, { maxWidth: 300 });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.setTextColor(185, 201, 230);
  const terms = isRecord
    ? donor?.status === "received" || donor?.status === "thanked"
      ? "Received with thanks. A member of the team will keep you close to the work."
      : "Pledged, not yet marked as received. The team will confirm once it lands."
    : org.bankName && org.bankAccount
      ? `${org.bankName}   ·   ${org.bankAccount}   ·   Ref ${ref}`
      : `Speak to the team on ${org.phone || "the number below"} and we will send the details. Reference ${ref}.`;
  doc.text(clean(terms), M + 24, boxY + 72, { maxWidth: 420, lineHeightFactor: 1.35 });

  if (org.bankName && org.bankAccount) {
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.4);
    doc.text("ACCOUNT", W - M - 24, boxY + 25, { align: "right", charSpace: 0.8 });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(clean(org.bankName), W - M - 24, boxY + 40, { align: "right" });
    doc.text(clean(org.bankAccount), W - M - 24, boxY + 54, { align: "right" });
  }

  /* ---------- Three areas ---------- */
  let ay = boxY + 136;
  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.text("WHERE YOUR SUPPORT GOES", M, ay, { charSpace: 1.2 });

  ay += 18;
  const colW = (W - M * 2 - 24) / 3;
  AREAS.forEach((area, i) => {
    const x = M + i * (colW + 12);
    doc.setFillColor(...(area.color as [number, number, number]));
    doc.rect(x, ay, 18, 2.4, "F");
    doc.setTextColor(...INK);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(clean(area.title), x, ay + 18, { maxWidth: colW });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    doc.setTextColor(...MUTED);
    doc.text(clean(area.body), x, ay + 32, { maxWidth: colW, lineHeightFactor: 1.45 });
  });

  /* ---------- Closing note ---------- */
  const noteY = ay + 96;
  doc.setDrawColor(...LINE);
  doc.line(M, noteY, W - M, noteY);
  doc.setTextColor(...INK);
  doc.setFont("times", "italic");
  doc.setFontSize(12.5);
  const closing = isRecord
    ? `"Every person deserves to live with dignity, hope and purpose. Your giving is part of that promise."`
    : `"Come and see the work. We would rather show you than tell you."`;
  doc.text(clean(closing), M, noteY + 26, { maxWidth: W - M * 2 - 150, lineHeightFactor: 1.4 });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.setTextColor(...MUTED);
  doc.text(clean(donor?.note || (isRecord ? "Thank you for standing with the foundation." : "Prepared for a conversation about partnership.")), M, noteY + 60, { maxWidth: 230, lineHeightFactor: 1.4 });

  // Signature
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.8);
  doc.line(W - M - 150, noteY + 54, W - M, noteY + 54);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(...INK);
  doc.text("FOR UNCONDITIONAL LOVE FOUNDATION", W - M - 150, noteY + 66, { charSpace: 0.5 });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.4);
  doc.setTextColor(...MUTED);
  doc.text(org.registration ? `Registration ${clean(org.registration)}` : "A community foundation in Tanzania", W - M - 150, noteY + 77);

  /* ---------- Footer ---------- */
  const fy = 762;
  doc.setFillColor(...NAVY);
  doc.rect(0, fy, W, H - fy, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(clean(org.name), M, fy + 27);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(185, 201, 230);
  doc.text(clean(contactLine || org.location || "Tanzania"), M, fy + 41, { maxWidth: 300, lineHeightFactor: 1.4 });
  if (org.website) {
    doc.setTextColor(255, 255, 255);
    doc.text(clean(org.website), W - M, fy + 27, { align: "right" });
  }
  doc.setDrawColor(38, 54, 88);
  doc.line(M, fy + 54, W - M, fy + 54);
  doc.setFontSize(6.6);
  doc.setTextColor(140, 156, 188);
  doc.text(
    clean(
      `Issued from the foundation's records on ${dateLong(issued)}. ${isRecord ? "This document is a record of a gift; it is not a tax receipt." : "This pack is an introduction, not a request for payment."} Reference ${ref}.`
    ),
    M,
    fy + 65,
    { lineHeightFactor: 1.35, maxWidth: 400 }
  );
  doc.text("1 / 1", W - M, fy + 65, { align: "right" });
}

export async function buildPack(input: PackInput) {
  const doc = new MiniPdf(W, H);
  await paint(doc, input);
  return doc;
}

const safeName = (value: string) => value.replace(/[^\w\-]+/g, "-").replace(/-+/g, "-").slice(0, 48) || "Foundation";

export async function packFileName(input: PackInput) {
  const who = input.donor?.name || input.recipient || "Partner";
  const ref = input.donor ? receiptNumber(input.donor) : "Partnership";
  return `ULF-${input.kind === "record" ? "Donor-Record" : "Partnership-Pack"}-${safeName(who)}-${ref}.pdf`;
}

export async function packBlob(input: PackInput) {
  const doc = await buildPack(input);
  return doc.output("blob");
}

export async function packBase64(input: PackInput) {
  const doc = await buildPack(input);
  return doc.base64();
}

export async function downloadPack(input: PackInput) {
  const blob = await packBlob(input);
  const name = await packFileName(input);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function downloadPartnershipPack(config: SiteConfig, recipient?: string) {
  return downloadPack({ config, kind: "partnership", recipient });
}
