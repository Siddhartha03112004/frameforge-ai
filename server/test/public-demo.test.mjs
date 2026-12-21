import test from "node:test";
import assert from "node:assert/strict";
import backend from "../../api/backend.js";

function invoke(url) {
  return backend(
    { url },
    {
      setHeader() {},
      status(status) {
        return { json: (body) => ({ status, body }) };
      },
    },
  );
}

test("missing URI keeps samples accessible but reports unavailable database", async () => {
  delete process.env.MONGODB_URI;
  assert.deepEqual((await invoke("/health")).body, {
    ok: true,
    database: "unconfigured",
  });
  assert.equal((await invoke("/api/v1/user/thumbnails")).status, 503);
  assert.deepEqual((await invoke("/api/backend?endpoint=v1/session")).body, {
    user: null,
    accountsEnabled: false,
    generationEnabled: false,
    googleEnabled: false,
  });
  const result = await invoke("/api/v1/thumbnail/generate");
  assert.equal(result.status, 503);
  assert.equal(result.body.code, "DEMO_MODE");
});
