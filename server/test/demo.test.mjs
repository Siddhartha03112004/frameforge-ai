import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import mongoose from "mongoose";
import { register } from "tsx/esm/api";
register();
const name = "frameforge_ai_test_" + randomUUID().replaceAll("-", "");
Object.assign(process.env, {
  NODE_ENV: "test",
  VERCEL: "1",
  SESSION_SECRET: randomUUID(),
  MONGODB_URI: "mongodb://127.0.0.1:27017/" + name,
  CLIENT_URL: "http://localhost:5173",
  AI_GENERATION_ENABLED: "false",
  GEMINI_API_KEY: "",
  CLOUDINARY_URL: "",
  GOOGLE_OAUTH_CLIENT_ID: "",
});
test("demo, session, credits and owner boundaries", async (t) => {
  const { default: app } = await import("../src/server.ts");
  const { default: Thumbnail } =
    await import("../src/models/Thumbnail.models.ts");
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    server.close();
    if (mongoose.connection.name === name)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await app.locals.sessionStore.close();
  });
  const base = "http://127.0.0.1:" + server.address().port + "/api/v1/";
  assert.equal((await fetch(new URL("/health", base))).status, 200);
  assert.equal(
    (await (await fetch(base + "session")).json()).accountsEnabled,
    true,
  );
  const originalFetch = globalThis.fetch;
  let external = 0;
  globalThis.fetch = (url, ...args) => {
    if (!String(url).startsWith(base)) {
      external++;
      throw Error("External fetch blocked");
    }
    return originalFetch(url, ...args);
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });
  async function request(
    path,
    status = 200,
    cookie = "",
    method = "GET",
    body,
  ) {
    const res = await fetch(base + path, {
      method,
      headers: { cookie, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(res.status, status, path);
    return {
      data: await res.json(),
      cookie: res.headers.get("set-cookie")?.split(";")[0],
    };
  }
  const account = {
    name: "Test",
    email: "owner@example.invalid",
    password: randomUUID(),
  };
  const denied = await fetch(base + "session", {
    headers: { Origin: "https://invalid.example" },
  });
  assert.equal(denied.status, 403);
  const guest = await fetch(base + "session", {
    headers: { Origin: process.env.CLIENT_URL },
  });
  assert.equal(
    guest.headers.get("access-control-allow-origin"),
    process.env.CLIENT_URL,
  );
  assert.equal(guest.headers.get("cache-control"), "private, no-store");
  await request("user/thumbnails", 401);
  await request("thumbnail/generate", 401, "", "POST", {});
  const owner = await request("auth/register", 200, "", "POST", account);
  const other = await request("auth/register", 200, "", "POST", {
    ...account,
    email: "other@example.invalid",
  });
  assert.equal(
    (await request("session", 200, owner.cookie)).data.generationEnabled,
    false,
  );
  assert.equal(
    (await request("user/credits", 200, owner.cookie)).data.credits,
    20,
  );
  const demo = await request("thumbnail/generate", 503, owner.cookie, "POST", {
    title: "Demo",
    style: "Minimalist",
  });
  assert.equal(demo.data.code, "DEMO_MODE");
  assert.equal(external, 0);
  assert.equal(
    (await request("user/credits", 200, owner.cookie)).data.credits,
    20,
  );
  assert.equal(await Thumbnail.countDocuments(), 0);
  const item = await Thumbnail.create({
    userId: owner.data.user.id,
    title: "Fixture",
    style: "Illustrated",
    user_prompt: "private",
    image_url: "/samples/gaming.png",
    isGenerating: false,
  });
  assert.equal(
    (await request("user/thumbnails", 200, owner.cookie)).data.thumbnails
      .length,
    1,
  );
  assert.equal(
    (await request("user/thumbnails", 200, other.cookie)).data.thumbnails
      .length,
    0,
  );
  await request("user/thumbnail/" + item.id, 404, other.cookie);
  await request("thumbnail/delete/" + item.id, 404, other.cookie, "DELETE");
  await request(
    "thumbnail/toggle-published/" + item.id,
    404,
    other.cookie,
    "PATCH",
  );
  assert.deepEqual((await request("thumbnail/community")).data.thumbnails, []);
  await request(
    "thumbnail/toggle-published/" + item.id,
    200,
    owner.cookie,
    "PATCH",
  );
  const [pub] = (await request("thumbnail/community")).data.thumbnails;
  assert.equal(pub.title, "Fixture");
  assert.equal(pub.user_prompt, undefined);
  assert.equal(pub.userId, undefined);
  await request("thumbnail/delete/" + item.id, 200, owner.cookie, "DELETE");
  await request("auth/logout", 200, owner.cookie, "POST");
  await request("auth/verify", 401, owner.cookie);
  const login = await request("auth/login", 200, "", "POST", account);
  await request("auth/verify", 200, login.cookie);
});
