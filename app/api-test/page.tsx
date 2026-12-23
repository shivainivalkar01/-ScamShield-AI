
"use client";

import { useEffect, useState } from "react";

export default function ApiTestPage() {
  const [message, setMessage] = useState("Connecting to backend...");
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    fetch(`${apiUrl}/health`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend request failed");
        }
        return response.json();
      })
      .then((data) => {
        setMessage(data.service);
        setStatus(data.status);
      })
      .catch(() => {
        setMessage("Unable to connect to Python backend.");
        setStatus("error");
      });
  }, []);

  return (
    <main style={{ padding: "40px", color: "white", background: "#080e1b", minHeight: "100vh" }}>
      <h1>ScamShield AI - API Connection Test</h1>
      <p>Backend Status: {status}</p>
      <p>{message}</p>
    </main>
  );
}
