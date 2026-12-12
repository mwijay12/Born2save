/**
 * Vercel serverless entry point for the donor pack mailer.
 *
 * The implementation lives in ../server/send-donor-pack.mjs so the same code can run on a plain
 * Node host. Vercel detects this file at /api/send-donor-pack and gives it a Node request/response.
 *
 * Required environment variables (Project → Settings → Environment Variables):
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM
 *   ADMIN_TOKEN  (recommended: the studio will send it as a Bearer token)
 *   ALLOWED_ORIGIN (optional: your production origin)
 */
export { default, handler } from "../server/send-donor-pack.mjs";
