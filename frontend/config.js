// Leave API_URL empty ("") when the website is opened from the same address as the API
// (for example the Cloudflare tunnel address, which serves BOTH the site and the API).
// Only fill it in if the website is hosted somewhere else (e.g. Netlify), like:
//   API_URL: "https://labels-fog-race-submission.trycloudflare.com"   (no slash at the end)
window.APP_CONFIG = {
  API_URL: ""
};
