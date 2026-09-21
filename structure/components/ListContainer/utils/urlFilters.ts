import type { QueryParams } from "st/lib/api";

const isEmpty = (value: unknown) =>
  value === undefined || value === null || value === "";

const sameFilters = (a: QueryParams, b: QueryParams) =>
  JSON.stringify(a) === JSON.stringify(b);

/** `?f_status=open` → `{ status: "open" }` */
export function readPrefixedFilters(
  searchParams: URLSearchParams,
  prefix: string,
  allowedKeys?: readonly string[],
): QueryParams {
  const result: QueryParams = {};

  searchParams.forEach((value, key) => {
    if (!key.startsWith(prefix)) return;

    const name = key.slice(prefix.length);
    if (!name) return;
    if (allowedKeys && !allowedKeys.includes(name)) return;
    if (isEmpty(value)) return;

    result[name] = value;
  });

  return result;
}

/** Keep unrelated query params; rewrite only prefixed filter keys. */
export function writePrefixedFilters(
  currentSearch: string,
  prefix: string,
  filters: QueryParams,
  allowedKeys?: readonly string[],
): string {
  const params = new URLSearchParams(currentSearch);

  for (const key of [...params.keys()]) {
    if (!key.startsWith(prefix)) continue;
    const name = key.slice(prefix.length);
    if (allowedKeys && !allowedKeys.includes(name)) continue;
    params.delete(key);
  }

  const names = allowedKeys?.length ? allowedKeys : Object.keys(filters);
  for (const name of names) {
    const value = filters[name];
    if (isEmpty(value)) continue;
    params.set(`${prefix}${name}`, String(value));
  }

  return params.toString();
}

export function cleanFilters(filters: QueryParams): QueryParams {
  const next = { ...filters };
  for (const key of Object.keys(next)) {
    if (isEmpty(next[key])) delete next[key];
  }
  return next;
}

/** Build next filter state from current URL values. */
export function filtersFromUrl(options: {
  current: QueryParams;
  fromUrl: QueryParams;
  defaultFilters: QueryParams;
  allowedKeys?: readonly string[];
}): QueryParams {
  const { current, fromUrl, defaultFilters, allowedKeys } = options;

  if (!allowedKeys?.length) {
    return { ...defaultFilters, ...fromUrl };
  }

  const next = { ...current };
  for (const key of allowedKeys) {
    if (fromUrl[key] !== undefined) next[key] = fromUrl[key];
    else if (key in defaultFilters) next[key] = defaultFilters[key];
    else delete next[key];
  }
  return next;
}

export function filtersChanged(a: QueryParams, b: QueryParams) {
  return !sameFilters(a, b);
}
