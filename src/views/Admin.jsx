"use client";
import { editorJson, useUnsaved, downloadDraft } from "../lib/editor.js";
import { useEffect, useRef, useState } from "react";
import { Brand } from "../components/Layout.jsx";
import { useSite, applyTheme } from "../lib/SiteContext.jsx";
import { whatsappTheme } from "../../shared/whatsappTheme.js";
import { defaults } from "../../shared/settings.js";
const themes = [
  ["plum", "Rose & Plum"],
  ["sage", "Sage & Forest"],
  ["indigo", "Sky & Indigo"],
];
export default function Admin() {
  const { setSettings } = useSite(),
    [draft, edit] = useState(defaults),
    [revision, setRevision] = useState(null),
    [busy, setBusy] = useState(false),
    [message, notify] = useState("Loading settings…");
  const [saved, setSaved] = useState(null);
  const dirty = !!saved && JSON.stringify(saved) !== JSON.stringify(draft);
  useUnsaved(dirty);
  const fileInput = useRef(null);
  useEffect(() => {
    const abort = new AbortController();
    async function load() {
      try {
        const r = await fetch("/api/admin/settings", { signal: abort.signal });
        if (!r.ok) throw Error("Sign in again or reload to load settings.");
        const data = await editorJson(r);
        edit(data.settings);
        setSaved(data.settings);
        setRevision(data.revision);
        notify("");
      } catch (e) {
        if (!abort.signal.aborted) notify(e.message);
      }
    }
    load();
    return () => abort.abort();
  }, []);
  useEffect(() => {
    if (revision) applyTheme(draft);
  }, [draft, revision]);
  function change(k, v) {
    edit((s) => ({ ...s, [k]: v }));
    notify("Unsaved changes");
  }
  function field(k, title, type = "text", attrs = {}) {
    return (
      <label>
        {title}
        <input
          name={k}
          type={type}
          value={draft[k]}
          onChange={(e) => change(k, e.target.value)}
          {...attrs}
        />
      </label>
    );
  }
  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setBusy(true);
    try {
      if (
        !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
        file.size > 5 * 1024 * 1024
      )
        throw Error("Choose a PNG, JPG or WebP of up to 5 MB.");
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 160 / Math.max(bitmap.width, bitmap.height)),
        canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas
        .getContext("2d")
        .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      change("logo", canvas.toDataURL("image/png"));
    } catch (e) {
      notify(e.message);
    } finally {
      setBusy(false);
      fileInput.current.value = "";
    }
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    notify("Saving…");
    try {
      const r = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "content-type": "application/json", "if-match": revision },
        body: JSON.stringify(draft),
      });
      const result = await editorJson(r);
      if (!r.ok) throw Error(result.error || "Unable to save settings.");
      setRevision(result.revision);
      setSettings(draft);
      setSaved(draft);
      notify("Saved. Your changes are live across the site.");
    } catch (e) {
      notify(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <Brand />
          <a href="/admin/history">Edit history</a>
          <form method="post" action="/api/auth/logout">
            <button className="textbutton" type="submit">
              Sign out
            </button>
          </form>
          <a className="textlink" href="/">
            View website
          </a>
        </div>
      </header>
      {message.includes("Session expired") && (
        <p className="wrap">
          <a href="/admin/login" target="_blank" rel="noopener noreferrer">
            Sign in in another tab
          </a>
        </p>
      )}
      <main className="wrap admin-layout">
        <div className="admin-title">
          <div className="eyebrow">
            <i />
            SITE ADMIN
          </div>
          <h1>
            Site <em>settings.</em>
          </h1>
          <p>Manage the details visitors see on every page.</p>
          <a className="textlink" href="/admin/seo">
            Edit page content and SEO
          </a>
        </div>
        <form id="settings" onSubmit={save}>
          <fieldset disabled={!revision || busy}>
            <legend className="sr">Site settings</legend>
            <section>
              <h2>Brand identity</h2>
              {field("name", "Business name", "text", {
                required: true,
                maxLength: 60,
              })}
              <label>
                Logo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  ref={fileInput}
                  onChange={upload}
                />
              </label>
              <div className="logo-tools">
                <small>PNG, JPG or WebP, up to 5 MB.</small>
                <button
                  type="button"
                  className="textbutton"
                  onClick={() => change("logo", "")}
                >
                  Use original emblem
                </button>
              </div>
            </section>
            <section>
              <h2>Contact details</h2>
              <p>Include the country code for phone and WhatsApp numbers.</p>
              <div className="fields">
                {field("phone", "Phone number", "tel", { maxLength: 28 })}
                {field("whatsapp", "WhatsApp number", "tel", { maxLength: 28 })}
              </div>
              {field("email", "Email address", "email", { maxLength: 160 })}
              {field("address", "Office address", "text", { maxLength: 180 })}
              {field("hours", "Office hours", "text", { maxLength: 120 })}
            </section>
            <section>
              <h2>Site theme</h2>
              <div className="themes">
                {themes.map(([key, title]) => (
                  <label key={key}>
                    <input
                      type="radio"
                      name="theme"
                      checked={draft.theme === key}
                      onChange={() => change("theme", key)}
                    />
                    <i className={key} />
                    {title}
                  </label>
                ))}
              </div>
            </section>
            <section>
              <h2>WhatsApp buttons</h2>
              <div className="fields">
                {field("fill", "Button colour", "color")}
                {field("border", "Border colour", "color")}
                <label>
                  Text colour
                  <input
                    type="color"
                    name="textColor"
                    value={whatsappTheme(draft)["--wa-text"]}
                    onChange={(e) => change("textColor", e.target.value)}
                  />
                </label>
              </div>
              <button
                type="button"
                className="textbutton"
                disabled={!draft.textColor}
                onClick={() => change("textColor", "")}
              >
                Use automatic text colour
              </button>
              <label>
                Border width
                <select
                  value={draft.width}
                  onChange={(e) => change("width", Number(e.target.value))}
                >
                  {Array.from({ length: 7 }, (_, i) => (
                    <option key={i} value={i}>
                      {i ? i + " px" : "No border"}
                    </option>
                  ))}
                </select>
              </label>
            </section>
          </fieldset>
          <button className="button" disabled={!revision || busy}>
            Save changes
          </button>{" "}
          {dirty && (
            <>
              <button
                type="button"
                className="textbutton"
                onClick={() => {
                  edit(saved);
                  notify("Changes discarded.");
                }}
              >
                Discard changes
              </button>
              <button
                type="button"
                className="textbutton"
                onClick={() => downloadDraft(draft)}
              >
                Download draft
              </button>
            </>
          )}
          <span id="status" role="status">
            {message}
          </span>
        </form>
        <aside className="preview-area">
          <h2>Live preview</h2>
          <div className="preview-card">
            <div className="preview-banner">
              <img src={draft.logo || "/assets/mark.svg"} alt="" />
              <strong>{draft.name}</strong>
            </div>
            <div className="preview-body">
              <h3>Your contact details</h3>
              <p>{draft.phone || "Phone pending"}</p>
              <p>{draft.email || "Email pending"}</p>
              <span className="wa">WhatsApp</span>
              <p>{draft.whatsapp || "WhatsApp pending"}</p>
            </div>
          </div>
          <p>Save changes to apply this design across the site.</p>
        </aside>
      </main>
    </>
  );
}
