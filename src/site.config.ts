// Change this single line (or set HARMONY_BASE_URL) to deploy to a custom domain or different repo path.
export const BASE_URL_RAW =
  (typeof process !== 'undefined' && process.env?.HARMONY_BASE_URL) ||
  'https://itailiors.github.io/harmony-atlas/';

function normalizeBaseUrl(raw: string): string {
  return raw.endsWith('/') ? raw : `${raw}/`;
}

export const BASE_URL = normalizeBaseUrl(BASE_URL_RAW);

function deriveBasePath(urlStr: string): string {
  const pathname = new URL(urlStr).pathname;
  const withLeading = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export const BASE_PATH = deriveBasePath(BASE_URL);

export const SITE_CONFIG = {
  name: 'Harmony Atlas',
  tagline: 'Interactive music-theory reference for pianists & producers',
  baseUrl: BASE_URL,
  basePath: BASE_PATH,
} as const;
