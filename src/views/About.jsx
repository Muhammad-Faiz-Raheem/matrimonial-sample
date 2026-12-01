"use client";
import { useSite } from "../lib/SiteContext.jsx";
import WhatsAppButton from "../components/WhatsAppButton.jsx";
export default function About({ copy, service }) {
  const { shortName } = useSite();
  return (
    <main id="main">
      <section className="banner">
        <div className="wrap">
          <div className="eyebrow">
            <i />
            ABOUT {shortName}
          </div>
          <h1>{copy.heading}</h1>
          <p>{copy.intro}</p>
        </div>
        <img className="sprig right" src="/assets/sprig.svg" alt="" />
        <img className="sprig left" src="/assets/sprig.svg" alt="" />
      </section>
      <section className="wrap block about">
        <div>
          <div className="eyebrow">
            <i />
            OUR APPROACH
          </div>
          <h2>
            What makes an introduction <em>meaningful?</em>
          </h2>
          <p>
            It starts with the life you picture together. The language you speak
            at home. The place you want to settle. The people you hope to have
            around your table.
          </p>
          <p>
            {shortName} is a marriage bureau built around those conversations.
            Here is how a guided introduction would work.
          </p>
          <a className="button " href="/services">
            Explore our services
          </a>
        </div>
        <div className="steps">
          <article>
            <span className="round">
              <svg
                aria-hidden="true"
                viewBox="0 0 26 26"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                <path d="M21 6c-2-2-6-2-8 1-2-3-6-3-8-1-4 4 0 8 8 14 8-6 12-10 8-14Z" />
              </svg>
            </span>
            <div>
              <h3>First, we listen</h3>
              <p>
                Tell us what matters to you and who you would like involved.
              </p>
            </div>
          </article>
          <article>
            <span className="round">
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
            </span>
            <div>
              <h3>Consider an introduction</h3>
              <p>
                Review a private suggestion and discuss the reasons behind it.
              </p>
            </div>
          </article>
          <article>
            <span className="round">
              <svg
                aria-hidden="true"
                viewBox="0 0 26 26"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                <circle cx="10" cy="8" r="3" />
                <path d="M4 20v-3a6 6 0 0 1 12 0v3M17 5a3 3 0 0 1 0 6m1 3q5 0 5 6" />
              </svg>
            </span>
            <div>
              <h3>Meet by mutual choice</h3>
              <p>
                Contact details are shared only when both people agree to
                connect.
              </p>
            </div>
          </article>
        </div>
      </section>
      <section className="feature-band">
        <div className="wrap editorial-grid">
          <div>
            <div className="eyebrow">
              <i />
              VALUES IN PRACTICE
            </div>
            <h2>
              Room for <em>your voice.</em>
            </h2>
          </div>
          <div className="prose">
            <h3>What stays between you and the matchmaker?</h3>
            <p>
              A useful first conversation draws a line between what helps a
              matchmaker understand you and what you are ready to share with
              another family. A wish to live near an ageing parent, for
              instance, can be discussed without sharing a home address.
            </p>
            <h3>You can take time after a meeting</h3>
            <p>
              You might want another call, a conversation with a sibling, or
              time to think alone. A considerate introduction leaves space for a
              yes, a no, or a question without either family having to guess.
            </p>
          </div>
        </div>
      </section>
      <section className="wa-strip">
        <div className="wrap">
          <h2>Prefer a conversation?</h2>
          <WhatsAppButton topic="" variant="">
            Enquire on WhatsApp
          </WhatsAppButton>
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
