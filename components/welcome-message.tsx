"use client";

import { useEffect, useState } from "react";

export function WelcomeMessage() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/welcome")
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json();
      })
      .then((data: { message: string }) => setMessage(data.message))
      .catch(() => setError(true));
  }, []);

  if (error) return <p className="text-red-600">Could not reach the API.</p>;
  if (!message) return <p className="text-gray-500">Loading…</p>;
  return <h1 className="text-3xl font-semibold">{message}</h1>;
}
