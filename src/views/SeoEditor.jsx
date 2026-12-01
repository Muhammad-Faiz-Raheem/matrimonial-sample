"use client";
import { editorJson, useUnsaved, downloadDraft } from "../lib/editor.js";
import { useEffect, useState } from "react";
import { pages, keywordList } from "../../shared/pages.js";
import { useSite } from "../lib/SiteContext.jsx";
import { Brand } from "../components/Layout.jsx";
export default function SeoEditor() {
  const { settings } = useSite(),
    [key, choose] = useState("home"),
    [draft, edit] = useState(null),
    [revision, setRevision] = useState(""),
    [dirty, setDirty] = useState(false),
    [saving, setSaving] = useState(false),
    [message, notify] = useState("");
  useUnsaved(dirty);
  useEffect(() => {
    const abort = new AbortController();
    async function load() {
      try {
        const r = await fetch("/api/admin/content/" + key, {
          signal: abort.signal,
        });
        if (!r.ok) throw Error("Reload and sign in to load this page.");
        const data = await editorJson(r);
        edit(data.settings);
        setRevision(data.revision);
        notify("");
      } catch (e) {
        if (!abort.signal.aborted) notify(e.message);
      }
    }
    load();
    return () => abort.abort();
  }, [key]);
  function change(field, value) {
    edit((s) => ({ ...s, [field]: value }));
    setDirty(true);
    notify("Unsaved changes");
  }
  function select(value) {
    if (dirty && !window.confirm("Discard unsaved page changes?")) return;
    edit(null);
    setDirty(false);
    notify("Loading…");
    choose(value);
  }
  async function save(e) {
    e.preventDefault();
    const tags = keywordList(draft.keywords);
    if (tags.length > 12 || tags.some((tag) => tag.length > 80)) {
      notify("Use up to 12 topics, each 80 characters or fewer.");
      return;
    }
    const saved = { ...draft, keywords: tags.join(", ") };
    setSaving(true);
    try {
      const r = await fetch("/api/admin/content/" + key, {
        method: "PUT",
        headers: { "content-type": "application/json", "if-match": revision },
        body: JSON.stringify(saved),
      });
      const data = await editorJson(r);
      if (!r.ok) throw Error(data.error);
      setRevision(data.revision);
      edit(saved);
      setDirty(false);
      notify("Saved. The public page is updated.");
    } catch (e) {
      notify(e.message);
    } finally {
      setSaving(false);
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
          <a href="/admin">Site settings</a>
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
            Pages &amp; <em>SEO.</em>
          </h1>
        </div>
        <div>
          <label>
            Page to edit
            <select
              value={key}
              disabled={saving}
              onChange={(e) => select(e.target.value)}
            >
              {Object.entries(pages).map(([k, p]) => (
                <option key={k} value={k}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          {draft && (
            <form onSubmit={save}>
              <fieldset disabled={saving}>
                <section>
                  <h2>Search and sharing</h2>
                  <label>
                    Search title
                    <input
                      required
                      maxLength={120}
                      value={draft.title}
                      onChange={(e) => change("title", e.target.value)}
                    />
                  </label>
                  <label>
                    Meta description
                    <textarea
                      required
                      maxLength={320}
                      rows={3}
                      value={draft.description}
                      onChange={(e) => change("description", e.target.value)}
                    />
                  </label>
                  <label>
                    Keywords / topics
                    <textarea
                      rows={2}
                      maxLength={1000}
                      value={draft.keywords}
                      placeholder="Family introductions, overseas Pakistanis"
                      aria-describedby="topic-help"
                      onChange={(e) => change("keywords", e.target.value)}
                    />
                  </label>
                  <p id="topic-help">
                    Separate topics with commas or new lines. Pages sharing a
                    topic link to one another. Use phrases that describe the
                    page.
                  </p>
                  <label>
                    Social-sharing image
                    <select
                      value={draft.image}
                      onChange={(e) => change("image", e.target.value)}
                    >
                      <option value="/assets/couple.webp">
                        Wedding portrait
                      </option>
                      <option value="/assets/family-tea.webp">
                        Family conversation
                      </option>
                      <option value="/assets/invitation.webp">
                        Wedding invitation
                      </option>
                    </select>
                  </label>
                </section>
                <section>
                  <h2>Visible page content</h2>
                  <label>
                    Main heading
                    <input
                      required
                      maxLength={140}
                      value={draft.heading}
                      onChange={(e) => change("heading", e.target.value)}
                    />
                  </label>
                  <label>
                    Introduction
                    <textarea
                      required
                      maxLength={900}
                      rows={4}
                      value={draft.intro}
                      onChange={(e) => change("intro", e.target.value)}
                    />
                  </label>
                  <label>
                    Body paragraphs
                    <textarea
                      maxLength={10000}
                      rows={8}
                      value={draft.body}
                      onChange={(e) => change("body", e.target.value)}
                    />
                  </label>
                </section>
                <button className="button" disabled={!dirty}>
                  Save page
                </button>
                {key === "home" && (
                  <label>
                    Approved family reviews (one per line)
                    <textarea
                      rows={5}
                      maxLength={4000}
                      value={draft.reviews || ""}
                      onChange={(e) => change("reviews", e.target.value)}
                    />
                    <small>
                      Publish only with permission. Leave blank to hide the
                      reviews section.
                    </small>
                  </label>
                )}
              </fieldset>
            </form>
          )}
          {dirty && (
            <button
              type="button"
              className="textbutton"
              onClick={() => downloadDraft(draft)}
            >
              Download draft
            </button>
          )}
          <p role="status">{message}</p>
        </div>
        {draft && (
          <aside className="preview-area">
            <h2>Search preview</h2>
            <div className="preview-card preview-body">
              <small>{pages[key].path}</small>
              <h3>
                {draft.title} | {settings.name}
              </h3>
              <p>{draft.description}</p>
            </div>
            <p>Search engines may display different wording.</p>
            <a href={pages[key].path} target="_blank" rel="noreferrer">
              Open public page
            </a>
          </aside>
        )}
      </main>
    </>
  );
}
