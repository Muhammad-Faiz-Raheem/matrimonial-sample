if (
  process.env.VERCEL ||
  ["production", "staging"].includes(process.env.DEPLOY_ENV)
) {
  process.argv[2] = "preflight";
  await import("./operations.js");
}
