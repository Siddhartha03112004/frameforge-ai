import { auth } from "googleapis/build/src/apis/oauth2/index.js";
import { env } from "./env.js";

const oauth2Client = () =>
  new auth.OAuth2(
    env.GOOGLE_OAUTH_CLIENT_ID,
    env.GOOGLE_OAUTH_CLIENT_SECRET,
    env.GOOGLE_OAUTH_REDIRECT_URL,
  );

export default oauth2Client;
