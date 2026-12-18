export const previewFolder = "html-preview";
export const previewLimit = 32 * 1024 * 1024;

export function validPreviewName(value: unknown): value is string {
  return typeof value === "string" && /\.html?$/i.test(value)
    && !/[\\/\p{Cc}]/u.test(value) && new TextEncoder().encode(value).length <= 150;
}

// Only accept opaque, server-generated keys in this folder, never lab names or paths.
export function validPreviewKey(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{32}-[A-Za-z0-9_-]{6,200}\.bin$/.test(value);
}

export function previewDocument(source: string, scripts: boolean) {
  const policy = [
    "default-src 'none'", "base-uri 'none'", "form-action 'none'",
    "style-src 'unsafe-inline'", "img-src data: blob:", "font-src data:",
    "media-src data: blob:", scripts ? "script-src 'unsafe-inline'" : "script-src 'none'",
  ].join("; ");
  return '<!doctype html><meta charset="utf-8"><meta name="referrer" content="no-referrer">' +
    '<meta http-equiv="Content-Security-Policy" content="' + policy + '">' + source;
}

export function sharePrefix(token: string) {
  return /^[a-f0-9]{32}\.[A-Za-z0-9_-]{43}(?:\.js)?$/.test(token) ? token.slice(0, 32) + "-" : null;
}

export function shareStartsWithScripts(token: string | null) {
  return token?.endsWith(".js") ?? false;
}
