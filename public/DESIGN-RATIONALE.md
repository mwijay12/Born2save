# Why the site looks and works this way

A short, plain record of the decisions, so the foundation can see the reasoning and change anything
deliberately. If a request is not here, it was not ignored; it is probably in *What we still need* at
the end.

---

## 1. The job

A first-time visitor, usually on a phone, should within a few seconds:

1. understand who the foundation is and who it serves;
2. believe it is real and careful with money;
3. know exactly how to reach it.

The one page is built around those three jobs. Every section earns its place by answering one of them.
The online studio behind `/#/admin` exists so the foundation can keep the page truthful without calling
a developer for every photograph.

## 2. Colour

The palette comes from the foundation's badge and its step-and-repeat banner: deep blue, red, white.
The mistake would be to paint large areas in both at equal strength; that reads as a political rally,
not a charity, and red lowers the perceived calm of a page about vulnerable people.

| Token | Hex | Where | Rule |
| --- | --- | --- | --- |
| Paper | `#f4f6fb` / dark `#050d21` | Page ground | Most of the page. Quiet, lets photographs carry the emotion. |
| Ink | `#06112c` / dark `#eef2fb` | Text | Near-black with a blue bias, taken from the logo's outline. |
| Brand blue | `#0b2e8a` | Contact band, marquee, links | Structure and trust. Never used as a vague "tech" gradient. |
| Deep blue | `#071c57` | Belief section, night ground | Depth, not decoration. |
| Signal red | `#e0372f` | Primary buttons, one work panel, small emphasis | Scarcity is the point: one red action per view. |
| Night | `#06112c` | Hero, gallery, footer | Makes photographs feel cinematic and keeps text legible. |

So: **blue is the identity, red is the action, paper is the breathing room.** When the site needs to
feel warmer, the answer is a better photograph, not another colour.

## 3. Type

- **Bricolage Grotesque** for headlines. It is confident and slightly human, with tight spacing at
  large sizes, and it has a variable weight axis the footer uses.
- **Instrument Sans** for body text: calm, wide enough to read on a phone in sunlight.
- **Fraunces** appears only as an editorial accent (the large phone number, "thank you" in the PDF).
  It is not used for every paragraph; a decorative serif everywhere would look like a wedding site.

Sizes are deliberately larger than the usual template: body copy is 17–21px, not 13–14px. A donor
reading on a mid-range Android should not have to pinch. Nothing visible on the page is below 15px.

## 4. Photographs and the hero lens

The hero is a photograph of the children the foundation serves, not an illustration. It is graded cool
and deep so white type can sit on it, and the **lens restores the original warmth** wherever you point.
That interaction carries the idea better than a sentence: attention reveals dignity. On a phone the
lens follows a finger, and drifts gently when untouched. It is not a decoration; it is the one
memorable moment, so the rest of the page stays quieter.

Photographs are Pexels stand-ins, clearly credited in the footer. Nothing pretends they are the
foundation's own. Replace them in the studio as soon as real photographs are available; that single
change will do more for trust than any redesign.

## 5. Why not a hard-edged template

Sections do not meet as straight blocks. A single soft curve, with a blurred glow and no hard stroke,
moves one ground into the next. It is one shape, painted as one surface, so no hairline can appear. We
removed a previous scroll-driven squash of the wave because it produced exactly those artefacts.

Grain is only on two flat sections, never over a photograph. It is a texture on paper, not an old-TV
effect. The custom side scrollbar is quiet by default and shows its section list on hover.

## 6. Motion

Three rules:

1. **One arrival.** The preloader is the only full-screen performance. It counts real work (fonts and
   the hero photograph) rather than a fake timer.
2. **Motion explains.** The lens explains the photograph; the mosaic tiles reveal the image; the
   typing line says who the foundation stands with; the progress hairline explains position.
3. **Nothing blocks.** Hover states are for mouse users; every control is a real button or link, at
   least 44px on a phone, with focus rings, and every animation respects *reduce motion*.

If a section can be understood without an effect, it does not get one.

## 7. Words

The copy is plain and specific, and it avoids the tells of machine-written charity copy: no "it is not
X, it is Y", no invented statistics, no "testament to resilience". It states what is done and where.
It also removes repetition: an earlier draft said "everyone deserves dignity, hope and purpose" in two
different sections, so one of them now carries the work instead.

The foundation's own mission and vision remain: they are quoted, shortened, not replaced.

## 8. Contact and conversion

- **WhatsApp and a phone call are the primary actions**, because that is how a supporter or a family
  in need actually reaches a foundation in Tanzania. Email is shown only when the foundation gives one.
- The contact form **prepares a WhatsApp message** instead of pretending to send an email through a
  server that does not exist. The label says so.
- The footer offers the **partnership pack** as a PDF, for the person who wants something to read
  before a conversation.
- There are **no invented beneficiary numbers, no testimonials, no "donate" button** pointing to a
  payment method the foundation does not have. A fake number is the fastest way to lose a serious donor.

## 9. The studio

The foundation changes photographs, the gallery, organisation details, donors and the PDFs itself. The
studio is deliberately honest about its limits: it is not authenticated yet, and it saves to the
browser until Firebase is connected. Pretending otherwise would be worse than the limitation. The
Integrations tab lists exactly what is needed and in what order.

The donor PDF uses the same palette and type as the site. It never prints a registration number, bank
account or address that has not been provided. A pledge is labelled a pledge, not a receipt, and the
document says it is not a tax receipt.

## 10. Deliberate choices that may surprise the foundation

| Expectation | What we did | Why |
| --- | --- | --- |
| "Use the logo blue as the whole background." | Blue as structure; a light ground for reading. | A saturated page for a serious cause tires the eye; legibility and calm build trust. |
| "Red and blue equally everywhere." | Red reserved for one action at a time. | If everything is red, nothing is. |
| "Put big numbers (children helped, funds raised)." | None, until they are true. | Fabricated impact is a reputational and legal risk. |
| "Put the logo big in the middle of the hero." | A badge in the header, a mark in the loader and footer. | The first screen should show the people, not a badge; the name is next to it. |
| "Add a newsletter pop-up." | No pop-up. WhatsApp and the PDF instead. | The audience is small and personal; interruption is the wrong tool. |
| "Use a form that emails us." | The form opens WhatsApp with the message ready. | No mailbox existed, and a form that silently fails is worse than none. |
| "Use stock/AI children." | Real photographs, credited, until theirs arrive. | A charity's credibility is its documentation. |
| "Make every section animate." | One arrival, then explanations only. | Scattered movement reads as noise and quickly feels dated. |

## 11. What we still need from the foundation

1. The official logo as PNG or SVG, and the brand font if there is one.
2. Ten to twenty of their own photographs, with permission from the people in them.
3. Email, physical address, registration number, and bank/paybill — each optional, each printed only
   when supplied.
4. The domain the foundation owns.
5. Confirmation of languages spoken on the phone (the structured data currently says English and Swahili).
6. A decision on Firebase: sign-in for the studio and a shared database for donors.

Until those arrive, the page stays truthful: Pexels credit in the footer, no invented facts, and a
studio that says it is a preview.
