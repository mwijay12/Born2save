/** The design rationale, kept beside the code so the studio can show it to the foundation. */

export type Decision = {
  expected: string;
  did: string;
  why: string;
};

export const PALETTE = [
  { name: "Paper", hex: "#f4f6fb", dark: "#050d21", role: "Most of the page. Quiet ground for photographs.", text: "#06112c" },
  { name: "Ink", hex: "#06112c", dark: "#eef2fb", role: "Text. Near-black with the logo's blue bias.", text: "#ffffff" },
  { name: "Brand blue", hex: "#0b2e8a", dark: "#0b2e8a", role: "Contact band, marquee, links. Structure and trust.", text: "#ffffff" },
  { name: "Deep blue", hex: "#071c57", dark: "#071c57", role: "Belief section and depth. Not decoration.", text: "#ffffff" },
  { name: "Signal red", hex: "#e0372f", dark: "#e0372f", role: "One primary action per view. Scarcity is the point.", text: "#ffffff" },
  { name: "Night", hex: "#06112c", dark: "#06112c", role: "Hero, gallery and footer. Photographs feel cinematic.", text: "#ffffff" },
];

export const PRINCIPLES = [
  {
    title: "Blue is the identity. Red is the action. Paper is the room to breathe.",
    body: "The badge gives us deep blue and red. Painting both at full strength over the whole page reads as a rally, and makes a page about vulnerable people feel loud. Blue builds structure, red marks the one thing to do, and the light ground lets photographs and type do the emotional work.",
  },
  {
    title: "Large type is not decoration; it is access.",
    body: "Body copy is 17–21px, not 13–14px. Nothing visible is under 15px. A donor on a mid-range Android in daylight should read this without pinching. Fraunces gives the headlines and stories a personal voice. Plus Jakarta Sans keeps paragraphs, navigation and phone numbers easy to read.",
  },
  {
    title: "One memorable moment, not twelve.",
    body: "The hero lens is the moment: the photograph is graded cool, and your attention reveals the children in warm colour. Everything around it stays quiet so that it lands. Scattered animation is the fastest way to look machine-made and dated.",
  },
  {
    title: "Show the people, not the badge.",
    body: "The logo sits in the header, the loader and the footer. The first screen belongs to the community. A giant centred logo tells a visitor about the organisation; a face tells them who is being helped.",
  },
  {
    title: "No invented numbers, quotes or receipts.",
    body: "There are no beneficiary counts, no testimonials and no totals until the foundation supplies real ones. A fabricated impact figure is a reputational and legal risk, and the first serious donor will ask for the source.",
  },
  {
    title: "Meet people where they already are.",
    body: "WhatsApp and a phone call are the primary actions because that is how supporters and families actually reach the foundation in Tanzania. The contact form prepares a WhatsApp message and says so; it never pretends an email was sent quietly.",
  },
  {
    title: "Photographs are documents, not wallpaper.",
    body: "The current images are credited Pexels stand-ins, labelled in the footer. Replacing them with the foundation's own photography — with permission — will build more trust than any further design change.",
  },
];

export const DECISIONS: Decision[] = [
  {
    expected: "Use the logo blue as the whole background.",
    did: "Blue for structure, a light ground for reading.",
    why: "A saturated page for a serious cause tires the eye. Legibility and calm build trust; the blue still frames the important bands.",
  },
  {
    expected: "Red and blue equally, everywhere.",
    did: "Red reserved for one action at a time.",
    why: "If everything is red, nothing is. One clear next step converts better than five competing ones.",
  },
  {
    expected: "Add big impact numbers.",
    did: "No numbers until they are real.",
    why: "Fabricated impact is a reputational and legal risk. Real figures can be added in minutes once the foundation has records.",
  },
  {
    expected: "Put the logo large in the hero.",
    did: "A badge in the header, a mark in the loader and footer.",
    why: "The first screen should show the people, with the name beside them, not a badge on its own.",
  },
  {
    expected: "Add a newsletter pop-up.",
    did: "No pop-up; WhatsApp and a PDF instead.",
    why: "The audience is small and personal. An interruption is the wrong tool; a conversation is the right one.",
  },
  {
    expected: "Use a regular contact form.",
    did: "The form opens WhatsApp with the message ready.",
    why: "There was no mailbox behind a form. A form that silently fails is worse than none. When the email endpoint is connected, the studio can send PDFs too.",
  },
  {
    expected: "Animate every section.",
    did: "One arrival, then motion only where it explains something.",
    why: "Constant movement reads as noise and dates quickly. The wave, reveals and lens each have a job.",
  },
  {
    expected: "Colourful abstract illustration instead of photos.",
    did: "Real photographs, credited, until the foundation's own arrive.",
    why: "For a charity, documentation is credibility. Illustration would soften the truth and add another visual style to maintain.",
  },
];

export const STILL_NEEDED = [
  "The official logo as PNG or SVG, and any brand font.",
  "Ten to twenty of the foundation's own photographs, with people's permission.",
  "Email, address, registration number and bank/paybill (each optional, each printed only when supplied).",
  "The domain the foundation owns.",
  "Confirmation of the languages spoken on the phone.",
  "A decision on Firebase: studio sign-in and a shared database.",
];

export function guideAsText() {
  const lines = [
    "UNCONDITIONAL LOVE FOUNDATION — WHY THE SITE LOOKS AND WORKS THIS WAY",
    "",
    "PRINCIPLES",
    ...PRINCIPLES.flatMap((p, i) => [`${i + 1}. ${p.title}`, p.body, ""]),
    "WHY NOT THE OBVIOUS ALTERNATIVE",
    ...DECISIONS.map((d) => `• They might expect: ${d.expected}\n  We did: ${d.did}\n  Why: ${d.why}`),
    "",
    "COLOUR",
    ...PALETTE.map((c) => `${c.name}: light ${c.hex}, dark ${c.dark}. ${c.role}`),
    "",
    "STILL NEEDED",
    ...STILL_NEEDED.map((s) => `- ${s}`),
    "",
    "Full documents live in the repository: docs/DESIGN-RATIONALE.md and docs/OPERATIONS.md.",
  ];
  return lines.join("\n");
}
