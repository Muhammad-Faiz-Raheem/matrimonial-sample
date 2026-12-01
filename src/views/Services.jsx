"use client";
import WhatsAppButton from "../components/WhatsAppButton.jsx";
export default function Services({ copy, service }) {
  return (
    <main id="main">
      <section className="banner">
        <div className="wrap">
          <div className="eyebrow">
            <i />
            OUR SERVICES
          </div>
          <h1>{copy.heading}</h1>
          <p>{copy.intro}</p>
        </div>
        <img className="sprig right" src="/assets/sprig.svg" alt="" />
        <img className="sprig left" src="/assets/sprig.svg" alt="" />
      </section>
      <div className="wrap block service-list">
        <article id="personal">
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
            <h2>Personal matchmaking</h2>
            <p>
              Speak one-to-one about the everyday things that matter to you,
              from where you hope to live to how you imagine balancing work and
              family. Your matchmaker uses those priorities to suggest
              introductions and explain why each one might fit.
            </p>
          </div>
          <div className="service-actions">
            <a className="textlink" href="/services/personal-matchmaking">
              Read about personal matchmaking
            </a>
            <a className="button " href="/contact?service=personal">
              Enquire about this service
            </a>
            <WhatsAppButton topic="personal matchmaking" variant="inline">
              WhatsApp
            </WhatsAppButton>
          </div>
        </article>
        <article id="family">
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
            <h2>Family introductions</h2>
            <p>
              Choose who takes part and when. A parent or sibling can join the
              first conversation, while the person seeking a partner decides
              whether to pursue each introduction. A matchmaker helps both
              families arrange a first meeting.
            </p>
          </div>
          <div className="service-actions">
            <a className="textlink" href="/services/family-introductions">
              Read about family introductions
            </a>
            <a className="button " href="/contact?service=family">
              Enquire about this service
            </a>
            <WhatsAppButton topic="family introductions" variant="inline">
              WhatsApp
            </WhatsAppButton>
          </div>
        </article>
        <article id="overseas">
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
              <circle cx="13" cy="13" r="9" />
              <ellipse cx="13" cy="13" rx="4" ry="9" />
              <path d="M4 13h18" />
            </svg>
          </span>
          <div>
            <h2>Overseas matchmaking</h2>
            <p>
              Start with a video conversation in your time zone. Discuss
              relocation, travel and the role of family in Pakistan early, so
              both sides can consider the practical side of a life together.
            </p>
          </div>
          <div className="service-actions">
            <a className="textlink" href="/services/overseas-matchmaking">
              Read about overseas matchmaking
            </a>
            <a className="button " href="/contact?service=overseas">
              Enquire about this service
            </a>
            <WhatsAppButton topic="overseas matchmaking" variant="inline">
              WhatsApp
            </WhatsAppButton>
          </div>
        </article>
      </div>
      <section className="feature-band">
        <div className="wrap editorial-grid">
          <div>
            <div className="eyebrow">
              <i />
              CHOOSING A SERVICE
            </div>
            <h2>
              Which introduction <em>fits?</em>
            </h2>
            <p>Start with the question that matters most to you.</p>
          </div>
          <div className="questions">
            <details>
              <summary>
                I’d like to speak privately first. Where do I begin?
              </summary>
              <p>
                Choose personal matchmaking. Use the first conversation to set
                out your priorities and decide which details you are comfortable
                sharing.
              </p>
            </details>
            <details>
              <summary>
                My sibling is helping me. Can we enquire together?
              </summary>
              <p>
                Choose family introductions. In your message, mention who is
                looking for a match, who will coordinate and who would like to
                attend a first meeting.
              </p>
            </details>
            <details>
              <summary>
                We live in different countries. What should we include?
              </summary>
              <p>
                Choose overseas matchmaking. Include the two time zones and a
                convenient window for a call. You can leave the precise
                addresses for a later conversation.
              </p>
            </details>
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
