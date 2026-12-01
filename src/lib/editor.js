"use client";
import { useEffect } from "react";
export function useUnsaved(dirty) {
  useEffect(() => {
    if (!dirty) return;
    function unload(e) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", unload);
    return () => window.removeEventListener("beforeunload", unload);
  }, [dirty]);
}
export async function editorJson(r) {
  if (r.status === 401)
    throw Error(
      "Session expired. Use “Sign in in another tab”, then return and save. Your draft is still here.",
    );
  if (r.status === 409)
    throw Error(
      "A newer revision exists. Copy or download this draft before reloading to compare.",
    );
  if (!r.headers.get("content-type")?.includes("application/json"))
    throw Error("The server is unavailable. Your draft is still here.");
  const d = await r.json();
  if (!r.ok) throw Error(d.error || "Request failed. Try again.");
  return d;
}
export function downloadDraft(value) {
  const url = URL.createObjectURL(
      new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = "mehr-editor-draft.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
