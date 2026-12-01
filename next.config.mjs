export default {
  poweredByHeader: false,
  experimental: { cpus: 1 },
  serverExternalPackages: ["@libsql/client", "libsql", "pngjs"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
  async redirects() {
    return ["index", "services", "about", "contact", "admin"].map((n) => ({
      source: "/" + n + ".html",
      destination: n === "index" ? "/" : "/" + n,
      permanent: true,
    }));
  },
};
