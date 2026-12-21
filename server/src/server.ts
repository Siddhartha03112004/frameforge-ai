import { createApp } from "./app.js";
import { env } from "./config/env.js";

const app = await createApp().catch(() => {
  console.error("MongoDB connection failed. Check the URI and network access.");
  process.exit(1);
});
if (!process.env.VERCEL) {
  const port = env.PORT || 3000;
  app.listen(port, env.NODE_ENV === "production" ? "0.0.0.0" : "localhost", () =>
    console.log("Listening on", port),
  );
}
export default app;
