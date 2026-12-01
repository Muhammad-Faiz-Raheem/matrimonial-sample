"use client";
import { useEffect, useRef, useState } from "react";
import { useSite } from "../lib/SiteContext.jsx";
import Icon from "./WhatsAppIcon.jsx";
export default function WhatsAppButton({
  topic = "",
  variant = "",
  children = "WhatsApp",
}) {
  const { setTopic, settings } = useSite();
  if (!settings.whatsapp)
    return (
      <a className={"wa " + variant} href="/contact#enquiry">
        <Icon />
        <span>Contact bureau</span>
      </a>
    );
  return (
    <button
      type="button"
      className={"wa " + variant}
      aria-haspopup="dialog"
      onClick={() => setTopic(topic)}
    >
      <Icon />
      <span>{children}</span>
    </button>
  );
}
export function WhatsAppDialog() {
  const { settings, topic, setTopic } = useSite();
  const [draft, setDraft] = useState("");
  const dialog = useRef(null);
  useEffect(() => {
    if (topic !== null) {
      setDraft(
        "Assalamualaikum, I would like to ask about " +
          (topic || settings.name + " matchmaking services") +
          ".",
      );
      if (!dialog.current.open) dialog.current.showModal();
    }
  }, [topic, settings.name]);
  const digits = settings.whatsapp.replace(/\D/g, "");
  return (
    <dialog
      ref={dialog}
      id="wa-dialog"
      aria-labelledby="wa-title"
      onClose={() => setTopic(null)}
    >
      <form method="dialog" className="close-row">
        <button aria-label="Close WhatsApp enquiry">×</button>
      </form>
      <div className="wa-symbol">
        <Icon />
      </div>
      <h2 id="wa-title">WhatsApp enquiry</h2>
      <p>
        {digits
          ? "Review your message before opening the bureau’s WhatsApp chat."
          : "This sample bureau has no connected number. Choose a recipient yourself in WhatsApp."}
      </p>
      <label htmlFor="draft">Your message</label>
      <textarea
        id="draft"
        value={draft}
        rows="3"
        onChange={(e) => setDraft(e.target.value)}
      />
      <a
        className="wa wa-launch"
        target="_blank"
        rel="noopener noreferrer"
        href={"https://wa.me/" + digits + "?text=" + encodeURIComponent(draft)}
      >
        {digits ? "Open WhatsApp chat" : "Choose recipient in WhatsApp"}
      </a>
    </dialog>
  );
}
