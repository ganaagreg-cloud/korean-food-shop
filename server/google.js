// The two conversations with Google behind "Continue with Google" (OpenID Connect, code flow with PKCE).
// google: { id, secret } from GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Without both, the button is hidden.
import { createHash } from 'node:crypto';

export const googleFrom = env =>
  (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET ? { id: env.GOOGLE_CLIENT_ID.trim(), secret: env.GOOGLE_CLIENT_SECRET.trim() } : null);

// Must be listed, letter for letter, under "Authorized redirect URIs" at Google.
const returnTo = url => url.origin + '/api/google/back';

export const googlePage = (google, url, state, verifier) => 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
  client_id: google.id, redirect_uri: returnTo(url), response_type: 'code', scope: 'openid email profile', prompt: 'select_account',
  state, code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
});

// Who signed in, or null when Google does not confirm it.
export async function googlePerson(google, url, code, verifier) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', signal: AbortSignal.timeout(10_000),
    body: new URLSearchParams({
      client_id: google.id, client_secret: google.secret, redirect_uri: returnTo(url), grant_type: 'authorization_code', code, code_verifier: verifier,
    }),
  });
  const out = await res.json();
  if (!res.ok) { console.error('Google refused the sign-in:', out.error, out.error_description); return null; }
  // The token comes straight from Google over HTTPS, so its signature needs no second check.
  const who = JSON.parse(Buffer.from(out.id_token.split('.')[1], 'base64url').toString());
  const good = ['https://accounts.google.com', 'accounts.google.com'].includes(who.iss) && who.aud === google.id &&
    who.exp * 1000 > Date.now() && who.sub && who.email && who.email_verified === true;
  if (!good) return null;
  const email = who.email.toLowerCase();
  // Google runs the mailbox itself only for Gmail and company (hd) addresses.
  return { id: who.sub, email, name: who.name || '', owns: email.endsWith('@gmail.com') || !!who.hd };
}
