"use client";
export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body>
        <main>
          <h1>Temporarily unavailable</h1>
          <p>Please try again shortly.</p>
          <button onClick={reset}>Try again</button>
        </main>
      </body>
    </html>
  );
}
