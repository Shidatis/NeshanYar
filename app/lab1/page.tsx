"use client";

import { useEffect, useState } from "react";

const LabPage = () => {
  const [result, setResult] = useState<string>("loading...");

  useEffect(() => {
    const url = `${process.env.NEXT_PUBLIC_API_URL}/lookups/job-categories`;

    fetch(url)
      .then(async (res) => {
        const text = await res.text();
        setResult(`status: ${res.status}\n${text}`);
        console.log("lab fetch", res.status, text);
      })
      .catch((err) => {
        setResult(`error: ${err?.message ?? String(err)}`);
        console.error("lab fetch error", err);
      });
  }, []);

  return (
    <pre style={{ padding: 16, whiteSpace: "pre-wrap", direction: "ltr" }}>
      {result}
    </pre>
  );
};

export default LabPage;
