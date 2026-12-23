/**
 * GitHub OAuth callback for My Game Backlog.
 * Deploy as a Cloudflare Worker. Set GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET,
 * and PAGES_URL (https://imanbarati.github.io/my-game-backlog/).
 */
const cors = (origin, env) => ({
  "Access-Control-Allow-Origin": env.PAGES_URL,
  "Access-Control-Allow-Credentials": "true",
  "Vary": "Origin"
});
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return new Response("ok");
    if (url.pathname === "/auth/start") {
      const state = crypto.randomUUID();
      const target = new URL("https://github.com/login/oauth/authorize");
      target.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
      target.searchParams.set("redirect_uri", url.origin + "/auth/callback");
      target.searchParams.set("scope", "public_repo");
      target.searchParams.set("state", state);
      return new Response(null, { status: 302, headers: {
        "Location": target.toString(),
        "Set-Cookie": "backlog_oauth_state=" + state + "; HttpOnly; Secure; SameSite=Lax; Path=/auth/callback; Max-Age=600"
      }});
    }
    if (url.pathname === "/auth/callback") {
      const state = url.searchParams.get("state");
      const cookie = request.headers.get("Cookie") || "";
      const match = cookie.match(/(?:^|; )backlog_oauth_state=([^;]+)/);
      if (!state || !match || match[1] !== state) return new Response("OAuth state mismatch. Restart GitHub login.", {status:400});
      const code = url.searchParams.get("code");
      if (!code) return new Response("GitHub did not return an authorization code.", {status:400});
      const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { "Accept":"application/json", "Content-Type":"application/json" },
        body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: url.origin + "/auth/callback" })
      });
      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok || !tokenData.access_token) return new Response("GitHub token exchange failed: " + (tokenData.error_description || tokenData.error || "unknown error"), {status:502});
      const dest = new URL(env.PAGES_URL);
      dest.hash = "github_token=" + encodeURIComponent(tokenData.access_token);
      return new Response(null, {status:302, headers:{
        "Location":dest.toString(),
        "Set-Cookie":"backlog_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/auth/callback; Max-Age=0",
        "Cache-Control":"no-store"
      }});
    }
    return new Response("Not found", {status:404});
  }
};
