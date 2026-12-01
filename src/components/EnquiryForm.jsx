"use client";
import { useSite } from "../lib/SiteContext.jsx";
import { useRef, useState, useEffect } from "react";
export default function EnquiryForm({ query }) {
  const { settings } = useSite();
  const [preview, setPreview] = useState(null);
  const panel = useRef(null),
    first = useRef(null);
  useEffect(() => {
    if (preview) panel.current.focus();
  }, [preview]);
  const services = {
    personal: "Personal matchmaking",
    family: "Family introductions",
    overseas: "Overseas matchmaking",
  };
  function submit(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    setPreview([
      ["Name", d.name],
      ["Email", d.email],
      ["Enquiring for", d.for],
      ["Service", services[d.service] || "Help me choose"],
      ["Message", d.message],
    ]);
  }
  return (
    <>
      <form id="enquiry" hidden={!!preview} onSubmit={submit}>
        <div className="fields">
          <label>
            Your name
            <input
              ref={first}
              required
              maxLength={80}
              name="name"
              autoComplete="given-name"
              placeholder="First name"
            />
          </label>
          <label>
            Email address
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
            />
          </label>
        </div>
        <div className="fields">
          <label>
            I’m enquiring for
            <select name="for">
              <option>Myself</option>
              <option>A family member</option>
            </select>
          </label>
          <label>
            Service
            <select
              name="service"
              defaultValue={Object.hasOwn(services, query) ? query : ""}
            >
              <option value="">Help me choose</option>
              {Object.entries(services).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Your message <small>(optional)</small>
          <textarea name="message" rows={4} maxLength={1200} />
        </label>
        <button className="button">Preview enquiry</button>
      </form>
      {preview && (
        <section ref={panel} tabIndex={-1}>
          <h2>Your enquiry preview</h2>
          <dl>
            {preview
              .filter(([, v]) => v.trim())
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>
          <p>
            This preview is visible only to you. Opening your messaging app
            prepares a draft. You decide whether to send it.
          </p>
          {settings.whatsapp ? (
            <a
              className="wa"
              rel="noopener noreferrer"
              target="_blank"
              href={
                "https://wa.me/" +
                settings.whatsapp.replace(/\D/g, "") +
                "?text=" +
                encodeURIComponent(
                  preview
                    .filter(([, v]) => v.trim())
                    .map(([k, v]) => k + ": " + v)
                    .join("\n"),
                )
              }
            >
              Continue in WhatsApp
            </a>
          ) : settings.email ? (
            <a
              className="button"
              href={
                "mailto:" +
                settings.email +
                "?subject=Matchmaking enquiry&body=" +
                encodeURIComponent(
                  preview
                    .filter(([, v]) => v.trim())
                    .map(([k, v]) => k + ": " + v)
                    .join("\n"),
                )
              }
            >
              Open email draft
            </a>
          ) : (
            <p>The bureau has not published a messaging contact yet.</p>
          )}
          <button
            className="button"
            onClick={() => {
              setPreview(null);
              requestAnimationFrame(() => first.current?.focus());
            }}
          >
            Edit enquiry
          </button>
        </section>
      )}
    </>
  );
}
