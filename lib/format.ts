export function cedi(n: number): string {
  return "GHS " + Math.round(n).toLocaleString("en-GH");
}

export function shortCedi(n: number): string {
  if (n >= 1_000_000) return "GHS " + (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "m";
  if (n >= 1_000) return "GHS " + Math.round(n / 1_000) + "k";
  return "GHS " + n;
}

export function km(n: number): string {
  return n.toLocaleString("en-GH") + " km";
}

/** 0244000101 -> 024 400 0101 */
export function prettyPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  const local = digits.startsWith("233") ? "0" + digits.slice(3) : digits;
  if (local.length !== 10) return raw;
  return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

/** Accepts 024..., 0 24..., +233 24..., 233 24... and returns 024... */
export function normalisePhone(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, "").replace(/^\+/, "");
  let local = digits;
  if (local.startsWith("233")) local = "0" + local.slice(3);
  if (!/^0[235]\d{8}$/.test(local)) return null;
  return local;
}

export function whatsappLink(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, "");
  const intl = digits.startsWith("233") ? digits : "233" + digits.replace(/^0/, "");
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${intl}${text}`;
}

export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  const mins = Math.max(1, Math.round((Date.now() - then) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

export function dateShort(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
