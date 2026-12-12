import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Download,
  Image as ImageIcon,
  Images,
  Lock,
  RefreshCw,
  Save,
  Settings2,
  SlidersHorizontal,
  Upload,
  BookOpen,
  Users,
} from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { AdminButton, Labeled, Panel, Pill, Toast, inputCls, type ToastMessage } from "./ui";
import { DonorsPanel } from "./DonorsPanel";
import { SiteGuidePanel } from "./SiteGuidePanel";
import {
  IMAGE_SLOTS,
  exportConfig,
  fileToDataUrl,
  imageOf,
  importConfig,
  removeGalleryItem,
  setImage,
  siteStore,
  storageBytes,
  updateGallery,
  updateIntegrations,
  updateOrg,
  useSiteConfig,
  type GalleryItem,
  type ImageKey,
  type Org,
} from "@/lib/siteConfig";
import { downloadPartnershipPack } from "@/lib/pdf";

type Tab = "images" | "gallery" | "donors" | "settings" | "integrations" | "guide";

const TABS: { id: Tab; label: string; icon: typeof ImageIcon }[] = [
  { id: "images", label: "Site photos", icon: ImageIcon },
  { id: "gallery", label: "Moments gallery", icon: Images },
  { id: "donors", label: "Donors & PDFs", icon: Users },
  { id: "settings", label: "Organisation", icon: Settings2 },
  { id: "integrations", label: "Integrations", icon: SlidersHorizontal },
  { id: "guide", label: "Guide", icon: BookOpen },
];

const POSITIONS = [
  ["50% 50%", "Centre"],
  ["50% 25%", "Top"],
  ["50% 75%", "Bottom"],
  ["25% 50%", "Left"],
  ["75% 50%", "Right"],
  ["50% 15%", "Faces, high"],
  ["50% 35%", "Faces, upper"],
] as const;

export default function AdminApp() {
  const config = useSiteConfig();
  const [entered, setEntered] = useState(false);
  const [tab, setTab] = useState<Tab>("images");
  const [toast, setToast] = useState<ToastMessage>(null);

  useEffect(() => {
    document.title = `Content studio · ${config.org.name}`;
    return () => {
      document.title = `${config.org.name} | ${config.org.tagline}`;
    };
  }, [config.org.name, config.org.tagline]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const notify = (kind: "ok" | "error", text: string) => setToast({ kind, text });

  if (!entered) return <Gate org={config.org.name} tagline={config.org.tagline} onEnter={() => setEntered(true)} />;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-[90] border-b border-ink/10 bg-[var(--nav)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-3 md:px-8">
          <div className="flex items-center gap-3">
            <LogoMark size={38} />
            <div className="leading-tight">
              <p className="font-display text-[1.02rem] font-semibold tracking-[-0.02em]">Content studio</p>
              <p className="text-[0.78rem] text-ink/55">Unconditional Love Foundation</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="#top"
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[0.88rem] font-medium text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              View site
            </a>
            <span className="hidden items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1.5 text-[0.76rem] font-semibold text-amber-800 sm:inline-flex">
              <Lock className="h-3 w-3" aria-hidden="true" /> Local preview
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-6 md:px-8 lg:grid-cols-[232px_1fr] lg:gap-8 lg:py-10">
        <nav aria-label="Studio sections" className="lg:sticky lg:top-24 lg:self-start">
          <div aria-label="Studio sections" className="fixed inset-x-0 bottom-0 z-[95] flex justify-around gap-1 border-t border-ink/10 bg-[var(--nav)] px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:static lg:z-auto lg:flex-col lg:justify-start lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex flex-1 shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-center text-[0.68rem] font-medium transition-colors sm:text-[0.8rem] lg:flex-none lg:flex-row lg:justify-start lg:gap-2.5 lg:px-3.5 lg:py-2.5 lg:text-left lg:text-[0.92rem] ${
                    active ? "bg-ulf text-white shadow-[0_8px_20px_-12px_rgba(11,46,138,0.8)]" : "text-ink/65 hover:bg-ink/5 hover:text-ink"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] lg:h-4 lg:w-4" aria-hidden="true" />
                  <span>{t.id === "gallery" ? "Gallery" : t.id === "donors" ? "Donors" : t.id === "images" ? "Photos" : t.id === "settings" ? "Details" : t.id === "guide" ? "Guide" : t.label}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-5 hidden rounded-2xl border border-ink/10 bg-white/50 p-4 text-[0.82rem] leading-relaxed text-ink/60 lg:block">
            <p className="font-semibold text-ink">Where this is saved</p>
            <p className="mt-1">
              In this browser, for now. Export the JSON before switching computers. Firebase will take over this job.
            </p>
            <p className="mt-3 font-medium text-ink/80">{Math.round(storageBytes() / 1024)} KB used</p>
          </div>
        </nav>

        <main className="min-w-0 pb-24 lg:pb-0">
          <div className="mb-6 flex flex-col gap-1">
            <p className="text-[0.78rem] font-semibold tracking-[0.14em] text-signal uppercase">
              {TABS.find((t) => t.id === tab)?.label}
            </p>
            <h1 className="font-display text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.05] font-semibold tracking-[-0.03em]">
              {tab === "images" && "Every picture on the site."}
              {tab === "gallery" && "The moments slider."}
              {tab === "donors" && "People who stand with you."}
              {tab === "settings" && "Your organisation, everywhere."}
              {tab === "integrations" && "Connect what comes next."}
              {tab === "guide" && "Why the site looks this way."}
            </h1>
            <p className="max-w-[64ch] text-[0.98rem] leading-relaxed text-ink/60">
              {tab === "images" && "Upload or link a photo for each place it appears. Changes show on the live page immediately."}
              {tab === "gallery" && "Five frames, with the title and caption that rise over each one."}
              {tab === "donors" && "Keep a record of prospects and gifts, then produce a branded PDF or email it."}
              {tab === "settings" && "Name, phone and giving details feed the footer, the contact section and every PDF."}
              {tab === "integrations" && "Nodemailer for email, Firebase for sign-in and storage. Nothing invented: you provide the credentials."}
              {tab === "guide" && "The reasoning behind the colour, type, photographs and contact flow — written for the foundation, not for developers."}
            </p>
          </div>

          {tab === "images" && <ImagesPanel notify={notify} />}
          {tab === "gallery" && <GalleryPanel notify={notify} />}
          {tab === "donors" && <DonorsPanel notify={notify} onOpenIntegrations={() => setTab("integrations")} />}
          {tab === "settings" && <SettingsPanel notify={notify} />}
          {tab === "integrations" && <IntegrationsPanel notify={notify} />}
          {tab === "guide" && <SiteGuidePanel />}

          <footer className="mt-10 flex flex-col gap-2 border-t border-ink/10 pt-5 pb-4 text-[0.82rem] leading-relaxed text-ink/50 sm:flex-row sm:items-center sm:justify-between">
            <p>Preview build. The panel is not authenticated; connect Firebase Auth before publishing it.</p>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 font-medium text-ink/70 underline decoration-ink/20 underline-offset-4 hover:text-signal"
              onClick={() => {
                const blob = new Blob([exportConfig()], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "ulf-site-config.json";
                a.click();
                URL.revokeObjectURL(url);
                notify("ok", "Site settings exported.");
              }}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export everything
            </button>
          </footer>
        </main>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Gate: an honest door, not fake authentication                       */
/* ------------------------------------------------------------------ */

function Gate({ org, tagline, onEnter }: { org: string; tagline: string; onEnter: () => void }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-night px-4 py-16 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(11,46,138,0.85),transparent_60%),radial-gradient(ellipse_at_80%_90%,rgba(224,55,47,0.35),transparent_55%)]" />
      <div className="relative w-full max-w-xl">
        <div className="flex items-center gap-4">
          <LogoMark tone="white" cavity="#06112c" size={64} />
          <div>
            <p className="font-display text-[1.4rem] leading-tight font-semibold tracking-[-0.02em]">{org}</p>
            <p className="text-[0.8rem] tracking-[0.18em] text-white/50 uppercase">{tagline}</p>
          </div>
        </div>
        <h1 className="font-display mt-10 text-[clamp(2.2rem,5.5vw,3.4rem)] leading-[0.98] font-semibold tracking-[-0.035em]">
          Content studio.
        </h1>
        <p className="mt-4 max-w-md text-[1.05rem] leading-relaxed text-white/75">
          Change every photograph, keep the donor record, and produce a branded PDF in one place.
        </p>

        <div className="mt-8 rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-md">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
            <div>
              <p className="font-semibold text-white">This preview is not locked.</p>
              <p className="mt-1 text-[0.92rem] leading-relaxed text-white/65">
                Sign-in is deliberately not faked. Until Firebase Auth is connected in Integrations, anyone with this link
                can edit. Use it on your own device, and export before clearing the browser.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <AdminButton onClick={onEnter} className="!bg-white !text-night hover:!bg-white/90">
              Open the studio
            </AdminButton>
            <a
              href="#top"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-[0.92rem] font-medium text-white/80 transition-colors hover:border-white/60 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to the site
            </a>
          </div>
        </div>

        <p className="mt-6 text-[0.82rem] leading-relaxed text-white/40">
          Nodemailer is set up on the server endpoint, not in the browser. Firebase fields are ready in Integrations.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Images                                                              */
/* ------------------------------------------------------------------ */

function ImagesPanel({ notify }: { notify: (kind: "ok" | "error", text: string) => void }) {
  const config = useSiteConfig();
  const groups = [...new Set(IMAGE_SLOTS.map((s) => s.group))];
  const [busy, setBusy] = useState<ImageKey | null>(null);
  const fileImport = useRef<HTMLInputElement>(null);

  const upload = async (key: ImageKey, file: File | undefined) => {
    if (!file) return;
    setBusy(key);
    try {
      const src = await fileToDataUrl(file, key === "hero" || key === "belief" ? 2000 : 1400);
      const result = setImage(key, { src });
      if (!result.ok) notify("error", result.error ?? "That could not be saved.");
      else notify("ok", "Photo updated. It is live on the site.");
    } catch (error) {
      notify("error", error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setBusy(null);
    }
  };

  const importJson = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const result = importConfig(text);
    notify(result.ok ? "ok" : "error", result.ok ? "Site configuration imported." : (result.error ?? "Import failed."));
  };

  return (
    <div className="space-y-6">
      <Panel
        title="Site photography"
        description="Uploads are resized and compressed before they are stored, so pages stay quick. A link to a hosted image works too."
        actions={
          <>
            <input
              ref={fileImport}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => void importJson(e.target.files?.[0])}
            />
            <AdminButton size="sm" variant="outline" onClick={() => fileImport.current?.click()}>
              <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Import
            </AdminButton>
            <AdminButton
              size="sm"
              variant="ghost"
              onClick={() => {
                const blob = new Blob([exportConfig()], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "ulf-site-config.json";
                a.click();
                URL.revokeObjectURL(url);
                notify("ok", "Exported. Keep this file safe.");
              }}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export
            </AdminButton>
          </>
        }
      >
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl bg-mist px-4 py-3 text-[0.85rem] text-ink/65">
          <span className="font-semibold text-ink">{Math.round(storageBytes() / 1024)} KB</span> stored in this browser
          <span className="h-3 w-px bg-ink/15" />
          <span>Photos from Pexels are stand-ins. Replace them with the foundation&apos;s own.</span>
        </div>

        {groups.map((group) => (
          <div key={group} className="mt-7 first:mt-0">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="font-display text-[0.95rem] font-semibold tracking-[0.12em] text-ink/50 uppercase">{group}</h3>
              <span className="text-[0.78rem] text-ink/40">
                {IMAGE_SLOTS.filter((s) => s.group === group && config.images[s.key]).length} changed
              </span>
            </div>
            <div className={`grid gap-4 ${group === "Statement" ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}`}>
              {IMAGE_SLOTS.filter((s) => s.group === group).map((slot) => {
                const image = imageOf(config, slot.key);
                const custom = config.images[slot.key];
                const inputId = `file-${slot.key}`;
                return (
                  <article key={slot.key} className="flex flex-col rounded-2xl border border-ink/10 bg-white p-3.5">
                    <div className={`relative overflow-hidden rounded-xl bg-ink/5 ${slot.wide ? "aspect-[16/9]" : slot.key === "favicon" ? "aspect-square max-h-40" : "aspect-[4/3]"}`}>
                      <img
                        src={image.src}
                        alt=""
                        className={`h-full w-full ${slot.key === "favicon" ? "object-contain p-6" : "object-cover"}`}
                        style={{ objectPosition: image.position ?? "50% 50%" }}
                      />
                      <div className="absolute top-2 left-2 flex gap-1.5">
                        <span className={`rounded-full px-2 py-1 text-[0.7rem] font-semibold backdrop-blur ${custom ? "bg-ulf text-white" : "bg-white/85 text-ink/70"}`}>
                          {custom ? "Custom" : "Default"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[0.93rem] font-semibold text-ink">{slot.label}</p>
                        <p className="mt-0.5 text-[0.78rem] leading-relaxed text-ink/50">{slot.hint}</p>
                      </div>
                      <span className="shrink-0 rounded-md bg-ink/5 px-1.5 py-1 font-mono text-[0.65rem] text-ink/45">{slot.aspect}</span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <input
                        id={inputId}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          void upload(slot.key, e.target.files?.[0]);
                          e.currentTarget.value = "";
                        }}
                      />
                      <label
                        htmlFor={inputId}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-ulf px-3.5 text-[0.83rem] font-medium text-white transition-colors hover:bg-[#08256f]"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        {busy === slot.key ? "Working..." : "Upload"}
                      </label>
                      {custom && (
                        <AdminButton
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setImage(slot.key, null);
                            notify("ok", "Back to the original photo.");
                          }}
                        >
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
                        </AdminButton>
                      )}
                    </div>

                    <details className="mt-3 border-t border-ink/8 pt-2">
                      <summary className="cursor-pointer text-[0.8rem] font-medium text-ink/55 hover:text-ink">
                        Link, alt text and focal point
                      </summary>
                      <div className="mt-2.5 space-y-2.5">
                        <Labeled label="Image URL" hint="Or paste a hosted link">
                          <input
                            className={`${inputCls} !py-2 !text-[0.85rem]`}
                            value={image.src.startsWith("data:") ? "" : image.src}
                            placeholder={image.src.startsWith("data:") ? "Uploaded file in use" : "https://..."}
                            onChange={(e) => {
                              if (!e.target.value) return;
                              const result = setImage(slot.key, { src: e.target.value });
                              if (!result.ok) notify("error", result.error ?? "Could not save.");
                            }}
                          />
                        </Labeled>
                        <Labeled label="Alt text">
                          <input
                            className={`${inputCls} !py-2 !text-[0.85rem]`}
                            value={image.alt}
                            onChange={(e) => setImage(slot.key, { alt: e.target.value })}
                          />
                        </Labeled>
                        <Labeled label="Focal point">
                          <select
                            className={`${inputCls} !py-2 !text-[0.85rem]`}
                            value={image.position ?? "50% 50%"}
                            onChange={(e) => setImage(slot.key, { position: e.target.value })}
                          >
                            {POSITIONS.map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </Labeled>
                      </div>
                    </details>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Gallery                                                             */
/* ------------------------------------------------------------------ */

function GalleryPanel({ notify }: { notify: (kind: "ok" | "error", text: string) => void }) {
  const config = useSiteConfig();
  const [busy, setBusy] = useState<string | null>(null);

  const upload = async (item: GalleryItem, file: File | undefined) => {
    if (!file) return;
    setBusy(item.id);
    try {
      const src = await fileToDataUrl(file, 1800);
      const result = updateGallery({ ...item, src });
      if (!result.ok) notify("error", result.error ?? "Could not save.");
      else notify("ok", "Moment updated.");
    } catch (error) {
      notify("error", error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <Panel
      title="Moments that keep us going"
      description="These five frames run in the WebGL slider. A wide 3:2 crop is best; the title and caption sit bottom left."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {config.gallery.map((item, index) => {
          const inputId = `gallery-${item.id}`;
          return (
            <article key={item.id} className="rounded-2xl border border-ink/10 bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <Pill tone="blue">Frame {index + 1}</Pill>
                <button
                  type="button"
                  onClick={() => {
                    if (!window.confirm("Remove this moment from the slider?")) return;
                    removeGalleryItem(item.id);
                    notify("ok", "Moment removed.");
                  }}
                  className="rounded-full px-2 py-1 text-[0.78rem] font-medium text-ink/40 hover:bg-signal/10 hover:text-signal"
                >
                  Remove
                </button>
              </div>
              <div className="mt-2 aspect-[16/9] overflow-hidden rounded-xl bg-ink/5">
                {item.src ? (
                  <img src={item.src} alt="" className="h-full w-full object-cover" style={{ objectPosition: item.position ?? "50% 50%" }} />
                ) : (
                  <div className="flex h-full items-center justify-center text-[0.85rem] text-ink/40">No photo yet</div>
                )}
              </div>
              <div className="mt-3 space-y-2.5">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Labeled label="Title">
                    <input className={`${inputCls} !py-2`} value={item.title} onChange={(e) => updateGallery({ ...item, title: e.target.value })} />
                  </Labeled>
                  <Labeled label="Caption">
                    <input className={`${inputCls} !py-2`} value={item.caption} onChange={(e) => updateGallery({ ...item, caption: e.target.value })} />
                  </Labeled>
                </div>
                <Labeled label="Alt text" hint="Describe the photo for screen readers">
                  <input className={`${inputCls} !py-2`} value={item.alt} onChange={(e) => updateGallery({ ...item, alt: e.target.value })} />
                </Labeled>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    id={inputId}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void upload(item, e.target.files?.[0]);
                      e.currentTarget.value = "";
                    }}
                  />
                  <label
                    htmlFor={inputId}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-ulf px-3.5 text-[0.83rem] font-medium text-white hover:bg-[#08256f]"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" /> {busy === item.id ? "Working..." : "Replace photo"}
                  </label>
                  <select
                    aria-label="Focal point"
                    className="min-h-9 rounded-full border border-ink/15 bg-white px-3 text-[0.83rem] text-ink"
                    value={item.position ?? "50% 50%"}
                    onChange={(e) => updateGallery({ ...item, position: e.target.value })}
                  >
                    {POSITIONS.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Organisation                                                        */
/* ------------------------------------------------------------------ */

const ORG_FIELDS: { key: keyof Org; label: string; placeholder: string; hint?: string }[] = [
  { key: "name", label: "Official name", placeholder: "Unconditional Love Foundation" },
  { key: "tagline", label: "Tagline", placeholder: "Born2SaveLife" },
  { key: "phone", label: "Phone", placeholder: "0747 629 654", hint: "Shown in the header, contact and every PDF" },
  { key: "email", label: "Email", placeholder: "hello@yourdomain.org", hint: "Only shown once you fill it in" },
  { key: "location", label: "Location", placeholder: "District, region, country" },
  { key: "registration", label: "Registration number", placeholder: "Optional", hint: "Printed on the PDF only if given" },
  { key: "website", label: "Website", placeholder: "https://...", hint: "Optional" },
];

function SettingsPanel({ notify }: { notify: (kind: "ok" | "error", text: string) => void }) {
  const config = useSiteConfig();
  const [draft, setDraft] = useState<Org>(config.org);

  useEffect(() => setDraft(config.org), [config.org]);

  const save = () => {
    const result = updateOrg(draft);
    notify(result.ok ? "ok" : "error", result.ok ? "Organisation details saved across the site." : (result.error ?? "Could not save."));
  };

  return (
    <div className="space-y-6">
      <Panel
        title="Organisation"
        description="These values replace the hardcoded details in the header, footer, contact section and PDFs."
        actions={
          <AdminButton onClick={save} size="sm">
            <Save className="h-3.5 w-3.5" aria-hidden="true" /> Save changes
          </AdminButton>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {ORG_FIELDS.map((field) => (
            <Labeled key={field.key} label={field.label} hint={field.hint} className={field.key === "name" ? "sm:col-span-2" : ""}>
              <input
                className={inputCls}
                value={String(draft[field.key] ?? "")}
                placeholder={field.placeholder}
                onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
              />
            </Labeled>
          ))}
          <Labeled label="Default currency">
            <select
              className={inputCls}
              value={draft.currency}
              onChange={(e) => setDraft({ ...draft, currency: e.target.value as Org["currency"] })}
            >
              {["TZS", "USD", "EUR", "GBP"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Labeled>
        </div>
      </Panel>

      <Panel
        title="Giving details"
        description="Optional. If you add a bank account it is printed in the donor PDF so a supporter can pay directly. Leave it blank and the pack asks them to call instead."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Labeled label="Bank name">
            <input className={inputCls} value={draft.bankName} placeholder="e.g. NMB" onChange={(e) => setDraft({ ...draft, bankName: e.target.value })} />
          </Labeled>
          <Labeled label="Account or paybill">
            <input className={inputCls} value={draft.bankAccount} placeholder="Account number" onChange={(e) => setDraft({ ...draft, bankAccount: e.target.value })} />
          </Labeled>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <AdminButton onClick={save}>
            <Save className="h-4 w-4" aria-hidden="true" /> Save giving details
          </AdminButton>
          <AdminButton
            variant="outline"
            onClick={() => {
              void downloadPartnershipPack(config).then(() => notify("ok", "Partnership pack downloaded."));
            }}
          >
            <Download className="h-4 w-4" aria-hidden="true" /> Preview partnership pack
          </AdminButton>
        </div>
        <p className="mt-4 text-[0.82rem] leading-relaxed text-ink/50">
          The PDF never invents a registration number, address or bank account. Empty fields are simply left out.
        </p>
      </Panel>

      <Panel title="Reset" description="Take every photo back to the original and clear the local changes. Donor records are not touched.">
        <AdminButton
          variant="danger"
          onClick={() => {
            if (!window.confirm("Reset all site images and details to their originals?")) return;
            siteStore.resetAll();
            notify("ok", "Site reset to its original settings.");
          }}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" /> Reset site settings
        </AdminButton>
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Integrations                                                        */
/* ------------------------------------------------------------------ */

function IntegrationsPanel({ notify }: { notify: (kind: "ok" | "error", text: string) => void }) {
  const config = useSiteConfig();
  const [endpoint, setEndpoint] = useState(config.integrations.emailEndpoint);
  const [token, setToken] = useState(config.integrations.adminToken);
  const [fb, setFb] = useState(config.integrations.firebase);
  const [checking, setChecking] = useState(false);

  const saveEmail = () => {
    const result = updateIntegrations({ emailEndpoint: endpoint.trim(), adminToken: token.trim() });
    notify(result.ok ? "ok" : "error", result.ok ? "Email endpoint saved." : (result.error ?? "Could not save."));
  };

  const saveFirebase = () => {
    const result = updateIntegrations({ firebase: fb });
    notify(result.ok ? "ok" : "error", result.ok ? "Firebase details saved on this device." : (result.error ?? "Could not save."));
  };

  const checkEndpoint = async () => {
    if (!endpoint.trim()) return notify("error", "Add the endpoint URL first.");
    setChecking(true);
    try {
      const response = await fetch(endpoint.trim(), {
        method: "OPTIONS",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (response.ok || response.status === 204) notify("ok", "Endpoint answered. Send a pack from the Donors tab to finish the test.");
      else notify("error", `Endpoint answered with ${response.status}. Check CORS and the route.`);
    } catch {
      notify("error", "Could not reach it. Is the server running and CORS open?");
    } finally {
      setChecking(false);
    }
  };

  const firebaseReady = Boolean(fb.apiKey && fb.projectId);
  const connected = Boolean(config.integrations.emailEndpoint);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-[1.05rem] font-semibold">Email delivery</p>
            <Pill tone={connected ? "green" : "amber"}>{connected ? "Configured" : "Not configured"}</Pill>
          </div>
          <p className="mt-2 text-[0.88rem] leading-relaxed text-ink/60">
            Nodemailer lives on the server, never in the browser, so your SMTP password is never shipped to visitors.
          </p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-[1.05rem] font-semibold">Firebase</p>
            <Pill tone={firebaseReady ? "green" : "amber"}>{firebaseReady ? "Details saved" : "Not connected"}</Pill>
          </div>
          <p className="mt-2 text-[0.88rem] leading-relaxed text-ink/60">
            For sign-in and a shared database. The SDK is intentionally not loaded yet, so credentials here only prime the
            switch.
          </p>
        </div>
      </div>

      <Panel
        title="Email endpoint"
        description="Run server/send-donor-pack.mjs with your SMTP details, then paste its URL here. The admin sends the PDF as base64 and Nodemailer attaches it."
        actions={
          <AdminButton size="sm" onClick={saveEmail}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" /> Save
          </AdminButton>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Labeled label="Endpoint URL" hint="POST, returns { ok: true }">
            <input className={inputCls} value={endpoint} onChange={(e) => setEndpoint(e.target.value)} placeholder="https://yourdomain.org/api/send-donor-pack" />
          </Labeled>
          <Labeled label="Admin token" hint="Optional; matched against ADMIN_TOKEN">
            <input className={inputCls} type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="A long random string" />
          </Labeled>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <AdminButton variant="outline" onClick={() => void checkEndpoint()} disabled={checking}>
            {checking ? "Checking..." : "Check connection"}
          </AdminButton>
          <p className="text-[0.82rem] text-ink/50">The code and the full setup are in <code className="rounded bg-ink/5 px-1.5 py-0.5">server/README.md</code>.</p>
        </div>
      </Panel>

      <Panel
        title="Firebase project"
        description="Paste the web app config from Firebase console → Project settings. These are public identifiers, not secrets; access is protected by Security Rules."
        actions={
          <AdminButton size="sm" onClick={saveFirebase}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" /> Save
          </AdminButton>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Labeled label="Project ID">
            <input className={inputCls} value={fb.projectId} onChange={(e) => setFb({ ...fb, projectId: e.target.value })} placeholder="your-project" />
          </Labeled>
          <Labeled label="Auth domain">
            <input className={inputCls} value={fb.authDomain} onChange={(e) => setFb({ ...fb, authDomain: e.target.value })} placeholder="your-project.firebaseapp.com" />
          </Labeled>
          <Labeled label="Web API key" className="sm:col-span-2">
            <input className={inputCls} value={fb.apiKey} onChange={(e) => setFb({ ...fb, apiKey: e.target.value })} placeholder="AIza..." />
          </Labeled>
        </div>
        <div className="mt-5 rounded-xl bg-mist p-4 text-[0.86rem] leading-relaxed text-ink/70">
          <p className="font-semibold text-ink">When you are ready, in order:</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Create the Firebase project and enable Email/Password auth; add the studio URL as an authorised domain.</li>
            <li>Create Firestore collections <code>site/images</code>, <code>site/org</code> and <code>donors</code>.</li>
            <li>Replace the localStorage stores in <code>src/lib/siteConfig.ts</code> and <code>src/lib/donors.ts</code> with Firestore reads; they already expose one snapshot and subscribe shape.</li>
            <li>Gate the studio with Firebase Auth before making the link public.</li>
          </ol>
        </div>
      </Panel>
    </div>
  );
}
