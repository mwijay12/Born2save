import { useEffect, useMemo, useState } from "react";
import {
  Download,
  FileText,
  Mail,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { AdminButton, Empty, Labeled, Panel, Pill, inputCls } from "./ui";
import {
  STATUS_LABEL,
  donorStore,
  newDonorDraft,
  receiptNumber,
  totals,
  useDonors,
  type Donor,
  type DonorStatus,
} from "@/lib/donors";
import { useSiteConfig, money } from "@/lib/siteConfig";
import { packBlob, packFileName, packBase64, downloadPartnershipPack } from "@/lib/pdf";

const STATUSES: DonorStatus[] = ["prospect", "pledged", "received", "thanked"];

const emptyDraft = newDonorDraft();

export function DonorsPanel({
  notify,
  onOpenIntegrations,
}: {
  notify: (kind: "ok" | "error", text: string) => void;
  onOpenIntegrations: () => void;
}) {
  const config = useSiteConfig();
  const donors = useDonors();
  const [draft, setDraft] = useState<Omit<Donor, "id" | "createdAt" | "updatedAt">>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | DonorStatus>("all");
  const [pdfTarget, setPdfTarget] = useState<Donor | null>(null);

  const sums = totals(donors);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return donors.filter((d) => {
      const statusOk = filter === "all" || d.status === filter;
      const qOk = !q || [d.name, d.email, d.phone, d.designation].join(" ").toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [donors, query, filter]);

  const startNew = () => {
    setDraft({ ...newDonorDraft(config.org.currency), designation: "", note: "" });
    setEditingId(null);
    setFormOpen(true);
  };

  const startEdit = (donor: Donor) => {
    const { id, createdAt, updatedAt, ...rest } = donor;
    void createdAt;
    void updatedAt;
    setDraft(rest);
    setEditingId(id);
    setFormOpen(true);
  };

  const save = () => {
    if (!draft.name.trim()) return notify("error", "A name is needed.");
    if (draft.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) return notify("error", "That email address looks incomplete.");
    donorStore.upsert({ ...draft, id: editingId ?? undefined });
    notify("ok", editingId ? "Record updated." : "Record added.");
    setFormOpen(false);
    setEditingId(null);
  };

  const remove = (donor: Donor) => {
    if (!window.confirm(`Delete the record for ${donor.name}? This cannot be undone.`)) return;
    donorStore.remove(donor.id);
    notify("ok", "Record deleted.");
  };

  const exportCsv = () => {
    const header = ["Name", "Kind", "Status", "Email", "Phone", "Amount", "Currency", "Designation", "Date", "Reference", "Note"];
    const rows = donors.map((d) => [d.name, d.kind, d.status, d.email, d.phone, String(d.amount), d.currency, d.designation, d.date, receiptNumber(d), d.note]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ulf-donors.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("ok", "Donor list exported.");
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Records" value={String(donors.length)} note={`${donors.filter((d) => d.status === "prospect").length} still to approach`} />
        <StatCard
          label="Received"
          value={Object.keys(sums).length ? Object.entries(sums).map(([c, v]) => money(v, c)).join(" · ") : "—"}
          note="Only gifts marked received or thanked"
          wide
        />
        <StatCard label="Thanked" value={String(donors.filter((d) => d.status === "thanked").length)} note="After a pack is emailed" />
        <StatCard label="Currency" value={config.org.currency} note="Default for new records" />
      </div>

      <Panel
        title="Donor and prospect records"
        description="Kept in this browser until Firebase is connected. A prospect with no amount produces a partnership pack; a gift produces a donor record."
        actions={
          <>
            <AdminButton size="sm" variant="outline" onClick={exportCsv} disabled={!donors.length}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" /> CSV
            </AdminButton>
            <AdminButton size="sm" onClick={startNew}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> New record
            </AdminButton>
          </>
        }
      >
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink/35" aria-hidden="true" />
            <input
              className={`${inputCls} pl-9`}
              placeholder="Search by name, email or area"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search records"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto">
            {(["all", ...STATUSES] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={`shrink-0 rounded-full px-3.5 py-2 text-[0.82rem] font-medium transition-colors ${
                  filter === s ? "bg-ink text-white" : "bg-ink/5 text-ink/60 hover:bg-ink/10 hover:text-ink"
                }`}
              >
                {s === "all" ? "All" : STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <Empty
            title={donors.length ? "Nothing matches that search." : "No records yet."}
            body={donors.length ? "Try another name, or clear the status filter." : "Add your first prospect. You can produce a partnership pack before they give anything."}
            action={!donors.length ? <AdminButton onClick={startNew} size="sm"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add a record</AdminButton> : undefined}
          />
        ) : (
          <ul className="space-y-2.5">
            {filtered.map((donor) => (
              <li
                key={donor.id}
                className="group grid items-center gap-3 rounded-xl border border-ink/10 bg-white px-4 py-3.5 transition-colors hover:border-ink/20 md:grid-cols-[1.5fr_1fr_0.8fr_auto]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-[0.98rem] font-semibold text-ink">{donor.name}</p>
                    <Pill tone={donor.kind === "organisation" ? "blue" : "neutral"}>{donor.kind === "organisation" ? "Organisation" : "Individual"}</Pill>
                  </div>
                  <p className="mt-0.5 truncate text-[0.83rem] text-ink/55">
                    {[donor.email, donor.phone].filter(Boolean).join(" · ") || "No contact details"}
                  </p>
                  <p className="mt-1 font-mono text-[0.7rem] tracking-[0.04em] text-ink/35">{receiptNumber(donor)}</p>
                </div>
                <div className="text-[0.88rem] text-ink/70">
                  <p className="font-medium text-ink">{donor.designation || "Where needed most"}</p>
                  <p className="text-[0.8rem] text-ink/50">{donor.date || "No date"}</p>
                </div>
                <div className="flex items-center justify-between gap-2 md:flex-col md:items-start">
                  <p className="font-display text-[1.05rem] font-semibold tracking-[-0.01em] text-ink">
                    {donor.amount > 0 ? money(donor.amount, donor.currency) : "—"}
                  </p>
                  <Pill
                    tone={donor.status === "received" || donor.status === "thanked" ? "green" : donor.status === "pledged" ? "amber" : "neutral"}
                  >
                    {STATUS_LABEL[donor.status]}
                  </Pill>
                </div>
                <div className="flex items-center gap-1 md:justify-end">
                  <IconButton label="Edit" onClick={() => startEdit(donor)}><Pencil className="h-4 w-4" /></IconButton>
                  <IconButton label="Open PDF" onClick={() => setPdfTarget(donor)}><FileText className="h-4 w-4" /></IconButton>
                  <IconButton label="Delete" danger onClick={() => remove(donor)}><Trash2 className="h-4 w-4" /></IconButton>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-4">
          <AdminButton
            size="sm"
            variant="outline"
            onClick={() => {
              void downloadPartnershipPack(config).then(() => notify("ok", "Blank partnership pack downloaded."));
            }}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" /> Blank partnership pack
          </AdminButton>
          <p className="text-[0.82rem] text-ink/50">Same design, prepared for a conversation rather than a gift.</p>
        </div>
      </Panel>

      {formOpen && (
        <div className="fixed inset-0 z-[200] overflow-y-auto bg-night/55 p-3 backdrop-blur-sm md:p-8" role="dialog" aria-modal="true" aria-label={editingId ? "Edit record" : "New record"}>
          <div className="mx-auto my-4 w-full max-w-2xl rounded-2xl bg-paper p-5 shadow-2xl md:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.76rem] font-semibold tracking-[0.14em] text-signal uppercase">{editingId ? "Editing" : "New record"}</p>
                <h2 className="font-display mt-1 text-2xl font-semibold tracking-[-0.02em]">{editingId ? "Update the details." : "Who are we speaking to?"}</h2>
              </div>
              <button type="button" onClick={() => setFormOpen(false)} aria-label="Close" className="rounded-full p-2 text-ink/50 hover:bg-ink/5 hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Labeled label="Name" className="sm:col-span-2">
                <input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Person or organisation" />
              </Labeled>
              <Labeled label="Type">
                <select className={inputCls} value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as Donor["kind"] })}>
                  <option value="individual">Individual</option>
                  <option value="organisation">Organisation</option>
                </select>
              </Labeled>
              <Labeled label="Status">
                <select className={inputCls} value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as DonorStatus })}>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </Labeled>
              <Labeled label="Email" hint="Needed to email a pack">
                <input className={inputCls} type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} placeholder="name@example.com" />
              </Labeled>
              <Labeled label="Phone">
                <input className={inputCls} value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} placeholder="+255..." />
              </Labeled>
              <Labeled label="Amount" hint="0 for a prospect">
                <input
                  className={inputCls}
                  type="number"
                  min={0}
                  value={draft.amount || ""}
                  onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) || 0 })}
                  placeholder="0"
                />
              </Labeled>
              <Labeled label="Currency">
                <select className={inputCls} value={draft.currency} onChange={(e) => setDraft({ ...draft, currency: e.target.value as Donor["currency"] })}>
                  {["TZS", "USD", "EUR", "GBP"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Labeled>
              <Labeled label="Area of interest">
                <input className={inputCls} value={draft.designation} onChange={(e) => setDraft({ ...draft, designation: e.target.value })} placeholder="Education, community care..." />
              </Labeled>
              <Labeled label="Date">
                <input className={inputCls} type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
              </Labeled>
              <Labeled label="Private note" hint="Appears on the PDF" className="sm:col-span-2">
                <textarea rows={3} className={inputCls} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} placeholder="Anything the team should remember. This is printed on the pack." />
              </Labeled>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <AdminButton variant="ghost" onClick={() => setFormOpen(false)}>Cancel</AdminButton>
              <AdminButton onClick={save}>{editingId ? "Save changes" : "Add record"}</AdminButton>
            </div>
          </div>
        </div>
      )}

      {pdfTarget && (
        <PdfDialog
          donor={pdfTarget}
          onClose={() => setPdfTarget(null)}
          notify={notify}
          onOpenIntegrations={() => {
            setPdfTarget(null);
            onOpenIntegrations();
          }}
        />
      )}
    </div>
  );
}

function StatCard({ label, value, note, wide = false }: { label: string; value: string; note: string; wide?: boolean }) {
  return (
    <div className={`rounded-2xl border border-ink/10 bg-white/70 p-4 ${wide ? "sm:col-span-2 lg:col-span-1" : ""}`}>
      <p className="text-[0.78rem] font-semibold tracking-[0.1em] text-ink/45 uppercase">{label}</p>
      <p className="font-sans tabular-nums mt-1.5 text-[1.55rem] leading-none font-semibold tracking-[-0.025em] text-ink">{value}</p>
      <p className="mt-2 text-[0.8rem] leading-snug text-ink/50">{note}</p>
    </div>
  );
}

function IconButton({
  label,
  children,
  onClick,
  danger = false,
}: {
  label: string;
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
        danger ? "text-ink/40 hover:bg-signal/10 hover:text-signal" : "text-ink/50 hover:bg-ulf/10 hover:text-ulf"
      }`}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* PDF + email dialog                                                  */
/* ------------------------------------------------------------------ */

function PdfDialog({
  donor,
  onClose,
  notify,
  onOpenIntegrations,
}: {
  donor: Donor;
  onClose: () => void;
  notify: (kind: "ok" | "error", text: string) => void;
  onOpenIntegrations: () => void;
}) {
  const config = useSiteConfig();
  const isProspect = donor.status === "prospect" && donor.amount === 0;
  const [url, setUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [filename, setFilename] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [to, setTo] = useState(donor.email);
  const [subject, setSubject] = useState(
    isProspect
      ? `${config.org.name}: a partnership pack`
      : `Thank you from ${config.org.name}`
  );
  const [message, setMessage] = useState(
    isProspect
      ? `Hello ${donor.name.split(" ")[0]},\n\nThank you for the conversation. I have attached a short pack on our work and how a partnership could help.\n\nWith warmth,\n${config.org.name}`
      : `Dear ${donor.name.split(" ")[0]},\n\nThank you for your gift${donor.amount > 0 ? ` of ${money(donor.amount, donor.currency)}` : ""}. Your record is attached for your files.\n\nWith gratitude,\n${config.org.name}`
  );
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    (async () => {
      try {
        const input = { config, kind: isProspect ? ("partnership" as const) : ("record" as const), donor };
        const file = await packFileName(input);
        const pdf = await packBlob(input);
        if (!active) return;
        objectUrl = URL.createObjectURL(pdf);
        setUrl(objectUrl);
        setBlob(pdf);
        setFilename(file);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "The PDF could not be prepared.");
      }
    })();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [config, donor, isProspect]);

  const download = () => {
    if (!url || !blob) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "ulf-pack.pdf";
    a.click();
  };

  const send = async () => {
    const endpoint = config.integrations.emailEndpoint;
    if (!endpoint) {
      notify("error", "No email endpoint yet. Add it in Integrations, or download the pack and attach it yourself.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to.trim())) {
      notify("error", "Enter a valid recipient email first.");
      return;
    }
    setSending(true);
    try {
      const pdfBase64 = await packBase64({ config, kind: isProspect ? "partnership" : "record", donor });
      const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#0c1830">${message
        .split("\n")
        .map((line) => `<p style="margin:0 0 10px">${line.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c] ?? c)}</p>`)
        .join("")}</div>`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(config.integrations.adminToken ? { Authorization: `Bearer ${config.integrations.adminToken}` } : {}),
        },
        body: JSON.stringify({ to: to.trim(), subject, text: message, html, filename, pdfBase64 }),
      });
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || `The endpoint answered ${response.status}.`);
      setSent(true);
      donorStore.upsert({
        ...donor,
        id: donor.id,
        status: donor.status === "received" || donor.status === "thanked" ? "thanked" : donor.status,
      });
      notify("ok", "Pack emailed. The record is marked as thanked.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Sending failed.");
    } finally {
      setSending(false);
    }
  };

  const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    `${message}\n\n(Attach the downloaded PDF, ${filename}, before sending.)`
  )}`;

  return (
    <div className="fixed inset-0 z-[210] overflow-y-auto bg-night/60 p-3 backdrop-blur-sm md:p-8" role="dialog" aria-modal="true" aria-label={`Pack for ${donor.name}`}>
      <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-2xl bg-paper shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 bg-white px-5 py-4">
          <div>
            <p className="text-[0.74rem] font-semibold tracking-[0.14em] text-signal uppercase">{isProspect ? "Partnership pack" : "Donor record"}</p>
            <h2 className="font-display text-[1.3rem] leading-tight font-semibold tracking-[-0.02em]">{donor.name}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Pill tone="blue">{receiptNumber(donor)}</Pill>
            <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-ink/50 hover:bg-ink/5 hover:text-ink">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid gap-5 p-4 md:grid-cols-[1.15fr_1fr] md:p-5">
          <div className="min-w-0">
            <div className="overflow-hidden rounded-xl border border-ink/10 bg-white">
              {error ? (
                <div className="p-6 text-[0.9rem] text-signal">{error}</div>
              ) : url ? (
                <iframe title={`PDF preview for ${donor.name}`} src={`${url}#toolbar=0&navpanes=0`} className="h-[420px] w-full md:h-[560px]" />
              ) : (
                <div className="flex h-[420px] flex-col items-center justify-center gap-2 text-[0.9rem] text-ink/50 md:h-[560px]">
                  <FileText className="h-6 w-6 animate-pulse" aria-hidden="true" />
                  Preparing the page...
                </div>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <AdminButton variant="outline" size="sm" onClick={download} disabled={!url}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download PDF
              </AdminButton>
              <span className="text-[0.8rem] text-ink/45">{blob ? `${Math.max(1, Math.round(blob.size / 1024))} KB · A4 · one page` : "Generating..."}</span>
            </div>
          </div>

          <div className="min-w-0 rounded-xl border border-ink/10 bg-white p-4">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-ulf" aria-hidden="true" />
              <p className="text-[0.95rem] font-semibold text-ink">Email this pack</p>
            </div>
            {!config.integrations.emailEndpoint && (
              <div className="mt-2.5 rounded-lg bg-amber-400/15 px-3 py-2.5 text-[0.82rem] leading-relaxed text-amber-900">
                No endpoint yet, so sending is off. Nodemailer runs on your server: start{" "}
                <code className="rounded bg-white/60 px-1">server/send-donor-pack.mjs</code> and{" "}
                <button type="button" onClick={onOpenIntegrations} className="font-semibold underline underline-offset-2">
                  add the URL in Integrations
                </button>
                .
              </div>
            )}
            <div className="mt-3 space-y-3">
              <Labeled label="To">
                <input className={`${inputCls} !py-2`} type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="donor@example.com" />
              </Labeled>
              <Labeled label="Subject">
                <input className={`${inputCls} !py-2`} value={subject} onChange={(e) => setSubject(e.target.value)} />
              </Labeled>
              <Labeled label="Message">
                <textarea rows={6} className={`${inputCls} !py-2 !text-[0.88rem]`} value={message} onChange={(e) => setMessage(e.target.value)} />
              </Labeled>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <AdminButton size="sm" onClick={() => void send()} disabled={sending || !config.integrations.emailEndpoint}>
                <Mail className="h-3.5 w-3.5" aria-hidden="true" /> {sending ? "Sending..." : sent ? "Send again" : "Send with Nodemailer"}
              </AdminButton>
              <a
                href={mailto}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ink/15 px-3.5 text-[0.83rem] font-medium text-ink/75 transition-colors hover:border-ink/30 hover:text-ink"
              >
                Open mail app
              </a>
            </div>
            <p className="mt-3 text-[0.78rem] leading-relaxed text-ink/45">
              The mail app route needs you to attach the downloaded PDF yourself. The server route attaches it automatically.
              {sent && " Last send succeeded."}
            </p>
            {sent && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#1f7a4f]/10 px-3 py-2 text-[0.84rem] font-medium text-[#1f7a4f]">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" /> Sent to {to} with the PDF attached.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

