export const PHONE = {
  display: "0747 629 654",
  tel: "+255747629654",
  wa: "255747629654",
};

const digits = (phone: string) => phone.replace(/[^\d]/g, "");
/** A WhatsApp link for any stored phone number, local 0-prefix mapped to Tanzania. */
export const waLink = (text: string, phone: string = PHONE.display) => {
  const n = digits(phone).replace(/^0/, "255");
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
};

export const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Our work", href: "#work" },
  { label: "Moments", href: "#moments" },
  { label: "Contact", href: "#contact" },
];
