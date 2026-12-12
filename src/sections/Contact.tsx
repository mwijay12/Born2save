import { useEffect, useRef, useState } from "react";
import { Check, Heart, MessageCircle, Phone } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useSiteConfig, digits, whatsapp } from "@/lib/siteConfig";
import { MaskText } from "@/components/MaskText";
import { Button } from "@/components/Button";

/** The three checks under the fields, shown while you type rather than after you send. */
function FieldState({ ok, hint }: { ok: boolean; hint: string }) {
  return (
    <span className={`field-state ${ok ? "field-ok" : ""}`} aria-live="polite">
      <Check className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{hint}</span>
    </span>
  );
}

/** A few sparks when a message goes out: a small moment of celebration. */
function Celebration() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const dots = el.querySelectorAll(".spark");
      gsap.fromTo(
        dots,
        { x: 0, y: 0, scale: 0, opacity: 1 },
        {
          x: () => gsap.utils.random(-150, 150),
          y: () => gsap.utils.random(-130, 60),
          scale: () => gsap.utils.random(0.6, 1.3),
          opacity: 0,
          duration: 1.1,
          ease: "power2.out",
          stagger: 0.03,
        }
      );
    }, host);
    return () => ctx.revert();
  }, []);

  const colors = ["#e0372f", "#ffffff", "#7de2a8", "#8fb3e8"];
  return (
    <div ref={host} aria-hidden="true" className="pointer-events-none absolute top-6 left-6 h-0 w-0">
      {colors.concat(colors).map((c, i) => (
        <span key={i} className="spark absolute block h-2 w-2 rounded-full" style={{ background: c }} />
      ))}
    </div>
  );
}

function ContactForm() {
  const { org } = useSiteConfig();
  const [name, setName] = useState("");
  const [reach, setReach] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const nameOk = name.trim().length >= 2;
  const reachOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reach.trim()) || /^[\d\s+()-]{7,}$/.test(reach.trim());
  const msgOk = message.trim().length >= 12;
  const ready = nameOk && reachOk && msgOk;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    const text = ["Hello Unconditional Love Foundation,", "", `My name is ${name.trim()}.`, `Reach me on: ${reach.trim()}`, "", message.trim()].join("\n");
    window.open(whatsapp(org.phone, text), "_blank", "noopener,noreferrer");
    setSent(true);
  };

  if (sent) {
    return (
      <div className="relative overflow-hidden rounded-[2rem] bg-white/10 p-8 ring-1 ring-white/20 md:p-10" role="status">
        <Celebration />
        <Heart className="h-8 w-8 text-[#ff8f86]" aria-hidden="true" />
        <h3 className="font-serif mt-5 text-3xl leading-tight">Thank you, {name.trim().split(" ")[0] || "friend"}.</h3>
        <p className="mt-3 max-w-md leading-relaxed text-white/80">
          Your message is ready in WhatsApp. If it did not open, call us on{" "}
          <a href={`tel:${digits(org.phone)}`} className="font-semibold underline underline-offset-4">
            {org.phone}
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setName("");
            setReach("");
            setMessage("");
          }}
          className="mt-6 text-[1rem] font-semibold underline underline-offset-4"
        >
          Write another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} data-cursor-mode="native" className="space-y-5" noValidate>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="block">
          <span className="text-[1rem] font-medium text-white/80">Your name</span>
          <input
            className="field"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            aria-describedby="name-state"
          />
          <span id="name-state">
            <FieldState ok={nameOk} hint={nameOk ? "Ready" : "Two letters at least"} />
          </span>
        </label>
        <label className="block">
          <span className="text-[1rem] font-medium text-white/80">Phone or email</span>
          <input
            className="field"
            name="reach"
            autoComplete="email"
            value={reach}
            onChange={(e) => setReach(e.target.value)}
            placeholder="How can we reach you?"
            aria-describedby="reach-state"
          />
          <span id="reach-state">
            <FieldState ok={reachOk} hint={reachOk ? "We can reach you" : "A number or an address"} />
          </span>
        </label>
      </div>
      <label className="block">
        <span className="text-[1rem] font-medium text-white/80">Your message</span>
        <textarea
          className="field resize-none"
          name="message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How would you like to help, or how can we help you?"
          aria-describedby="msg-state"
        />
        <span id="msg-state">
          <FieldState ok={msgOk} hint={msgOk ? "Ready to send" : `${Math.max(0, 12 - message.trim().length)} more characters`} />
        </span>
      </label>
      <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center">
        <Button type="submit" variant="red" arrow className={`w-full sm:w-auto ${ready ? "" : "opacity-60"}`}>
          Send message
        </Button>
        <p className="text-[1rem] leading-snug text-white/75">Opens WhatsApp, ready to send.</p>
      </div>
    </form>
  );
}

export function Contact() {
  const { org } = useSiteConfig();
  return (
    <section
      id="contact"
      data-cursor-mode="ring"
      className="grain-section relative z-10 overflow-hidden bg-ulf bg-[radial-gradient(ellipse_90%_45%_at_50%_0%,rgba(66,128,240,0.26),transparent)] px-4 pt-16 pb-24 text-white md:px-10 md:pt-28 md:pb-32"
    >
      <div className="mx-auto max-w-[1400px]">
        <MaskText
          as="h2"
          className="font-display max-w-[13ch] text-[clamp(2.8rem,7.8vw,7.8rem)] leading-[0.95] font-semibold tracking-[-0.04em]"
        >
          Help us reach one more family.
        </MaskText>

        <a
          href={`tel:${digits(org.phone)}`}
          data-cursor="Call"
          aria-label={`Call ${org.phone}`}
          className="font-serif group mt-12 block w-fit text-[clamp(2.5rem,14vw,10rem)] leading-[0.95] font-normal tracking-[-0.02em] tabular-nums md:mt-20"
        >
          <span className="bg-gradient-to-r from-white to-white bg-[length:0%_0.06em] bg-left-bottom bg-no-repeat transition-[background-size] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[length:100%_0.06em]">
            {org.phone}
          </span>
        </a>

        <div className="mt-14 grid gap-14 lg:mt-24 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="max-w-md text-[1.25rem] leading-[1.55] text-white/90">
              Give, volunteer, partner or ask for help. Call or message us and someone from the foundation will answer.
            </p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[1rem] text-white/75">
              {org.email && (
                <a href={`mailto:${org.email}`} className="underline decoration-white/30 underline-offset-4 hover:text-white">
                  {org.email}
                </a>
              )}
              {org.location && <span>{org.location}</span>}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Button href={`tel:${digits(org.phone)}`} variant="light">
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call now
              </Button>
              <Button
                href={whatsapp(org.phone, "Hello Unconditional Love Foundation, I would like to learn more about your work.")}
                external
                variant="ghost"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Message on WhatsApp
              </Button>
            </div>
          </div>
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
