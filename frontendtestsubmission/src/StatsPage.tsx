import React, { useEffect, useState } from "react";
import { Log } from "./log";
const ACCESS_TOKEN = "<your-api-access-token>";

const StatsPage: React.FC = () => {
  const [stats, setStats] = useState<any[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    const codes = []; 
    Promise.all(
      codes.map((code: string) =>
        fetch(`http://localhost:8080/shorturls/${code}`)
          .then(res => res.json())
      )
    ).then(setStats);
    Log({
      stack: "frontend",
      level: "info",
      packageName: "page",
      message: "Stats loaded",
      token: ACCESS_TOKEN
    });
  }, []);
  return (
    <div>
      <h2>Statistics</h2>
      {stats.map((item, idx) => (
        <div key={idx}>
          <div>Shortened URL: {item.shortLink || "N/A"}</div>
          <div>Original URL: {item.originalUrl}</div>
          <div>Created: {item.createdAt}</div>
          <div>Expiry: {item.expiry}</div>
          <div>Clicks: {item.totalClicks}</div>
          <div>
            Click Details:
            {item.clickDetails.map((cd: any, i: number) => (
              <div key={i}>
                {cd.timestamp} | {cd.referrer} | {cd.location}
              </div>
            ))}
          </div>
        </div>
      ))}
      {error && <div style={{color:"red"}}>{error}</div>}
    </div>
  );
};
export default StatsPage;
