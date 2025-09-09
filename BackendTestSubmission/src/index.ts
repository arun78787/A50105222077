import express, { Request, Response } from "express";
import cors from "cors";
import { createShortURL, getShortURL } from "./shortner";
import { recordClick, getStats } from "./stats";
import { Log } from "../LoggingMiddleware/src/log";

const app = express();
app.use(express.json());
app.use(cors());

const ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhcnVuNjUwNnlhZGF2QGdtYWlsLmNvbSIsImV4cCI6MTc1NzM5OTgxMywiaWF0IjoxNzU3Mzk4OTEzLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiMmQ1M2RmYzgtOGRkZS00MTkzLWI0MjUtMGIxOTBiMjkzMGQ4IiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoiYXJ1biB5YWRhdiIsInN1YiI6ImNlNTQ3NzFhLTdlNWYtNDdiNC1hOGU5LTBiNDNlYjllYmViMSJ9LCJlbWFpbCI6ImFydW42NTA2eWFkYXZAZ21haWwuY29tIiwibmFtZSI6ImFydW4geWFkYXYiLCJyb2xsTm8iOiJhNTAxMDUyMjIwNzciLCJhY2Nlc3NDb2RlIjoiVHFGbmpIIiwiY2xpZW50SUQiOiJjZTU0NzcxYS03ZTVmLTQ3YjQtYThlOS0wYjQzZWI5ZWJlYjEiLCJjbGllbnRTZWNyZXQiOiJRcHBtRHBCZ1BGZlFnWXNZIn0.k6MB_XikzARK2vCSwKMLJlkDPQrEd6kDhIpu_Pj5j1Q";

app.post("/shorturls", async (req: Request, res: Response) => {
  const { url, validity = 30, shortcode } = req.body;
  if (!url || typeof url !== "string") {
    await Log({
      stack: "backend",
      level: "error",
      packageName: "controller",
      message: "invalid url in POST /shorturls",
      token: ACCESS_TOKEN,
    });
    return res.status(400).json({ error: "Invalid URL" });
  }
  const entry = createShortURL(url, shortcode, validity);
  await Log({
    stack: "backend",
    level: "info",
    packageName: "controller",
    message: `Short URL created for ${url} as ${entry.shortcode}`,
    token: ACCESS_TOKEN,
  });
  return res.status(201).json({
    shortLink: `http://localhost:8080/${entry.shortcode}`,
    expiry: entry.expiry
  });
});

app.get("/:shortcode", async (req: Request, res: Response) => {
  const code = req.params.shortcode;
  const entry = getShortURL(code);
  if (!entry) {
    await Log({ stack: "backend", level: "error", packageName: "controller",
      message: "non-existent shortcode on redirect", token: ACCESS_TOKEN });
    return res.status(404).json({ error: "Shortcode does not exist" });
  }
  const now = new Date().toISOString();
  if (entry.expiry < now) {
    await Log({ stack: "backend", level: "error", packageName: "controller",
      message: "expired shortcode on redirect", token: ACCESS_TOKEN });
    return res.status(410).json({ error: "Link expired" });
  }
  recordClick(code, req.get("referrer") || "", "IN");
  await Log({
    stack: "backend",
    level: "info",
    packageName: "controller",
    message: `redirected shortcode ${code} to ${entry.originalUrl}`,
    token: ACCESS_TOKEN
  });
  return res.redirect(entry.originalUrl);
});

app.get("/shorturls/:shortcode", async (req: Request, res: Response) => {
  const code = req.params.shortcode;
  const result = getStats(code);
  if (!result) {
    await Log({ stack: "backend", level: "error", packageName: "controller",
      message: "stats requested for non-existent shortcode", token: ACCESS_TOKEN });
    return res.status(404).json({ error: "Not found" });
  }
  await Log({
    stack: "backend",
    level: "info",
    packageName: "controller",
    message: `stats fetched for shortcode ${code}`,
    token: ACCESS_TOKEN
  });
  return res.json(result);
});

app.listen(8080, () => {
  console.log("Backend running on 8080");
});
