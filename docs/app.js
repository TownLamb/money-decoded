// Money Decoded Publisher – TikTok connection settings.
// Sandbox key while the app is in review; switch to the production key after approval.
const TIKTOK_CLIENT_KEY = "sbaws304c8mjekebyg";
const REDIRECT_URI = "https://townlamb.github.io/money-decoded/callback.html";
const SCOPES = "user.info.basic,video.upload";
const STATUS_URL = "https://raw.githubusercontent.com/TownLamb/money-decoded/main/tiktok/status.json";

function connectTikTok() {
  const a = new Uint8Array(16); crypto.getRandomValues(a);
  const state = Array.from(a, b => b.toString(16).padStart(2, "0")).join("");
  localStorage.setItem("tiktok_state", state);
  const q = new URLSearchParams({client_key: TIKTOK_CLIENT_KEY, response_type: "code", scope: SCOPES, redirect_uri: REDIRECT_URI, state});
  location.href = "https://www.tiktok.com/v2/auth/authorize/?" + q.toString();
}
