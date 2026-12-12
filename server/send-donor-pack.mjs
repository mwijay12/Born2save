/**
 * POST /api/send-donor-pack
 *
 * Sends a donor pack, produced in the admin panel, as a PDF attachment.
 * The browser posts JSON (not multipart), so no body parser is needed beyond JSON.
 *
 *   {
 *     to: "donor@example.com",
 *     subject: "Your gift to Unconditional Love Foundation",
 *     text: "Plain-text body",
 *     filename: "ULF-Donor-Record-Asha-ULF-2026-AB12C.pdf",
 *     pdfBase64: "JVBERi0xLjQK..."
 *   }
 *
 * Environment variables:
 *   SMTP_HOST, SMTP_PORT (587), SMTP_SECURE ("true" for 465), SMTP_USER, SMTP_PASS
 *   MAIL_FROM   e.g. "Unconditional Love Foundation <hello@yourdomain.org>"
 *   ADMIN_TOKEN optional. When set, requests must send Authorization: Bearer <token>.
 *   ALLOWED_ORIGIN optional. Defaults to "*".
 *
 * Deploy on Vercel as api/send-donor-pack.mjs, or run locally:
 *   node server/send-donor-pack.mjs
 * Then paste the endpoint (e.g. http://localhost:8787/api/send-donor-pack) into Admin → Integrations.
 */
import { createServer } from "node:http";
import nodemailer from "nodemailer";

const MAX_BODY = 8 * 1024 * 1024; // 8 MB of JSON, enough for a one-page PDF
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", process.env.ALLOWED_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error("Payload too large."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        reject(new Error("Body is not valid JSON."));
      }
    });
    req.on("error", reject);
  });
}

function transporter() {
  const { SMTP_HOST, SMTP_PORT = "587", SMTP_USER, SMTP_PASS, SMTP_SECURE } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error("SMTP is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS.");
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: SMTP_SECURE ? SMTP_SECURE === "true" : Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

export async function handler(req, res) {
  if (req.method === "OPTIONS") return send(res, 204, {});
  if (req.method !== "POST") return send(res, 405, { ok: false, error: "Use POST." });

  if (process.env.ADMIN_TOKEN) {
    const auth = req.headers.authorization || "";
    if (auth !== `Bearer ${process.env.ADMIN_TOKEN}`) {
      return send(res, 401, { ok: false, error: "Admin token missing or wrong." });
    }
  }

  let body;
  try {
    body = typeof req.body === "object" && req.body !== null ? req.body : await readJson(req);
  } catch (error) {
    return send(res, 400, { ok: false, error: error.message });
  }

  const { to, subject, text, html, filename, pdfBase64 } = body || {};
  if (!EMAIL.test(String(to || ""))) return send(res, 400, { ok: false, error: "A valid recipient email is required." });
  if (!pdfBase64 || typeof pdfBase64 !== "string") return send(res, 400, { ok: false, error: "The PDF is missing." });

  try {
    const mailer = transporter();
    const info = await mailer.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to,
      replyTo: process.env.REPLY_TO || process.env.SMTP_USER,
      subject: String(subject || "Your Unconditional Love Foundation pack").slice(0, 180),
      text: String(text || ""),
      html: html ? String(html) : undefined,
      attachments: [
        {
          filename: String(filename || "Unconditional-Love-Foundation.pdf"),
          content: Buffer.from(pdfBase64, "base64"),
          contentType: "application/pdf",
        },
      ],
    });
    return send(res, 200, { ok: true, id: info.messageId });
  } catch (error) {
    return send(res, 502, { ok: false, error: error.message || "The mail server refused the message." });
  }
}

export default handler;

// Local runner: node server/send-donor-pack.mjs
// Vercel imports this module inside its own server, so never open a port there.
if (!process.env.VERCEL && process.argv[1] && process.argv[1].endsWith("send-donor-pack.mjs")) {
  const port = Number(process.env.PORT || 8787);
  createServer(handler).listen(port, () => {
    console.log(`Donor pack mail endpoint on http://localhost:${port}/api/send-donor-pack`);
  });
}
