/**
 * Turns whatever the admin pastes — a facebook.com page link, an m.me link,
 * a profile.php?id=… link or just the page username — into https://m.me/<page>.
 * Returns "" for empty input and null if it can't be understood.
 */
export function normalizeMessengerLink(input: string): string | null {
  const value = input.trim();
  if (!value) return "";

  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  let page: string | null = null;

  try {
    const url = new URL(withProtocol);
    const rawHost = url.hostname.toLowerCase();
    // Strip www./m./web. prefixes, but "m.me" itself is the Messenger domain.
    const host = rawHost === "m.me" ? rawHost : rawHost.replace(/^(www|m|web)\./, "");
    const firstPart = url.pathname.split("/").filter(Boolean)[0] ?? "";

    if (host === "m.me" || host === "facebook.com" || host === "fb.com" || host === "messenger.com") {
      if (firstPart === "profile.php") page = url.searchParams.get("id");
      else if (host === "messenger.com" && firstPart === "t") page = url.pathname.split("/").filter(Boolean)[1] ?? null;
      else page = firstPart;
    } else if (!value.includes("/") && !value.includes(".com")) {
      page = value.replace(/^@/, ""); // plain page username
    }
  } catch {
    return null;
  }

  if (!page || !/^[A-Za-z0-9.\-]{2,100}$/.test(page)) return null;
  return `https://m.me/${page}`;
}
