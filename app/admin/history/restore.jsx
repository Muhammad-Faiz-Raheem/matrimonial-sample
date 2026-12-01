"use client";
import { useState } from "react";
export default function Restore({ id, recordKey }) {
  const [message, set] = useState("");
  async function submit() {
    try {
      const target =
        recordKey === "brand"
          ? "/api/admin/settings"
          : "/api/admin/content/" + recordKey.slice(5);
      const [current, old] = await Promise.all([
        fetch(target),
        fetch("/api/admin/history/" + id),
      ]);
      if (!current.ok || !old.ok) throw Error("Sign in and retry.");
      const { revision, settings } = await current.json();
      const historical = await old.json();
      if (!window.confirm("Restore this version?")) return;
      const r = await fetch(target, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "If-Match": revision },
        body: JSON.stringify({ ...settings, ...historical }),
      });
      set(
        r.ok ? "Version restored." : "Unable to restore. Reload and try again.",
      );
    } catch (e) {
      set(e.message);
    }
  }
  return (
    <>
      <button className="button" onClick={submit}>
        Restore version
      </button>
      <p role="status">{message}</p>
    </>
  );
}
