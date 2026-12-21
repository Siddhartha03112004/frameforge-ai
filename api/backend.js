// Reuse the Express app and its MongoDB pool across warm function invocations.
let pending;
let retryAfter = 0;

// Never forward the driver error, host, or connection string to logs or clients.
function failureCategory(error) {
  const reasons = [error, ...(error?.reason?.servers?.values?.() || [])].map(
    (item) => item?.error || item,
  );
  for (const reason of reasons) {
    if ([18, 8000].includes(reason?.code)) return "FF_DB_AUTH";
    if (reason?.code === 13) return "FF_DB_PERMISSION";
    if (/ENOTFOUND|ENODATA|ESERVFAIL|querySrv/i.test(reason?.message))
      return "FF_DB_DNS";
    if (/TLS|SSL|certificate/i.test(reason?.message)) return "FF_DB_TLS";
    if (
      /validation|requires an HTTPS|invalid scheme|parse error/i.test(
        reason?.message,
      )
    )
      return "FF_DB_CONFIG";
    if (/MODULE_NOT_FOUND/.test(reason?.code)) return "FF_DB_MISSING";
  }
  return error?.name === "MongooseServerSelectionError"
    ? "FF_DB_NETWORK"
    : "FF_DB_UNKNOWN";
}

async function loadApp() {
  if (!pending) {
    pending = import("../server/dist/src/app.js")
      .then(({ createApp }) => createApp())
      .catch((error) => {
        pending = undefined;
        retryAfter = Date.now() + 30000;
        console.error(failureCategory(error));
        return null;
      });
  }
  return pending;
}

module.exports = async function backend(req, res) {
  const url = new URL(req.url, "https://localhost");
  if (url.pathname === "/api/backend") {
    const endpoint = url.searchParams.get("endpoint") || req.query?.endpoint;
    if (endpoint !== "health" && !/^v1\/[a-zA-Z0-9/-]+$/.test(endpoint)) {
      return res.status(404).json({ message: "Not found" });
    }
    url.pathname = "/api/" + endpoint;
  }
  url.searchParams.delete("endpoint");
  if (url.pathname === "/api/health") url.pathname = "/health";
  req.url = url.pathname + url.search;
  res.setHeader("Cache-Control", "private, no-store");

  const app =
    process.env.MONGODB_URI &&
    (Date.now() >= retryAfter || url.pathname === "/health") &&
    (await loadApp());
  if (app) return app(req, res);
  if (url.pathname === "/health" && !process.env.MONGODB_URI) {
    return res.status(200).json({ ok: true, database: "unconfigured" });
  }
  if (url.pathname === "/api/v1/session") {
    return res.status(200).json({
      user: null,
      accountsEnabled: false,
      generationEnabled: false,
      googleEnabled: false,
    });
  }
  if (url.pathname === "/api/v1/thumbnail/generate") {
    return res.status(503).json({
      code: "DEMO_MODE",
      message:
        "Live AI generation is currently unavailable in demo mode. Explore our sample thumbnails.",
    });
  }
  return res
    .status(503)
    .json({ ok: false, message: "Account service unavailable" });
};
