import { ShortURL } from "./types";
const urls: Record<string, ShortURL> = {};

export function createShortURL(longUrl: string, shortcode?: string, validity: number = 30): ShortURL {
  let code = shortcode;
  if (!code || urls[code]) {
    code = Math.random().toString(36).slice(2, 8);
    while (urls[code]) code = Math.random().toString(36).slice(2, 8);
  }
  const now = new Date();
  const expiryDate = new Date(now.getTime() + validity * 60000).toISOString();
  const entry: ShortURL = {
    originalUrl: longUrl,
    shortcode: code,
    createdAt: now.toISOString(),
    expiry: expiryDate,
    clicks: [],
    validity,
  };
  urls[code] = entry;
  return entry;
}

export function getShortURL(code: string): ShortURL | undefined {
  return urls[code];
}
