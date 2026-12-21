export const RETURN_TO_PARAM = "returnTo";

type SearchParamsLike = { get(name: string): string | null };

export function readReturnTo(value: string | null | undefined): string | null {
  if (!value) return null;
  let path = value;
  try {
    path = decodeURIComponent(value);
  } catch {
    return null;
  }
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\"))
    return null;
  if (/[\s\\]/.test(path) || path.includes("://")) return null;
  return path;
}

export function currentPageHref() {
  return `${window.location.pathname}${window.location.search}`;
}

export function withReturnTo(href: string, returnTo?: string | null) {
  const safe = readReturnTo(returnTo);
  if (!safe) return href;
  const hashIndex = href.indexOf("#");
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : "";
  const withoutHash = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
  const queryIndex = withoutHash.indexOf("?");
  const path = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const params = new URLSearchParams(
    queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : "",
  );
  params.set(RETURN_TO_PARAM, safe);
  return `${path}?${params.toString()}${hash}`;
}

export function copyReturnTo(from: SearchParamsLike, into: URLSearchParams) {
  const safe = readReturnTo(from.get(RETURN_TO_PARAM));
  if (safe) into.set(RETURN_TO_PARAM, safe);
}
