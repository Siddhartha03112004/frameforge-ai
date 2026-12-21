import crypto from "crypto";
import { Request, Response } from "express";
import { oauth2 as googleOAuth } from "googleapis/build/src/apis/oauth2/index.js";
import { env } from "../config/env.js";
import createClient from "../config/googleOAuth.js";
import User from "../models/User.models.js";

const scopes = [
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
  "openid",
];

const CLIENT_URL = env.CLIENT_URL;
const STATE_SECRET = env.SESSION_SECRET; // reuse session secret for HMAC signing

// Create a signed state token (no session dependency)
function createSignedState(): string {
  const timestamp = Date.now().toString();
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${timestamp}.${nonce}`;
  const signature = crypto
    .createHmac("sha256", STATE_SECRET)
    .update(payload)
    .digest("hex");
  return `${payload}.${signature}`;
}

// Verify the signed state token
function verifySignedState(state: string): boolean {
  const parts = state.split(".");
  if (parts.length !== 3) return false;
  const [timestamp, nonce, signature] = parts;

  // Check if state is expired (10 minute window)
  const age = Date.now() - parseInt(timestamp);
  if (age > 10 * 60 * 1000) return false;

  // Verify HMAC signature
  const payload = `${timestamp}.${nonce}`;
  const expectedSignature = crypto
    .createHmac("sha256", STATE_SECRET)
    .update(payload)
    .digest("hex");
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature),
  );
}

export const googleLogin = async (req: Request, res: Response) => {
  try {
    const state = createSignedState();
    req.session.state = state;
    const oauth2Client = createClient();

    const authorizationUrl = oauth2Client.generateAuthUrl({
      access_type: "online",
      scope: scopes,
      state: state,
    });

    res.redirect(authorizationUrl);
  } catch (error) {
    return res.redirect(`${CLIENT_URL}/login?error=oauth_failed`);
  }
};

export const googleCallback = async (req: Request, res: Response) => {
  try {
    const { code, state, error } = req.query;

    if (error) {
      return res.redirect(`${CLIENT_URL}/login?error=oauth_denied`);
    }

    // Verify the signed state token (no session needed)
    if (
      typeof state !== "string" ||
      state !== req.session.state ||
      !verifySignedState(state as string)
    ) {
      return res.redirect(`${CLIENT_URL}/login?error=invalid_state`);
    }

    delete req.session.state;
    const oauth2Client = createClient();
    const { tokens } = await oauth2Client.getToken(code as string);
    oauth2Client.setCredentials(tokens);

    const oauth2 = googleOAuth({ version: "v2", auth: oauth2Client });
    const { data: googleUser } = await oauth2.userinfo.get();

    if (!googleUser.verified_email || !googleUser.email) {
      return res.redirect(`${CLIENT_URL}/login?error=no_email`);
    }

    let user = await User.findOne({ email: googleUser.email });

    if (!user) {
      user = new User({
        name: googleUser.name || googleUser.email.split("@")[0],
        email: googleUser.email,
        password: undefined,
        credits: 20,
      });
      await user.save();
    }

    req.session.isLoggedIn = true;
    req.session.userId = user._id.toString();

    // Explicitly save session before redirecting
    req.session.save((err) => {
      if (err) {
        return res.redirect(`${CLIENT_URL}/login?error=session_error`);
      }
      return res.redirect(CLIENT_URL as string);
    });
  } catch (error: any) {
    return res.redirect(`${CLIENT_URL}/login?error=oauth_failed`);
  }
};
