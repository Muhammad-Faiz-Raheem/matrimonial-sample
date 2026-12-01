"use client";
export default function ErrorPage({ reset }) {
  return (
    <main className="wrap block">
      <h1>We couldn’t load this page.</h1>
      <button className="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
