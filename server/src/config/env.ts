import "dotenv/config";
import z from "zod";

const envSchema = z.object({
  MONGODB_URI: z.string(),
  SESSION_SECRET: z.string().min(32),
  AI_GENERATION_ENABLED: z.enum(["true", "false"]).default("false"),
  GEMINI_IMAGE_MODEL: z.string().min(1).default("gemini-3-pro-image-preview"),
  GEMINI_API_KEY: z.string().optional(),
  CLOUDINARY_URL: z.string().optional(),
  GOOGLE_OAUTH_CLIENT_ID: z.string().optional(),
  GOOGLE_OAUTH_CLIENT_SECRET: z.string().optional(),
  GOOGLE_OAUTH_REDIRECT_URL: z.string().optional(),
  CLIENT_URL: z.url(), // REQUIRED - no fallback allowed
  NODE_ENV: z.string().optional(),
  PORT: z.coerce.number().optional(),
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
  throw new Error(
    "Check configuration fields: " +
      result.error.issues.map((i) => i.path.join(".")).join(", "),
  );
}
export const env = result.data;
export const generationEnabled = Boolean(
  env.AI_GENERATION_ENABLED === "true" &&
  env.GEMINI_API_KEY &&
  env.CLOUDINARY_URL &&
  !env.CLOUDINARY_URL.includes("YOUR_API_KEY"),
);
export const googleEnabled = Boolean(
  env.GOOGLE_OAUTH_CLIENT_ID &&
  env.GOOGLE_OAUTH_CLIENT_SECRET &&
  env.GOOGLE_OAUTH_REDIRECT_URL,
);
if (
  env.NODE_ENV === "production" &&
  (!env.CLIENT_URL.startsWith("https://") ||
    !/^mongodb\+srv:\/\/[^/]+\.mongodb\.net\/(frameforge_ai)?(\?|$)/i.test(
      env.MONGODB_URI,
    ) ||
    new URL(env.CLIENT_URL).hostname === "localhost")
) {
  throw new Error(
    "Production requires an HTTPS frontend and the FrameForge Atlas URI",
  );
}
