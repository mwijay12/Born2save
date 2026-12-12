import { Download, FileText, Rocket } from "lucide-react";
import { AdminButton, Panel, Pill } from "./ui";
import { DECISIONS, PALETTE, PRINCIPLES, STILL_NEEDED, guideAsText } from "@/lib/siteGuide";
import { useSiteConfig, storageBytes } from "@/lib/siteConfig";
import { useDonors } from "@/lib/donors";

/**
 * A client-facing explanation of the design, shown inside the studio so the reasoning travels with
 * the project rather than sitting in a forgotten PDF.
 */
export function SiteGuidePanel() {
  const config = useSiteConfig();
  const donors = useDonors();
  const emailReady = Boolean(config.integrations.emailEndpoint);
  const firebaseReady = Boolean(config.integrations.firebase.projectId);
  const customImages = Object.keys(config.images).length;

  const download = () => {
    const blob = new Blob([guideAsText()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ULF-site-guide.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-ink/10 bg-white/75 p-5 md:p-6">
        <p className="text-[0.78rem] font-semibold tracking-[0.14em] text-signal uppercase">Why this way</p>
        <h2 className="font-display mt-1 text-[1.6rem] leading-tight font-semibold tracking-[-0.025em]">
          A short brief the foundation can keep.
        </h2>
        <p className="mt-2 max-w-[68ch] text-[0.98rem] leading-relaxed text-ink/65">
          Every choice here is deliberate and reversible. Nothing is hidden: if something should change,
          this page explains what was decided and what it would cost to do differently.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <AdminButton size="sm" variant="outline" onClick={download}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download the brief
          </AdminButton>
          <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ink/15 bg-white/70 px-3.5 text-[0.83rem] font-medium text-ink/60">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" /> The full version is in the repository
          </span>
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.78rem] text-ink/45">
          <span>Read online:</span>
          <a href="/DESIGN-RATIONALE.md" target="_blank" rel="noreferrer" className="font-medium text-ulf underline decoration-ulf/30 underline-offset-2 hover:text-signal">
            the design note
          </a>
          <a href="/OPERATIONS.md" target="_blank" rel="noreferrer" className="font-medium text-ulf underline decoration-ulf/30 underline-offset-2 hover:text-signal">
            how to run the studio
          </a>
          <span>(also in <code className="rounded bg-ink/5 px-1 py-0.5">docs/</code>)</span>
        </p>
      </div>

      <Panel title="The principles" description="The reasoning behind the look, in plain language.">
        <ol className="space-y-4">
          {PRINCIPLES.map((p, i) => (
            <li key={p.title} className="flex gap-3.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ulf/10 font-display text-[0.82rem] font-semibold text-ulf">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="text-[0.98rem] font-semibold leading-snug text-ink">{p.title}</p>
                <p className="mt-1 max-w-[70ch] text-[0.9rem] leading-relaxed text-ink/60">{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel
        title="Colour, with a rule for each"
        description="The palette comes from the badge and the step-and-repeat banner. The discipline is what keeps it from feeling loud."
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PALETTE.map((c) => (
            <div key={c.name} className="overflow-hidden rounded-xl border border-ink/10 bg-white">
              <div
                className="flex h-20 items-end justify-between p-3"
                style={{ background: c.hex, color: c.text }}
              >
                <span className="text-[0.82rem] font-semibold">{c.name}</span>
                <span className="font-mono text-[0.7rem] opacity-70">{c.hex}</span>
              </div>
              <div className="p-3">
                <p className="text-[0.82rem] leading-relaxed text-ink/65">{c.role}</p>
                {c.dark !== c.hex && <p className="mt-1.5 font-mono text-[0.68rem] text-ink/40">dark mode: {c.dark}</p>}
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        title="What the foundation might have expected differently"
        description="These are the decisions most likely to be questioned. Each one can be revisited, but with the trade-off known."
      >
        <div className="space-y-2.5">
          {DECISIONS.map((d) => (
            <div key={d.expected} className="rounded-xl border border-ink/10 bg-white p-4">
              <div className="grid gap-3 md:grid-cols-[1fr_1fr_1.4fr] md:gap-5">
                <div>
                  <p className="text-[0.7rem] font-semibold tracking-[0.1em] text-ink/40 uppercase">The obvious route</p>
                  <p className="mt-1 text-[0.9rem] leading-snug text-ink/65">{d.expected}</p>
                </div>
                <div>
                  <p className="text-[0.7rem] font-semibold tracking-[0.1em] text-ulf uppercase">What this site does</p>
                  <p className="mt-1 text-[0.9rem] font-medium leading-snug text-ink">{d.did}</p>
                </div>
                <div>
                  <p className="text-[0.7rem] font-semibold tracking-[0.1em] text-signal uppercase">Why</p>
                  <p className="mt-1 text-[0.88rem] leading-relaxed text-ink/60">{d.why}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="What the site still needs" description="Until these arrive, the page says less rather than inventing more.">
          <ul className="space-y-2.5">
            {STILL_NEEDED.map((item) => (
              <li key={item} className="flex gap-2.5 text-[0.9rem] leading-relaxed text-ink/70">
                <span className="mt-1.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Where this is up to" description="Honest status, computed from this browser's settings.">
          <ul className="space-y-3">
            <StatusRow label="Photographs replaced" value={`${customImages} of 12 custom`} done={customImages > 0} />
            <StatusRow label="Donor records kept" value={`${donors.length} record${donors.length === 1 ? "" : "s"}`} done={donors.length > 0} />
            <StatusRow label="Email endpoint" value={emailReady ? "Connected" : "Not configured"} done={emailReady} />
            <StatusRow label="Firebase" value={firebaseReady ? "Details saved" : "Not connected"} done={firebaseReady} />
            <StatusRow label="Studio sign-in" value="Not yet — preview only" done={false} />
          </ul>
          <div className="mt-4 rounded-xl bg-mist p-3.5">
            <p className="flex items-center gap-2 text-[0.85rem] font-semibold text-ink">
              <Rocket className="h-4 w-4 text-ulf" aria-hidden="true" /> Publish checklist
            </p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-[0.83rem] leading-relaxed text-ink/65">
              <li>Push the repository to GitHub (steps in README.md).</li>
              <li>Import it on Vercel and add the SMTP variables and admin token.</li>
              <li>Open Integrations and paste the deployed endpoint.</li>
              <li>Replace the Pexels stand-ins with the foundation&apos;s photographs.</li>
              <li>Connect Firebase Auth before sharing the studio link.</li>
            </ol>
          </div>
          <p className="mt-3 text-[0.78rem] text-ink/45">{Math.round(storageBytes() / 1024)} KB stored in this browser.</p>
        </Panel>
      </div>
    </div>
  );
}

function StatusRow({ label, value, done }: { label: string; value: string; done: boolean }) {
  return (
    <li className="flex items-center justify-between gap-3 border-b border-ink/8 pb-2.5 last:border-0 last:pb-0">
      <span className="text-[0.9rem] text-ink/70">{label}</span>
      <Pill tone={done ? "green" : "amber"}>{value}</Pill>
    </li>
  );
}
