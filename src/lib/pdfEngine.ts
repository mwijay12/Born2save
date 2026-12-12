/**
 * A small PDF writer for one-page documents: filled shapes, lines and the standard PDF fonts.
 * Written by hand so the public page does not carry a 400 kB library it only needs inside the
 * studio. Coordinates use the familiar top-left origin; the stream flips them for PDF.
 *
 * Widths are Helvetica's (AFM units) for regular text; bold and Times are scaled from those, which
 * is accurate enough for wrapping and right-aligning short labels.
 */

const WIDTHS: Record<number, number> = {
  32: 278, 33: 278, 34: 355, 35: 556, 36: 556, 37: 889, 38: 667, 39: 191, 40: 333, 41: 333,
  42: 389, 43: 584, 44: 278, 45: 333, 46: 278, 47: 278, 48: 556, 49: 556, 50: 556, 51: 556,
  52: 556, 53: 556, 54: 556, 55: 556, 56: 556, 57: 556, 58: 278, 59: 278, 60: 584, 61: 584,
  62: 584, 63: 556, 64: 1015, 65: 667, 66: 667, 67: 722, 68: 722, 69: 667, 70: 611, 71: 778,
  72: 722, 73: 278, 74: 500, 75: 667, 76: 556, 77: 833, 78: 722, 79: 778, 80: 667, 81: 778,
  82: 722, 83: 667, 84: 611, 85: 722, 86: 667, 87: 944, 88: 667, 89: 667, 90: 611, 91: 278,
  92: 278, 93: 278, 94: 469, 95: 556, 96: 333, 97: 556, 98: 556, 99: 500, 100: 556, 101: 556,
  102: 278, 103: 556, 104: 556, 105: 222, 106: 222, 107: 500, 108: 222, 109: 833, 110: 556,
  111: 556, 112: 556, 113: 556, 114: 333, 115: 500, 116: 278, 117: 556, 118: 500, 119: 722,
  120: 500, 121: 500, 122: 500, 123: 334, 124: 260, 125: 334, 126: 584,
};

type FontKind = "helv" | "helvBold" | "timesBold" | "timesItalic";
type RGB = readonly [number, number, number];
type TextOpts = { maxWidth?: number; align?: "left" | "right" | "center"; charSpace?: number; lineHeightFactor?: number };

const esc = (text: string) => text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)").replace(/[^\x20-\x7E]/g, " ");
const num = (n: number) => (Math.round(n * 100) / 100).toString();
const rgb = (c: RGB) => `${num(c[0] / 255)} ${num(c[1] / 255)} ${num(c[2] / 255)}`;
const kappa = 0.5522847498;

export class MiniPdf {
  readonly width: number;
  readonly height: number;
  private ops: string[] = [];
  private fillColor: RGB = [0, 0, 0];
  private strokeColor: RGB = [0, 0, 0];
  private lineWidth = 1;
  private font: FontKind = "helv";
  private size = 10;
  private textColor: RGB = [0, 0, 0];
  private title = "Document";
  private author = "Unconditional Love Foundation";
  private subject = "";

  constructor(width = 595.28, height = 841.89) {
    this.width = width;
    this.height = height;
  }

  /* ---- state ---- */
  setFillColor(r: number, g: number, b: number) { this.fillColor = [r, g, b]; }
  setDrawColor(r: number, g: number, b: number) { this.strokeColor = [r, g, b]; }
  setLineWidth(w: number) { this.lineWidth = w; }
  setFont(family: string, style?: string) {
    const f = family.toLowerCase();
    if (f.startsWith("times")) this.font = style === "italic" ? "timesItalic" : "timesBold";
    else this.font = style === "bold" ? "helvBold" : "helv";
  }
  setFontSize(size: number) { this.size = size; }
  setTextColor(r: number, g: number, b: number) { this.textColor = [r, g, b]; }
  setProperties(props: { title?: string; author?: string; subject?: string }) {
    this.title = props.title || this.title;
    this.author = props.author || this.author;
    this.subject = props.subject || this.subject;
  }

  /* ---- geometry ---- */
  private paint(style: "F" | "S" | "FD") {
    if (style === "S") this.ops.push(`RG ${num(this.lineWidth)} w S`);
    else this.ops.push(`${style === "FD" ? "B" : "f"}`);
  }

  rect(x: number, y: number, w: number, h: number, style: "F" | "S" | "FD" = "F") {
    this.ops.push(`${rgb(this.fillColor)} rg ${rgb(this.strokeColor)} RG ${num(this.lineWidth)} w ${num(x)} ${num(this.height - y - h)} ${num(w)} ${num(h)} re`);
    this.paint(style);
  }

  line(x1: number, y1: number, x2: number, y2: number) {
    this.ops.push(`${rgb(this.strokeColor)} RG ${num(this.lineWidth)} w ${num(x1)} ${num(this.height - y1)} m ${num(x2)} ${num(this.height - y2)} l S`);
  }

  circle(cx: number, cy: number, r: number, style: "F" | "S" | "FD" = "F") {
    const y = this.height - cy;
    const k = kappa * r;
    this.ops.push(
      `${rgb(this.fillColor)} rg ${rgb(this.strokeColor)} RG ${num(this.lineWidth)} w ` +
        `${num(cx + r)} ${num(y)} m ` +
        `${num(cx + r)} ${num(y + k)} ${num(cx + k)} ${num(y + r)} ${num(cx)} ${num(y + r)} c ` +
        `${num(cx - k)} ${num(y + r)} ${num(cx - r)} ${num(y + k)} ${num(cx - r)} ${num(y)} c ` +
        `${num(cx - r)} ${num(y - k)} ${num(cx - k)} ${num(y - r)} ${num(cx)} ${num(y - r)} c ` +
        `${num(cx + k)} ${num(y - r)} ${num(cx + r)} ${num(y - k)} ${num(cx + r)} ${num(y)} c h`
    );
    this.paint(style);
  }

  triangle(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, style: "F" | "S" | "FD" = "F") {
    this.ops.push(
      `${rgb(this.fillColor)} rg ${rgb(this.strokeColor)} RG ${num(this.lineWidth)} w ${num(x1)} ${num(this.height - y1)} m ${num(x2)} ${num(this.height - y2)} l ${num(x3)} ${num(this.height - y3)} l h`
    );
    this.paint(style);
  }

  roundedRect(x: number, y: number, w: number, h: number, rx: number, ry: number, style: "F" | "S" | "FD" = "F") {
    const r = Math.min(rx, ry, w / 2, h / 2);
    const k = kappa * r;
    const top = this.height - y;
    const bottom = this.height - y - h;
    this.ops.push(
      `${rgb(this.fillColor)} rg ${rgb(this.strokeColor)} RG ${num(this.lineWidth)} w ` +
        `${num(x + r)} ${num(top)} m ` +
        `${num(x + w - r)} ${num(top)} l ${num(x + w - r + k)} ${num(top)} ${num(x + w)} ${num(top - r + k)} ${num(x + w)} ${num(top - r)} c ` +
        `${num(x + w)} ${num(bottom + r)} l ${num(x + w)} ${num(bottom + r - k)} ${num(x + w - r + k)} ${num(bottom)} ${num(x + w - r)} ${num(bottom)} c ` +
        `${num(x + r)} ${num(bottom)} l ${num(x + r - k)} ${num(bottom)} ${num(x)} ${num(bottom + r - k)} ${num(x)} ${num(bottom + r)} c ` +
        `${num(x)} ${num(top - r)} l ${num(x)} ${num(top - r + k)} ${num(x + r - k)} ${num(top)} ${num(x + r)} ${num(top)} c h`
    );
    this.paint(style);
  }

  /* ---- text ---- */
  widthOf(text: string, size = this.size, font = this.font) {
    const scale = font === "helvBold" ? 1.035 : font === "timesBold" ? 0.94 : font === "timesItalic" ? 0.9 : 1;
    let total = 0;
    for (const ch of text) total += (WIDTHS[ch.charCodeAt(0)] ?? 556) * scale;
    return (total * size) / 1000;
  }

  wrap(text: string, maxWidth: number, size = this.size, font = this.font) {
    const out: string[] = [];
    for (const paragraph of String(text).split("\n")) {
      const words = paragraph.split(/\s+/).filter(Boolean);
      let line = "";
      for (const word of words) {
        const candidate = line ? `${line} ${word}` : word;
        if (this.widthOf(candidate, size, font) <= maxWidth || !line) line = candidate;
        else {
          out.push(line);
          line = word;
        }
      }
      if (line) out.push(line);
    }
    return out.length ? out : [""];
  }

  text(text: string | string[], x: number, y: number, opts: TextOpts = {}) {
    const size = this.size;
    const lineHeight = size * (opts.lineHeightFactor ?? 1.15) * 1.2;
    const lines = Array.isArray(text)
      ? text
      : opts.maxWidth
        ? this.wrap(text, opts.maxWidth)
        : String(text).split("\n");
    const fontRef = { helv: "/F1", helvBold: "/F2", timesBold: "/F3", timesItalic: "/F4" }[this.font];

    lines.forEach((line, i) => {
      const charSpace = opts.charSpace ?? 0;
      const width = this.widthOf(line, size, this.font) + charSpace * Math.max(0, line.length - 1);
      let start = x;
      if (opts.align === "right") start = x - width;
      if (opts.align === "center") start = x - width / 2;
      this.ops.push(
        `BT ${fontRef} ${num(size)} Tf ${rgb(this.textColor)} rg ${num(charSpace)} Tc ${num(start)} ${num(this.height - (y + i * lineHeight))} Td (${esc(line)}) Tj ET`
      );
    });
  }

  dataUrl() {
    return `data:application/pdf;base64,${btoa(this.bytes().reduce((acc, byte) => acc + String.fromCharCode(byte), ""))}`;
  }

  base64() {
    return this.dataUrl().split(",")[1];
  }

  bytes(): Uint8Array {
    const content = this.ops.join("\n");
    const objects = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(this.width)} ${num(this.height)}] /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R /F4 8 0 R >> >> /Contents 4 0 R >>`,
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>",
      `<< /Title (${esc(this.title)}) /Author (${esc(this.author)}) /Subject (${esc(this.subject)}) /Creator (Unconditional Love Foundation) >>`,
    ];

    let pdf = "%PDF-1.4\n";
    const offsets: number[] = [];
    objects.forEach((body, i) => {
      offsets.push(pdf.length);
      pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    });
    const xref = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    offsets.forEach((offset) => {
      pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
    });
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 9 0 R >>\nstartxref\n${xref}\n%%EOF`;

    const out = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i++) out[i] = pdf.charCodeAt(i) & 0xff;
    return out;
  }

  blob() {
    const bytes = this.bytes();
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    return new Blob([buffer], { type: "application/pdf" });
  }

  /** Mirrors the small part of jsPDF's output API this project used. */
  output(kind: "blob"): Blob;
  output(kind: "base64" | "datauristring"): string;
  output(kind: "blob" | "base64" | "datauristring"): Blob | string {
    if (kind === "blob") return this.blob();
    if (kind === "base64") return this.base64();
    return this.dataUrl();
  }
}

export type PdfDoc = MiniPdf;
