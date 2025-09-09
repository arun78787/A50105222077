export interface ShortURL {
  originalUrl: string;
  shortcode: string;
  createdAt: string;
  expiry: string;
  clicks: ClickData[];
  validity: number;
}
export interface ClickData {
  timestamp: string;
  referrer: string;
  location: string;
}
