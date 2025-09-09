import { ShortURL, ClickData } from "./types";
const urls: Record<string, ShortURL> = {};

export function recordClick(code: string, referrer: string, location: string) {
  const url = urls[code];
  if (!url) return;
  url.clicks.push({
    timestamp: new Date().toISOString(),
    referrer,
    location,
  });
}

export function getStats(code: string): object | undefined {
  const url = urls[code];
  if (!url) return undefined;
  return {
    originalUrl: url.originalUrl,
    createdAt: url.createdAt,
    expiry: url.expiry,
    totalClicks: url.clicks.length,
    clickDetails: url.clicks,
  };
}
