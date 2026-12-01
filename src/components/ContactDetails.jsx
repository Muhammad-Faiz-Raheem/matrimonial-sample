"use client";
import { useSite } from "../lib/SiteContext.jsx";
export default function ContactDetails({ office = false }) {
  const { settings: s } = useSite();
  const rows = [
    ["Phone", s.phone, "tel:" + s.phone.replace(/[^+\d]/g, "")],
    ["WhatsApp", s.whatsapp, "https://wa.me/" + s.whatsapp.replace(/\D/g, "")],
    ["Email", s.email, "mailto:" + s.email],
  ];
  if (office)
    rows.push(
      ["Office", s.address || "By appointment · Address pending"],
      ["Hours", s.hours || "Hours to be confirmed"],
    );
  return (
    <dl className="details">
      {rows.map(([label, value, url]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {url && value ? (
              <a href={url}>{value}</a>
            ) : (
              value || label + " pending"
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
