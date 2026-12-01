import { Brand } from "../../../src/components/Layout.jsx";
export const metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};
export default async function Login({ searchParams }) {
  const { error, next } = await searchParams;
  const message =
    error === "credentials"
      ? "The username or password was incorrect."
      : error === "limit"
        ? "Too many attempts. Try again in five minutes."
        : "";
  return (
    <>
      <header>
        <div className="wrap bar">
          <Brand />
          <a className="textlink" href="/">
            View website
          </a>
        </div>
      </header>
      <main className="admin-login">
        <div className="eyebrow">
          <i />
          SITE ADMIN
        </div>
        <h1>Sign in</h1>
        <p>Manage your website and page content.</p>
        <form method="post" action="/api/auth/login">
          <input
            type="hidden"
            name="next"
            value={
              ["/admin/seo", "/admin/history"].includes(next) ? next : "/admin"
            }
          />
          <label>
            Username
            <input
              name="username"
              autoComplete="username"
              defaultValue={process.env.ADMIN_USERNAME || "admin"}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </label>
          {process.env.ADMIN_TOTP_SECRET && (
            <label>
              Authenticator code
              <input
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                required
              />
            </label>
          )}
          {message && <p role="alert">{message}</p>}
          <button className="button">Sign in</button>
        </form>
      </main>
    </>
  );
}
