"use client";

import { useEffect, useState } from "react";

type Notice = {
  id: number;
  title: string;
  body: string;
};

export default function NotificationBanner() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadNotices() {
      try {
        const response = await fetch("/api/notifications");
        if (response.status === 401) return;
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load announcements.");
        }
        setNotices(data.notifications);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load announcements."
        );
      }
    }

    loadNotices();
  }, []);

  if (!error && notices.length === 0) return null;

  return (
    <aside
      aria-label="Announcements"
      className="fixed bottom-4 right-4 z-50 w-[calc(100%-2rem)] max-w-md space-y-3"
    >
      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}
      {notices.map((notice) => (
        <article key={notice.id} className="rounded-xl border border-[#f1d78e] bg-[#fff8df] p-4">
          <h2 className="font-bold">{notice.title}</h2>
          <p className="mt-1 whitespace-pre-wrap text-sm text-[#554a2d]">{notice.body}</p>
        </article>
      ))}
    </aside>
  );
}
