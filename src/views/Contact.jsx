"use client";
import { useSite } from "../lib/SiteContext.jsx";
import WhatsAppButton from "../components/WhatsAppButton.jsx";
import ContactDetails from "../components/ContactDetails.jsx";
import EnquiryForm from "../components/EnquiryForm.jsx";
export default function Contact({ copy, service }) {
  const { shortName } = useSite();
  return (
    <main id="main">
      <section className="banner">
        <div className="wrap">
          <div className="eyebrow">
            <i />
            CONTACT {shortName}
          </div>
          <h1>{copy.heading}</h1>
          <p>{copy.intro}</p>
        </div>
        <img className="sprig right" src="/assets/sprig.svg" alt="" />
        <img className="sprig left" src="/assets/sprig.svg" alt="" />
      </section>
      <section className="wrap directory" id="contact-details">
        <div className="eyebrow">
          <i />
          CONTACT DIRECTORY
        </div>
        <h2>
          Get in <em>touch.</em>
        </h2>
        <p>Phone, messaging and office information</p>
        <ContactDetails office />
        <WhatsAppButton topic="" variant="">
          Enquire on WhatsApp
        </WhatsAppButton>
      </section>
      <section className="wrap block contact">
        <aside>
          <div className="eyebrow">
            <i />
            FIRST CONVERSATION
          </div>
          <h2>
            Your first <em>enquiry.</em>
          </h2>
          <p>
            You can enquire for yourself or with a family member. There’s no
            need to share photos, documents, or detailed biodata here.
          </p>
          <div className="note">
            <svg
              aria-hidden="true"
              viewBox="0 0 26 26"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <rect x="6" y="11" width="14" height="11" rx="2" />
              <path d="M9 11V8a4 4 0 0 1 8 0v3m-4 5v2" />
            </svg>
            <span>
              The website does not store this enquiry. You can choose to open
              your preview in a messaging app and send it yourself.
            </span>
          </div>
        </aside>
        <EnquiryForm query={service} />
      </section>
      <section className="feature-band">
        <div className="wrap editorial-grid">
          <div>
            <div className="eyebrow">
              <i />
              ENQUIRY GUIDE
            </div>
            <h2>
              What to <em>write.</em>
            </h2>
            <p>A sentence or two is enough to start.</p>
          </div>
          <div className="prose">
            <h3>If you’re enquiring for yourself</h3>
            <p>
              “I’m based in Karachi and would like to understand how personal
              introductions work. Could we discuss what the first meeting
              involves?”
            </p>
            <h3>If you’re helping someone abroad</h3>
            <p>
              “My sister lives in Toronto and would like to join the
              conversation herself. What would be a good time for a call across
              both time zones?”
            </p>
            <a href="#enquiry" className="textlink">
              Return to the enquiry form
            </a>
          </div>
        </div>
      </section>
      {copy.body && (
        <section className="wrap editable-copy">
          {copy.body.split(/\n\s*\n/).map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </section>
      )}
    </main>
  );
}
