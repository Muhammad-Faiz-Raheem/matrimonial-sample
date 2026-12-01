"use client";
import WhatsAppButton from "../components/WhatsAppButton.jsx";
export default function Home({ copy, service, relatedTopics }) {
  return (
    <main id="main">
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="intro">
            <div className="eyebrow">
              <i />
              PAKISTANI MATRIMONIAL BUREAU
            </div>
            <h1>{copy.heading}</h1>
            <div className="orn">
              <i />
              <svg
                aria-hidden="true"
                viewBox="0 0 26 26"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                <g transform="translate(13 13)">
                  <path
                    d="M0 -1 Q-5 -5 0 -11 Q5 -5 0 -1Z"
                    transform="rotate(0)"
                  />
                  <path
                    d="M0 -1 Q-5 -5 0 -11 Q5 -5 0 -1Z"
                    transform="rotate(45)"
                  />
                  <path
                    d="M0 -1 Q-5 -5 0 -11 Q5 -5 0 -1Z"
                    transform="rotate(90)"
                  />
                  <path
                    d="M0 -1 Q-5 -5 0 -11 Q5 -5 0 -1Z"
                    transform="rotate(135)"
                  />
                  <path
                    d="M0 -1 Q-5 -5 0 -11 Q5 -5 0 -1Z"
                    transform="rotate(180)"
                  />
                  <path
                    d="M0 -1 Q-5 -5 0 -11 Q5 -5 0 -1Z"
                    transform="rotate(225)"
                  />
                  <path
                    d="M0 -1 Q-5 -5 0 -11 Q5 -5 0 -1Z"
                    transform="rotate(270)"
                  />
                  <path
                    d="M0 -1 Q-5 -5 0 -11 Q5 -5 0 -1Z"
                    transform="rotate(315)"
                  />
                </g>
              </svg>
              <i />
            </div>
            <p>{copy.intro}</p>
            <div className="actions">
              <a className="button rose" href="/contact">
                Begin your journey
              </a>
              <a className="button outline" href="/services">
                Explore services
              </a>
            </div>
          </div>
          <div className="portrait">
            <div className="arch">
              <img
                fetchPriority="high"
                src="/assets/couple.webp"
                alt="Illustrative portrait of a Pakistani wedding couple in a courtyard"
              />
            </div>
            <img className="sprig right" src="/assets/sprig.svg" alt="" />
            <img className="sprig left" src="/assets/sprig.svg" alt="" />
          </div>
        </div>
      </section>
      <div className="ribbon">
        <div className="wrap">
          <span>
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
            Private introductions
          </span>
          <b>✧</b>
          <span>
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
            Family-inclusive
          </span>
          <b>✧</b>
          <span>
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
            Pakistan &amp; overseas
          </span>
        </div>
      </div>
      <section className="wrap block">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <i />
              OUR SERVICES
            </div>
            <h2>
              A path that feels like <em>you.</em>
            </h2>
          </div>
          <a className="textlink" href="/services">
            View all services
          </a>
        </div>
        <div className="cards">
          <a className="card" href="/services/personal-matchmaking">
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
            <h3>Personal matchmaking</h3>
            <p>
              A search guided by your values, aspirations, and the life you want
              to build.
            </p>
            <span className="cardlink">Explore service</span>
          </a>
          <a className="card" href="/services/family-introductions">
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
            <h3>Family introductions</h3>
            <p>
              Bring your loved ones into the conversation, at a pace that feels
              right.
            </p>
            <span className="cardlink">Explore service</span>
          </a>
          <a className="card" href="/services/overseas-matchmaking">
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
            <h3>Overseas matchmaking</h3>
            <p>
              Stay connected to your roots while building a future across
              borders.
            </p>
            <span className="cardlink">Explore service</span>
          </a>
        </div>
      </section>
      <section className="feature-band">
        <div className="wrap feature-pair">
          <img
            className="feature-photo"
            src="/assets/family-tea.webp"
            alt="A daughter and her mother sharing tea on a sunlit veranda"
            loading="lazy"
            decoding="async"
            width="720"
            height="480"
          />
          <div>
            <div className="eyebrow">
              <i />
              FAMILY &amp; THE FIRST MEETING
            </div>
            <h2>
              A place at <em>the table.</em>
            </h2>
            <p>
              Perhaps you want to meet someone on your own first. Perhaps your
              mother is the person you want beside you. A first introduction can
              make room for either.
            </p>
            <p>
              Before arranging a meeting, decide together who will join, where
              you’ll feel comfortable, and how much time you’d like. Even a
              short cup of chai can be enough for a first hello.
            </p>
            <a className="textlink" href="/services/family-introductions">
              Explore family introductions
            </a>
          </div>
        </div>
      </section>
      <section className="wrap feature-pair guide">
        <div>
          <div className="eyebrow">
            <i />
            CONVERSATION GUIDE
          </div>
          <h2>
            Beyond the <em>biodata.</em>
          </h2>
          <p>
            Three questions to open up a first conversation. Pick one that feels
            natural to you.
          </p>
          <div className="questions">
            <details>
              <summary>What does an ordinary Sunday look like for you?</summary>
              <p>
                Talk about slow mornings, family lunches, work shifts or time
                with friends. Everyday habits can be easier to discuss than a
                list of expectations.
              </p>
            </details>
            <details>
              <summary>Where do you imagine making a home?</summary>
              <p>
                Share the city or country you have in mind. If a move is
                possible, talk about work, visiting family and what a realistic
                timeline looks like.
              </p>
            </details>
            <details>
              <summary>How do you like to make decisions?</summary>
              <p>
                Try a small example, like planning a family visit. Ask when each
                of you likes to consult others and when you prefer to decide as
                a couple.
              </p>
            </details>
          </div>
        </div>
        <img
          className="feature-photo"
          src="/assets/invitation.webp"
          alt="Jasmine, embroidered cloth and tea beside a wedding invitation"
          loading="lazy"
          decoding="async"
          width="720"
          height="480"
        />
      </section>
      <section className="wa-strip">
        <div className="wrap">
          <h2>Prefer a conversation?</h2>
          <WhatsAppButton topic="" variant="">
            Enquire on WhatsApp
          </WhatsAppButton>
        </div>
      </section>
      {relatedTopics}
      {copy.body && (
        <section className="wrap editable-copy">
          {copy.body.split(/\n\s*\n/).map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </section>
      )}
      {copy.reviews?.trim() && (
        <section className="reviews" aria-labelledby="reviews-heading">
          <div className="wrap">
            <h2 id="reviews-heading">
              What families <em>say.</em>
            </h2>
            <div className="review-grid">
              {copy.reviews
                .split(/\n/)
                .map((line) => line.trim())
                .filter(Boolean)
                .map((quote, index) => (
                  <figure key={index}>
                    <span className="quote-mark" aria-hidden="true">
                      “
                    </span>
                    <blockquote>{quote}</blockquote>
                  </figure>
                ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
