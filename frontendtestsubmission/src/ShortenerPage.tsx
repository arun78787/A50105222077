import React, { useState } from "react";
import { Log } from "./log";
const ACCESS_TOKEN = "<your-api-access-token>";
const API_URL = "http://localhost:8080/shorturls";

const ShortenerPage: React.FC = () => {
  const [inputs, setInputs] = useState([{ url: "", validity: 30, shortcode: "" }]);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState("");

  const handleInput = (idx: number, field: string, value: string) => {
    const arr = [...inputs];
    arr[idx][field] = value;
    setInputs(arr);
  };

  const handleSubmit = async () => {
    setError("");
    for (let i = 0; i < inputs.length; i++) {
      const inp = inputs[i];
      if (!/^https?:\/\/.{3,}/.test(inp.url)) {
        setError("Invalid URL format at row " + (i + 1));
        await Log({ stack: "frontend", level: "error", packageName: "page", message: "invalid url", token: ACCESS_TOKEN });
        return;
      }
    }
    try {
      const data = await Promise.all(inputs.map(inp =>
        fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(inp)
        }).then(r => r.json())
      ));
      setResults(data);
      await Log({ stack: "frontend", level: "info", packageName: "page", message: "shortened URLs created", token: ACCESS_TOKEN });
    } catch (e) {
      setError("Submission error");
      await Log({ stack: "frontend", level: "error", packageName: "page", message: "submission failed", token: ACCESS_TOKEN });
    }
  };

  return (
    <div>
      <h2>URL Shortener</h2>
      {inputs.map((inp, idx) => (
        <div key={idx}>
          <input placeholder="Long URL" value={inp.url} onChange={e => handleInput(idx, "url", e.target.value)} />
          <input type="number" placeholder="Validity (mins)" value={inp.validity} onChange={e => handleInput(idx, "validity", e.target.value)} />
          <input placeholder="Shortcode (optional)" value={inp.shortcode} onChange={e => handleInput(idx, "shortcode", e.target.value)} />
        </div>
      ))}
      <button onClick={handleSubmit}>Shorten All</button>
      {error && <div style={{color:"red"}}>{error}</div>}
      <div>
        {results.map((res, idx) => (
          <div key={idx}>{res.shortLink} (expires: {res.expiry})</div>
        ))}
      </div>
    </div>
  );
};
export default ShortenerPage;
