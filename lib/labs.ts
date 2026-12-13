export const labSlugs = ["encor", "guide", "enarsi"] as const;
export type LabSlug = (typeof labSlugs)[number];

export function isLabSlug(value: unknown): value is LabSlug {
  return labSlugs.some((slug) => slug === value);
}

export const bucket = "admin-labs";
export const enarsiPath = "enarsi.bin";
export const maxLabBytes = 32 * 1024 * 1024;

export function isLabDocument(html: string) {
  return /^\s*(?:<!doctype html>\s*)?<html[\s>]/i.test(html) && /<head[\s>]/i.test(html) && /<body[\s>]/i.test(html);
}
