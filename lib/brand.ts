/**
 * One place for the things you will want to change first.
 */
export const brand = {
  name: "Kaa",
  tagline: "The car market that haggles with you.",
  city: "Accra",
  phone: "0200000000",
  whatsapp: "233200000000",
  email: "hello@kaa.gh",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

export const nav = [
  { href: "/cars", label: "Cars" },
  { href: "/#how", label: "How it works" },
  { href: "/dealers", label: "For dealers" },
];
