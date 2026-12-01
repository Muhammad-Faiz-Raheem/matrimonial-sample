"use client";
import { useEffect, useRef, useState } from "react";
import { useSite } from "../lib/SiteContext.jsx";
import ContactDetails from "./ContactDetails.jsx";
export function Brand() {
  const { settings, shortName } = useSite();
  return (
    <a className="brand" href="/" aria-label={settings.name + " home"}>
      <img
        className="custom-logo"
        src={settings.logo || "/assets/mark.svg"}
        alt=""
      />
      <span>
        {shortName}
        {settings.name === "Mehr Matrimonial" && <small>MATRIMONIAL</small>}
      </span>
    </a>
  );
}
const links = [
  ["/", "Home"],
  ["/services", "Services"],
  ["/about", "About"],
  ["/contact", "Contact"],
];
export function Header({ path }) {
  const [open, setOpen] = useState(false);
  const header = useRef(null),
    toggle = useRef(null);
  useEffect(() => {
    const media = matchMedia("(max-width:48rem)");
    function close() {
      setOpen(false);
    }
    function outside(e) {
      if (!header.current?.contains(e.target)) close();
    }
    function escape(e) {
      if (
        e.key === "Escape" &&
        header.current?.classList.contains("menu-open")
      ) {
        close();
        toggle.current?.focus();
      }
    }
    media.addEventListener("change", close);
    document.addEventListener("click", outside);
    document.addEventListener("keydown", escape);
    return () => {
      media.removeEventListener("change", close);
      document.removeEventListener("click", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <header
      ref={header}
      className={"compact-menu " + (open ? "menu-open" : "")}
    >
      <div className="wrap bar">
        <Brand />
        <button
          type="button"
          ref={toggle}
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen(!open)}
        >
          ☰ Menu
        </button>
        <nav id="site-nav" aria-label="Main navigation">
          {links.map(([url, title]) => (
            <a
              key={url}
              href={url}
              aria-current={url === path ? "page" : undefined}
            >
              {title}
            </a>
          ))}
        </nav>
        <a className="button navcta" href="/contact">
          Begin your journey
        </a>
      </div>
    </header>
  );
}
export function Footer() {
  const { settings, shortName } = useSite();
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <Brand />
          <p>Personal introductions for Pakistanis at home and abroad.</p>
        </div>
        <section>
          <h2>Explore {shortName}</h2>
          {links.map(([href, text]) => (
            <a key={href} href={href}>
              {text}
            </a>
          ))}
        </section>
        <section>
          <h2>Our services</h2>
          {[
            ["personal", "Personal matchmaking"],
            ["family", "Family introductions"],
            ["overseas", "Overseas matchmaking"],
          ].map(([id, text]) => (
            <a
              key={id}
              href={
                "/services/" +
                {
                  personal: "personal-matchmaking",
                  family: "family-introductions",
                  overseas: "overseas-matchmaking",
                }[id]
              }
            >
              {text}
            </a>
          ))}
        </section>
        <section>
          <h2>Contact details</h2>
          <ContactDetails />
          <a href="/contact#contact-details">Office &amp; hours</a>
        </section>
      </div>
      <div className="wrap footer-base">{settings.name}</div>
    </footer>
  );
}
